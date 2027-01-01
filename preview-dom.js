(() => {
  'use strict';
  const Fragment = Symbol('preview fragment');
  const svg = 'http://www.w3.org/2000/svg';
  const attrMap = { className: 'class', htmlFor: 'for', tabIndex: 'tabindex', strokeWidth: 'stroke-width',
    strokeLinecap: 'stroke-linecap', strokeLinejoin: 'stroke-linejoin', strokeDasharray: 'stroke-dasharray',
    strokeDashoffset: 'stroke-dashoffset', strokeMiterlimit: 'stroke-miterlimit', fillRule: 'fill-rule', clipRule: 'clip-rule',
    stopColor: 'stop-color', stopOpacity: 'stop-opacity', fillOpacity: 'fill-opacity', strokeOpacity: 'stroke-opacity',
    fontSize: 'font-size', fontWeight: 'font-weight', textAnchor: 'text-anchor', dominantBaseline: 'dominant-baseline',
    maxLength: 'maxlength', minLength: 'minlength', readOnly: 'readonly', autoComplete: 'autocomplete' };
  const svgPresentation = new Set(['clipPath', 'colorInterpolationFilters', 'pointerEvents', 'vectorEffect']);
  const unitless = new Set(['animationIterationCount', 'aspectRatio', 'columnCount', 'fillOpacity', 'flex',
    'flexGrow', 'flexShrink', 'fontWeight', 'gridColumn', 'gridRow', 'lineHeight', 'opacity', 'order',
    'scale', 'strokeOpacity', 'strokeWidth', 'tabSize', 'zIndex', 'zoom']);
  const booleanAttrs = new Set(['checked', 'disabled', 'hidden', 'multiple', 'open', 'readOnly', 'required',
    'selected', 'inert', 'muted', 'loop', 'autoPlay', 'noValidate', 'controls']);
  let component = null;

  function createElement(type, props, ...children) {
    const next = { ...props };
    if (children.length) next.children = children.length === 1 ? children[0] : children;
    const key = next.key == null ? null : String(next.key);
    delete next.key;
    return { type, key, props: next };
  }

  function list(value, out = [], group = '') {
    const values = Array.isArray(value) ? value : [value];
    values.forEach((child, index) => {
      if (Array.isArray(child)) list(child, out, group + index + '/');
      else if (child !== null && child !== undefined && child !== '' && typeof child !== 'boolean') {
        const node = typeof child === 'object' ? child : { type: null, key: null, props: { text: String(child) } };
        out.push({ ...node, slot: group + (node.key === null ? index : '#' + node.key) });
      }
    });
    return out;
  }

  function schedule(root) {
    if (root.scheduled || root.dead) return;
    root.scheduled = true;
    queueMicrotask(() => {
      root.scheduled = false;
      if (!root.dead) commit(root);
    });
  }

  function hook() {
    if (!component) throw new Error('Preview hook must be called while rendering a component');
    const frame = component;
    const index = frame.cursor++;
    return [frame, frame.hooks[index] ??= {}];
  }

  function useState(initial) {
    const [frame, slot] = hook();
    if (!slot.set) {
      slot.value = typeof initial === 'function' ? initial() : initial;
      slot.set = update => {
        if (frame.dead) return;
        const value = typeof update === 'function' ? update(slot.value) : update;
        if (!Object.is(slot.value, value)) { slot.value = value; schedule(frame.root); }
      };
    }
    return [slot.value, slot.set];
  }

  function useRef(value) {
    const [, slot] = hook();
    return slot.ref ??= { current: value };
  }

  function sameDeps(a, b) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
  }

  function useMemo(factory, deps) {
    const [, slot] = hook();
    if (!slot.ready || !sameDeps(slot.deps, deps)) {
      slot.value = factory();
      slot.deps = deps;
      slot.ready = true;
    }
    return slot.value;
  }

  function useEffect(effect, deps) {
    const [frame, slot] = hook();
    if (slot.ready && sameDeps(slot.deps, deps)) return;
    slot.ready = true;
    slot.deps = deps;
    frame.root.effects.push(() => {
      if (frame.dead) return;
      slot.cleanup?.();
      const result = effect();
      slot.cleanup = typeof result === 'function' ? result : null;
    });
  }

  function setRef(ref, value) {
    if (typeof ref === 'function') ref(value);
    else if (ref) ref.current = value;
  }

  function setStyle(node, old, value) {
    const before = old || {};
    const after = value || {};
    for (const name of new Set([...Object.keys(before), ...Object.keys(after)])) {
      if (Object.is(before[name], after[name])) continue;
      let next = after[name];
      const custom = name.startsWith('--');
      if (next == null || typeof next === 'boolean') next = '';
      if (typeof next === 'number' && next && !custom && !unitless.has(name)) next += 'px';
      if (custom || name.includes('-')) node.style.setProperty(name, String(next));
      else node.style[name] = next;
    }
  }

  function eventName(node, key) {
    const capture = key.endsWith('Capture') && key !== 'onGotPointerCapture' && key !== 'onLostPointerCapture';
    const name = key.slice(2, capture ? -7 : undefined);
    if (name === 'Change' && (node.tagName === 'TEXTAREA' || (node.tagName === 'INPUT' && !['checkbox', 'radio', 'file'].includes(node.type)))) return ['input', capture];
    if (name === 'Focus' || name === 'Blur') return [name === 'Focus' ? 'focusin' : 'focusout', capture];
    return [name === 'DoubleClick' ? 'dblclick' : name.toLowerCase(), capture];
  }

  function patchProps(instance, next) {
    const node = instance.start;
    const before = instance.props || {};
    const keys = [...new Set([...Object.keys(before), ...Object.keys(next)])];
    keys.sort((a, b) => (a.startsWith('on') ? 1 : 0) - (b.startsWith('on') ? 1 : 0));
    for (const key of keys) {
      if (key === 'children' || key === 'ref' || key === 'value' || key === 'checked') continue;
      const old = before[key], value = next[key];
      if (Object.is(old, value)) continue;
      if (key === 'style') { setStyle(node, old, value); continue; }
      if (key.startsWith('on')) {
        const [type, capture] = eventName(node, key);
        const bound = instance.listeners.get(key);
        if (bound) node.removeEventListener(bound[0], bound[2], bound[1]);
        if (typeof value === 'function') {
          node.addEventListener(type, value, capture);
          instance.listeners.set(key, [type, capture, value]);
        } else instance.listeners.delete(key);
        continue;
      }
      if (key === 'defaultValue' || key === 'defaultChecked') {
        if (value != null) node[key] = value;
        continue;
      }
      if (key === 'autoFocus') { if (value) instance.root.effects.push(() => node.focus()); continue; }
      const name = attrMap[key] || (instance.svg && svgPresentation.has(key) ? key.replace(/[A-Z]/g, char => '-' + char.toLowerCase()) : key);
      if (booleanAttrs.has(key)) {
        node.toggleAttribute(name, Boolean(value));
      } else if (value == null || (typeof value === 'boolean' && !name.startsWith('aria-') && !name.startsWith('data-') && !['contentEditable', 'draggable', 'spellCheck'].includes(name))) {
        node.removeAttribute(name);
      } else {
        node.setAttribute(name, String(value));
      }
    }
    instance.props = next;
    if (before.ref !== next.ref) {
      setRef(before.ref, null);
      instance.root.refs.push(() => setRef(next.ref, node));
    }
  }

  function mount(parent, node, anchor, root, inSvg) {
    const instance = { type: node.type, slot: node.slot, root, kids: [], props: {}, hooks: [] };
    if (node.type === null) {
      instance.start = instance.end = document.createTextNode(node.props.text);
    } else if (typeof node.type === 'string') {
      instance.svg = node.type === 'svg' || inSvg;
      instance.start = instance.end = instance.svg ? document.createElementNS(svg, node.type) : document.createElement(node.type);
      instance.listeners = new Map();
    } else {
      instance.start = document.createComment('');
      instance.end = document.createComment('');
      instance.svg = inSvg;
    }
    parent.insertBefore(instance.start, anchor);
    if (instance.end !== instance.start) parent.insertBefore(instance.end, anchor);
    update(parent, instance, node);
    return instance;
  }

  function update(parent, instance, node) {
    if (instance.type === null) {
      if (instance.start.nodeValue !== node.props.text) instance.start.nodeValue = node.props.text;
    } else if (typeof instance.type === 'string') {
      patchProps(instance, node.props);
      instance.kids = reconcile(instance.start, instance.kids, list(node.props.children), null, instance.root, instance.svg && instance.type !== 'foreignObject');
      if (node.props.value != null && instance.start.value !== String(node.props.value)) instance.start.value = node.props.value;
      if (node.props.checked != null && instance.start.checked !== Boolean(node.props.checked)) instance.start.checked = Boolean(node.props.checked);
    } else {
      let children = node.props.children;
      if (instance.type !== Fragment) {
        const previous = component;
        component = instance;
        instance.cursor = 0;
        try { children = instance.type(node.props); }
        finally { component = previous; }
      }
      instance.kids = reconcile(parent, instance.kids, list(children), instance.end, instance.root, instance.svg);
    }
  }

  function dispose(instance) {
    instance.dead = true;
    setRef(instance.props.ref, null);
    for (const child of instance.kids) dispose(child);
    for (const slot of instance.hooks) slot.cleanup?.();
  }

  function remove(instance) {
    dispose(instance);
    let node = instance.start;
    for (;;) {
      const next = node.nextSibling;
      node.remove();
      if (node === instance.end) return;
      node = next;
    }
  }

  function move(parent, instance, anchor) {
    if (instance.start === anchor || instance.end.nextSibling === anchor) return;
    let node = instance.start;
    for (;;) {
      const next = node.nextSibling;
      if (typeof parent.moveBefore === 'function') parent.moveBefore(node, anchor);
      else parent.insertBefore(node, anchor);
      if (node === instance.end) return;
      node = next;
    }
  }

  function reconcile(parent, old, nodes, end, root, inSvg) {
    const previous = old[0]?.start.previousSibling;
    const available = new Map(old.map(instance => [instance.slot, instance]));
    const children = nodes.map(node => {
      const instance = available.get(node.slot);
      if (!instance || instance.type !== node.type) return mount(parent, node, end, root, inSvg);
      available.delete(node.slot);
      update(parent, instance, node);
      return instance;
    });
    for (const instance of available.values()) remove(instance);
    if (old.length) {
      let anchor = previous ? previous.nextSibling : parent.firstChild;
      for (const instance of children) {
        move(parent, instance, anchor);
        anchor = instance.end.nextSibling;
      }
    }
    return children;
  }

  function commit(root) {
    root.refs = [];
    root.effects = [];
    root.children = reconcile(root.container, root.children, list(root.value), null, root, false);
    for (const assign of root.refs) assign();
    for (const flush of root.effects) flush();
  }

  function createRoot(container) {
    const root = { container, children: [], effects: [], refs: [] };
    container.replaceChildren();
    return {
      render(value) { root.value = value; commit(root); },
      unmount() { root.dead = true; for (const child of root.children) remove(child); root.children = []; }
    };
  }

  globalThis.PreviewDOM = { createElement, createRoot, Fragment, useState, useEffect, useRef, useMemo };
})();

