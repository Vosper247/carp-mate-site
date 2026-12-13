// The moderation page's logic (carpmateapp.com/moderate/), kept apart from the
// page so it can be tested: node --test tests/*.test.mjs
//
// A report email's buttons link here as /moderate/#p=<project>&t=<token>. The
// token stays after the "#", so it is never sent to this site's server or in a
// Referer header, and the page removes it from the address bar at once. The
// page then asks the project's social-moderate function, by POST, what the
// report is ("show", which changes nothing) and, on the one button, to act
// ("act", once). Only the two Carp Mate projects can be asked. The link may
// stay in the browser's own history until it is used or expires.

/** The live project, and the development one (for testing the dev app's reports). */
export const PROJECTS = ['spnsjzjfqbxhqfggctfy', 'abvzhqqgmfmttnttwwcc'];

/** { ref, token } from the link's "#" part, or null if it isn't a moderation link. */
export function parseLink(hash) {
  const h = new URLSearchParams(String(hash ?? '').replace(/^#/, ''));
  const ref = h.get('p') ?? '';
  const token = h.get('t') ?? '';
  if (!PROJECTS.includes(ref) || !/^[0-9a-f]{48}$/.test(token)) return null;
  return { ref, token };
}

export const functionUrl = (ref) => `https://${ref}.supabase.co/functions/v1/social-moderate`;

/** The request the page sends: no cookies, no referrer, text/plain so no preflight. */
export function request(token, what) {
  return {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ t: token, do: what }),
    cache: 'no-store',
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  };
}

/** What the page shows for an answer. Every value is shown as text, never as HTML. */
export function view(answer) {
  if (!answer || answer.state === 'invalid') return { title: 'Link not valid', lead: 'This link is not valid. Use a button in the report email.' };
  if (answer.state === 'used') return { title: 'Link used or expired', lead: 'This report has already been dealt with, or the link has expired. Nothing was changed.' };
  if (answer.state === 'done') return { title: 'Done', lead: String(answer.message ?? 'Done.') };
  if (answer.state !== 'open') return { title: 'Not available', lead: 'This page couldn’t reach Carp Mate. Try again later.' };
  const n = Number(answer.reports) || 1;
  return {
    title: `${String(answer.button)}?`,
    lead: 'Check the report, then confirm. Only the button acts, and only once. Closing this page changes nothing.',
    what: `Reported ${String(answer.kind)} by ${String(answer.reported)}`,
    reason: `Reason: ${String(answer.reason)}`,
    note: `Note: ${answer.note ? String(answer.note) : '(none)'}`,
    who: `Reported by ${String(answer.reporter)} · ${n} open report${n === 1 ? '' : 's'}`,
    text: answer.text ? String(answer.text) : 'The content has already been deleted.',
    photo: typeof answer.photo === 'string' && answer.photo.startsWith('data:image/jpeg;base64,') ? answer.photo : null,
    // Content is shown as it is now; say so if its author changed it after the report.
    edited: answer.edited_since === true,
    button: String(answer.button),
    danger: answer.action !== 'leave',
  };
}
