'use client';
import { useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function Contact() {
  const [f, setF] = useState({ name:'', contact_number:'', email:'', subject:'', message:'' });
  const [done, setDone] = useState(null); const [err, setErr] = useState(null); const [busy, setBusy] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  async function submit(e) {
    e.preventDefault(); setErr(null); setBusy(true);
    try { setDone(await api('/public/inquire.php', { method:'POST', body:f })); } catch (x) { setErr(x.message); }
    setBusy(false);
  }
  if (done) return (
    <main><div className="card">
      <h2 className="ok">Message sent!</h2>
      <p>Your inquiry number is <b style={{fontSize:24}}>{done.inquiry_reference}</b></p>
      <p className="muted">Save it with the contact number you used. Check for our reply on the <Link href="/inquiry">Inquiry page</Link>.</p>
    </div></main>
  );
  return (
    <main>
      <h1>Contact us</h1>

      <div className="card">
        <h2>Dr. JB Galvez</h2>
        <h3>Brent Hospital &amp; College Incorporated</h3>

        <p>Dentist, General Dentistry</p>
        <p><b>Clinic hours:</b> Monday to Saturday, 10:00 AM - 2:00 PM</p>
        <p><b>Students dental check-up:</b> Monday to Friday, 9:00 AM - 12:00 PM</p>
        <p><b>For appointments, call Joy:</b> <a href="tel:09659033879">09659033879</a></p>
      </div>
      <br />

      <form className="card" onSubmit={submit}>
        <label>Full name *</label><input required value={f.name} onChange={(e) => set('name', e.target.value)} />
        <label>Contact number *</label><input required value={f.contact_number} onChange={(e) => set('contact_number', e.target.value)} placeholder="09xxxxxxxxx" />
        <label>Email (optional)</label><input type="email" value={f.email} onChange={(e) => set('email', e.target.value)} />
        <label>Subject (optional)</label><input maxLength={190} value={f.subject} onChange={(e) => set('subject', e.target.value)} />
        <label>Your question *</label><textarea required rows={5} maxLength={3000} value={f.message} onChange={(e) => set('message', e.target.value)} />
        {err && <p className="err">{err}</p>}
        <br /><button disabled={busy}>{busy ? 'Sending…' : 'Send message'}</button>
      </form>
    </main>
  );
}