// rehype-table-wrap
//
// Wraps Markdown <table> elements in a keyboard-focusable horizontal scroll
// container so wide tables stay inside narrow mobile viewports while preserving
// native <table> accessibility semantics and keyboard scrolling.

/**
 * @param {any} node
 * @returns {string}
 */
function textContent(node) {
  if (node.type === 'text') return node.value;
  if (node.tagName === 'img') return node.properties.alt ?? '';
  if (node.tagName === 'br') return ' ';
  return node.children?.map(textContent).join('') ?? '';
}

/** @param {any} node */
function labelText(node) {
  return node ? textContent(node).replace(/\s+/g, ' ').trim() : '';
}

/**
 * @param {any} node
 * @param {{ count: number; names: Set<string> }} state
 */
function wrapTables(node, state, heading = '') {
  if (!node || !Array.isArray(node.children)) return;

  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (child?.type === 'element' && /^h[1-6]$/.test(child.tagName)) {
      heading = labelText(child);
    } else if (child?.type === 'element' && child.tagName === 'table') {
      const caption = child.children.find((node) => node.tagName === 'caption');
      const context = labelText(caption) || heading;
      const ordinal = ++state.count;
      const baseName = context ? `Tabel: ${context}` : `Tabel ${ordinal}`;
      let name = baseName;
      for (let suffix = 2; state.names.has(name.toLowerCase()); suffix++) {
        name = `${baseName} (${suffix})`;
      }
      state.names.add(name.toLowerCase());

      node.children[i] = {
        type: 'element',
        tagName: 'div',
        properties: {
          className: ['prose-table-wrap'],
          tabIndex: 0,
          role: 'region',
          ariaLabel: name,
        },
        children: [child],
      };
    } else {
      wrapTables(child, state, heading);
    }
  }
}

export function rehypeTableWrap() {
  /**
   * @param {any} tree
   */
  return (tree) => {
    wrapTables(tree, { count: 0, names: new Set() });
  };
}
