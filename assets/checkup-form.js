// Keep the HTML action and native validation as the non-JavaScript fallback.
function enableForm(form, messages) {
  const button = form.querySelector('[type="submit"]');
  const status = form.querySelector('[role="status"]');
  let state = '';
  function show(next) {
    state = next;
    status.textContent = next ? messages()[next] : '';
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled || !form.reportValidity()) return;
    const body = new FormData(form);
    const uses = body.getAll('uses');
    if (uses.length) body.set('uses', uses.join(', '));
    button.disabled = true;
    show('sending');
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body
      });
      if (!response.ok) throw new Error('Form submission failed');
      form.reset();
      show('success');
    } catch {
      show('error');
    } finally {
      button.disabled = false;
    }
  });
  form.addEventListener('input', () => {
    if (state !== 'sending') show('');
  });
  return () => show(state);
}
