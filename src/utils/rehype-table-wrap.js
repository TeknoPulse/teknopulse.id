// rehype-table-wrap
//
// Wraps Markdown <table> elements in a keyboard-focusable horizontal scroll
// container so wide tables stay inside narrow mobile viewports while preserving
// native <table> accessibility semantics and keyboard scrolling.

/**
 * @param {any} node
 */
function wrapTables(node) {
  if (!node || !Array.isArray(node.children)) return;

  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (child?.type === 'element' && child.tagName === 'table') {
      node.children[i] = {
        type: 'element',
        tagName: 'div',
        properties: {
          className: ['prose-table-wrap'],
          tabIndex: 0,
          role: 'region',
          ariaLabel: 'Tabel',
        },
        children: [child],
      };
    } else {
      wrapTables(child);
    }
  }
}

export function rehypeTableWrap() {
  /**
   * @param {any} tree
   */
  return (tree) => {
    wrapTables(tree);
  };
}
