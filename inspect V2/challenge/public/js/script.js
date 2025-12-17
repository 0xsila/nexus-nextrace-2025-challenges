// script.js
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('getFlag');
  const result = document.getElementById('result');

  // Note: because the button is disabled in HTML, this event will NOT fire
  // until the player removes the disabled attribute (via inspector) or
  // otherwise enables the button.
  btn.addEventListener('click', async () => {
    result.textContent = 'Requesting flag...';

    try {
      const res = await fetch('/flag', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ request: 'get-flag' })
      });

      const data = await res.json();
      if (res.ok && data.flag) {
        // show flag in the page
        result.textContent = data.flag;
      } else {
        result.textContent = data.error || 'no flag :(';
      }
    } catch (err) {
      result.textContent = 'network error';
      console.error(err);
    }
  });
});
