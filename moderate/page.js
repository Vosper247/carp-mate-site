// Wires moderate/logic.js to the page. Nothing here builds HTML from data:
// every value goes in as text.
import { functionUrl, parseLink, request, view } from './logic.js';

const $ = (id) => document.getElementById(id);

// Never shown inside a frame (GitHub Pages can't send a header that forbids
// framing, so the page stays hidden unless it is the top window).
if (window.top === window.self) {
  document.documentElement.classList.remove('framed');
  const link = parseLink(location.hash);
  // The token leaves the address bar and this tab's back list at once. The
  // browser's own history may still hold the link it was opened with: it
  // stays usable from there until it is used or its 14 days end (runbook).
  history.replaceState(null, '', location.pathname);

  const show = (v) => {
    $('title').textContent = v.title;
    $('lead').textContent = v.lead;
    $('report').hidden = !v.what;
    $('confirm').hidden = !v.button;
    if (!v.what) return;
    for (const k of ['what', 'reason', 'note', 'who', 'text']) $(k).textContent = v[k];
    $('photo').hidden = !v.photo;
    $('edited').hidden = !v.edited;
    if (v.photo) $('photo').src = v.photo;
    $('confirm').textContent = v.button;
    $('confirm').classList.toggle('danger', v.danger);
  };
  const ask = async (what) => {
    try {
      const r = await fetch(functionUrl(link.ref), request(link.token, what));
      return await r.json();
    } catch {
      return { state: 'offline' };
    }
  };

  if (!link) {
    show(view(null));
  } else {
    show({ title: 'Report', lead: 'Loading the report…' });
    ask('show').then((answer) => {
      show(view(answer));
      $('confirm').addEventListener('click', async () => {
        $('confirm').disabled = true;
        $('confirm').textContent = 'Working…';
        show(view(await ask('act')));
      }, { once: true });
    });
  }
}
