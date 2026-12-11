'use client';
import { useState } from 'react';
import { api } from '@/lib/api';

export default function MyInquiry() {
  const [ref, setRef] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState({});
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const found = {};
    if (!/^INQ-[A-Z0-9]{6}$/.test(ref)) found.ref = 'Enter a valid inquiry number (INQ-XXXXXX).';
    if (!/^09\d{9}$/.test(phone)) found.phone = 'Enter an 11-digit number starting with 09.';
    setErrors(found); setErr(''); setResult(null);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      setResult(await api('/public/inquiry.php', {
        method: 'POST',
        body: { action: 'open', ref, contact: phone },
      }));
    } catch (x) { setErr(x.message); }
    setBusy(false);
  }

  async function sendReply(e) {
    e.preventDefault();
    if (!reply.trim()) return;
    setErr(''); setSending(true);
    try {
      setResult(await api('/public/inquiry.php', {
        method: 'POST',
        body: { action: 'reply', ref, contact: phone, message: reply.trim() },
      }));
      setReply('');
    } catch (x) { setErr(x.message); }
    setSending(false);
  }

  const isStaff = (m) => ['staff', 'admin'].includes(String(m.sender_type).toLowerCase());
  const inquiry = result?.inquiry;
  const messages = result?.messages || [];

  return (
    <main>
      <h1>My inquiry</h1>

      <form className="card" onSubmit={submit} noValidate>
        <label>Inquiry number *</label>
        <input value={ref} maxLength={10} placeholder="INQ-XXXXXX"
          onChange={(e) => { setRef(e.target.value.toUpperCase().replace(/\s/g, '')); setResult(null); }} />
        {errors.ref && <p className="err">{errors.ref}</p>}

        <label>Contact number *</label>
        <input value={phone} maxLength={11} inputMode="numeric" placeholder="09xxxxxxxxx"
          onChange={(e) => { setPhone(e.target.value.replace(/\D/g, '')); setResult(null); }} />
        {errors.phone && <p className="err">{errors.phone}</p>}

        {!result && err && <p className="err">{err}</p>}
        <br /><button disabled={busy}>{busy ? 'Checking…' : 'Check reply'}</button>
      </form>

      {result && (
        <>
          <br />
          <div className="card">
            <h2>{inquiry.subject || 'Your inquiry'}</h2>
            <p>Status: {inquiry.status}</p>

            {messages.map((m, i) => (
              <div key={i}>
                <p><b>{isStaff(m) ? 'Clinic' : 'You'}</b></p>
                <p style={{ whiteSpace: 'pre-wrap' }}>{m.message_body}</p>
                <p className="muted">{m.created_at}</p>
              </div>
            ))}

            {!messages.some(isStaff) && (
              <p style={{ background: '#fef3c7', padding: 12, borderRadius: 8 }}>
                <b>Waiting for reply.</b> Our staff hasn&apos;t responded yet. Please check again later.
              </p>
            )}

            {inquiry.status !== 'Closed' ? (
              <form onSubmit={sendReply}>
                <label>Add a follow-up</label>
                <textarea required rows={3} maxLength={3000} value={reply}
                  onChange={(e) => setReply(e.target.value)} />
                {err && <p className="err">{err}</p>}
                <br /><button disabled={sending || !reply.trim()}>{sending ? 'Sending…' : 'Send'}</button>
              </form>
            ) : (
              <p className="muted">This inquiry is closed. Please send a new message from the Contact page.</p>
            )}
          </div>
        </>
      )}
    </main>
  );
}