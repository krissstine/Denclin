'use client';
import { useState } from 'react';
import { api, fmtTime } from '@/lib/api';

export default function Track() {
  const [ref, setRef] = useState(''); const [contact, setContact] = useState('');
  const [res, setRes] = useState(null); const [err, setErr] = useState(null);

  async function go(e) {
    e.preventDefault(); setErr(null); setRes(null);
    try { setRes(await api(`/public/track.php?ref=${encodeURIComponent(ref)}&contact=${encodeURIComponent(contact)}`)); }
    catch (x) { setErr(x.message); }
  }
  return (
    <main>
      <h1>Track your appointment</h1>
      <form className="card" onSubmit={go}>
        <label>Reference number</label><input required value={ref} onChange={(e) => setRef(e.target.value)} placeholder="APT-XXXXXX" />
        <label>Contact number used when booking</label><input required value={contact} onChange={(e) => setContact(e.target.value)} />
        <br /><button>Check status</button>
        {err && <p className="err">{err}</p>}
      </form>
      {res && (
        <div className="card">
          <span className={'badge ' + res.status}>{res.status}</span>
          <h3>{res.service}</h3>
          <p>{res.appointment_date} · {fmtTime(res.start_time)} – {fmtTime(res.end_time)}</p>
          {res.patient_message && <p><b>Message from the clinic:</b> {res.patient_message}</p>}
          {res.suggested_date && <p><b>Suggested schedule:</b> {res.suggested_date} {res.suggested_start_time && fmtTime(res.suggested_start_time)}</p>}
        </div>
      )}
    </main>
  );
}