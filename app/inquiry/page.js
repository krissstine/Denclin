'use client';
import { useState } from 'react';
import { api } from '@/lib/api';

export default function Inquiry() {
  const [ref, setRef] = useState('');
  const [contact, setContact] = useState('');
  const [data, setData] = useState(null);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault(); setErr(null); setData(null); setBusy(true);
    try {
      const res = await api('/public/inquiry_status.php', {
        method: 'POST',
        body: { inquiry_reference: ref.trim(), contact_number: contact.trim() },
      });
      setData(res.inquiry || res);
    } catch (x) { setErr(x.message); }
    setBusy(false);
  }

  return (
    <main>
      <h1>My inquiry</h1>
      <form className="card" onSubmit={submit}>
        <label>Inquiry number *</label>
        <input required value={ref} onChange={(e) => setRef(e.target.value)} />
        <label>Contact number *</label>
        <input required value={contact} onChange={(e) => setContact(e.target.value)} placeholder="09xxxxxxxxx" />
        {err && <p className="err">{err}</p>}
        <br /><button disabled={busy}>{busy ? 'Checking…' : 'Check reply'}</button>
      </form>

      {data && (
        <div className="card">
          <h2>{data.subject || 'Your inquiry'}</h2>
          <p className="muted">Status: {data.status}</p>
          <p><b>Your question:</b> {data.message}</p>
          <p><b>Clinic reply:</b> {data.reply || 'No reply yet. Please check again later.'}</p>
        </div>
      )}
    </main>
  );
}