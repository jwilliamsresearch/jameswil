/** A row of buttons that shows one thing at a time: each button's data-show matches the data-for of what it shows. */
for (const box of document.querySelectorAll<HTMLElement>('[data-pick]')) {
  const buttons = box.querySelectorAll<HTMLButtonElement>('[data-show]');
  buttons.forEach((b) => b.addEventListener('click', () => {
    buttons.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    box.querySelectorAll('[data-for]').forEach((e) => e.toggleAttribute('hidden', e.getAttribute('data-for') !== b.dataset.show));
  }));
}
