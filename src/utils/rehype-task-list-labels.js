/**
 * @param {any} node
 * @returns {string}
 */
function taskText(node) {
  if (node.type === 'text') return node.value;
  if (node.type !== 'element' || ['ul', 'ol'].includes(node.tagName)) return '';
  if (node.tagName === 'img') return node.properties.alt ?? '';
  if (node.tagName === 'br') return ' ';
  return node.children.map(taskText).join('');
}

/** @param {any} node */
function labelTaskLists(node) {
  if (node.tagName === 'li' && node.properties.className?.includes('task-list-item')) {
    const first = node.children.find((child) => child.type === 'element');
    const content = first?.tagName === 'p' ? first : node;
    const checkbox = content.children.find((child) => child.type === 'element');

    if (checkbox?.tagName === 'input' && checkbox.properties.type === 'checkbox') {
      const label = content.children.map(taskText).join('').replace(/\s+/g, ' ').trim();
      if (label) checkbox.properties.ariaLabel = label;
    }
  }

  node.children?.forEach(labelTaskLists);
}

export function rehypeTaskListLabels() {
  return labelTaskLists;
}
