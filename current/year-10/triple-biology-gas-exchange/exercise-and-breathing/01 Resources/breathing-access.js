
document.addEventListener('click', event => {
  const button = event.target.closest('[data-breathing-access]');
  if (!button) return;
  const enabled = document.body.classList.toggle('breathing-large');
  button.setAttribute('aria-pressed', String(enabled));
});
