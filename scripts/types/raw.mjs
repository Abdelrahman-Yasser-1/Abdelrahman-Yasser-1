// Escape hatch: markdown or HTML pasted into the README as is.
export default {
  numbered: false,
  required: ['content'],
  render(sec) {
    return Array.isArray(sec.content) ? sec.content.join('\n') : sec.content;
  },
};
