// Set NEXT_PUBLIC_API_URL in .env.local if your PHP API lives elsewhere.
export const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost/api';

export async function api(path, opts = {}) {
  const res = await fetch(API + path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); }
  catch { throw new Error('Server returned non-JSON (' + res.status + '): ' + text.slice(0, 150)); }
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const fmtTime = (t) => {
  const [h, m] = t.split(':'); const hr = +h;
  return `${hr % 12 || 12}:${m} ${hr < 12 ? 'AM' : 'PM'}`;
};