/** Native Back and gameplay shortcuts must act on the same visible layer. */
export function activeDialog(root) {
  const focused = root.activeElement?.closest('dialog[open]');
  if (focused) return focused;
  // Focus can return to the body when a selected button is removed. Settings
  // precedes Pause in the document, even when opened on top of it. A live
  // draft is non-modal and must also yield to the banishment picker.
  return root.querySelector('#skins[open]') ?? root.querySelector('#settings[open], #banish-dialog[open]') ??
    [...root.querySelectorAll('dialog[open]')].at(-1);
}
