// admin-client.js
// When the user clicks the admin button, issue a fetch to /admin with a request header X-Admin: false
// The header is intentionally sent by the client as "false" so the player must intercept the request
// and alter that header to "true" to get the flag.

document.addEventListener('DOMContentLoaded', () => {
  const openBtn = document.getElementById('open-admin');

  async function requestAdmin() {
    openBtn.disabled = true;
    openBtn.textContent = 'Opening…';

    try {
      // navigation is done via fetch so the header is visible in the outgoing request.
      const resp = await fetch('/admin', {
        method: 'GET',
        headers: {
          'X-Admin': 'false', // <-- this is what the player must change to 'true' via Burp
        },
        credentials: 'same-origin',
      });

      // If the proxy modifies the request header to true, the server will respond with HTML.
      // We'll read and open the response (text) in a new window so the UI feels real-world.
      const text = await resp.text();

      // open result in a new tab to simulate a real admin page
      const win = window.open('', '_blank');
      if (win) {
        win.document.write(text);
        win.document.close();
      } else {
        alert('Popup blocked — allow popups for this site to view admin panel.');
      }
    } catch (err) {
      console.error(err);
      alert('Request failed. Check console for details.');
    } finally {
      openBtn.disabled = false;
      openBtn.textContent = 'Open Admin Panel';
    }
  }

  openBtn.addEventListener('click', requestAdmin);

  // also wire the top nav admin link to the same action
  const navLink = document.getElementById('admin-link');
  if (navLink) {
    navLink.addEventListener('click', (e) => {
      e.preventDefault();
      requestAdmin();
    });
  }
});
