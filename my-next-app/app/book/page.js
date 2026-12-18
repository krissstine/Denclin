'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, fmtTime } from '@/lib/api';

const tomorrowISO = () => {
  const d = new Date(); d.setDate(d.getDate() + 1);
  return d.toLocaleDateString('en-CA');
};
const blank = { patient_name: '', contact_number: '', email: '', service_id: '', appointment_date: '', start_time: '', patient_notes: '', privacy: false };

export default function Book() {
  const [services, setServices] = useState([{ id: 1, name: 'Dental Checkup' }, { id: 3, name: 'Tooth Extraction' }, { id: 4, name: 'Dental Cleaning' }, { id: 5, name: 'Tooth Filling' }, { id: 6, name: 'Dentures' }]);
  const [slots, setSlots] = useState(null);      // null = no date chosen yet
  const [f, setF] = useState(blank);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [showTerms, setShowTerms] = useState(false);
  const [read, setRead] = useState(false);      // true once the patient has opened and accepted the terms

  const set = (k, v) => setF((x) => ({ ...x, [k]: v }));

  useEffect(() => { fetch('http://localhost/Denclin/get_services.php').then((r) => r.json()).then((d) => { if (Array.isArray(d) && d.length) setServices(d); }).catch(() => {}); }, []);

  useEffect(() => {
    if (!f.appointment_date) { setSlots(null); return; }
    setSlots(undefined);
    api('/public/slots.php?date=' + encodeURIComponent(f.appointment_date))
      .then((s) => setSlots(s))
      .catch(() => setSlots([]));
  }, [f.appointment_date]);

  async function submit(e) {
    e.preventDefault(); setErr(null);
    if (!f.start_time) { setErr('Please choose an open time slot.'); return; }
    setBusy(true);
    try {
      const r = await api('/public/book.php', { method: 'POST', body: {
        patient_name: f.patient_name.trim(),
        contact_number: f.contact_number.trim(),
        email: f.email.trim(),
        service_id: Number(f.service_id),
        appointment_date: f.appointment_date,
        start_time: f.start_time,
        patient_notes: f.patient_notes.trim(),
        privacy_accepted: f.privacy,
      } });
      setDone(r);
    } catch (x) {
      setErr(x.message);
      if (/slot/i.test(x.message)) set('start_time', '');   // slot was taken: choose again
    } finally { setBusy(false); }
  }

  if (done) return (
    <main>
      <div className="card" style={{ textAlign: 'center' }}>
        <h1>Request sent</h1>
        <p>Your appointment request is <b>Pending</b>. It is confirmed only after the receptionist approves it.</p>
        <p className="muted" style={{ marginBottom: 4 }}>Your reference number</p>
        <p style={{ fontSize: '2rem', fontWeight: 700, letterSpacing: 2, color: 'var(--brand)', margin: '0 0 12px' }}>{done.reference_no}</p>
        <p className="muted">Save this number. You need it, with your contact number, to track your booking.</p>
        <div className="row" style={{ justifyContent: 'center', marginTop: 18 }}>
          <Link href="/track"><button>Track my booking</button></Link>
          <Link href="/"><button className="alt">Back to home</button></Link>
        </div>
      </div>
    </main>
  );

  return (
    <main>
      <h1>Book an appointment</h1>
      <p className="muted">No account needed. The receptionist reviews every request.</p>

      <form className="card" onSubmit={submit}>
        <label htmlFor="name">Full name</label>
        <input id="name" required value={f.patient_name} onChange={(e) => set('patient_name', e.target.value)} autoComplete="name" />

        <label htmlFor="phone">Contact number</label>
        <input id="phone" required inputMode="tel" placeholder="09XXXXXXXXX" value={f.contact_number} onChange={(e) => set('contact_number', e.target.value)} autoComplete="tel" />

        <label htmlFor="email">Email (optional)</label>
        <input id="email" type="email" value={f.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" />

        <label htmlFor="service">Service</label>
        <select id="service" required value={f.service_id} onChange={(e) => set('service_id', e.target.value)}>
          <option value="">Choose a service</option>
          {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>

        <label htmlFor="date">Preferred date</label>
        <input id="date" type="date" required min={tomorrowISO()} value={f.appointment_date}
          onChange={(e) => { set('appointment_date', e.target.value); set('start_time', ''); }} />

        <label>Open time slots</label>
        {slots === null && <p className="muted">Pick a date to see the open time slots.</p>}
        {slots === undefined && <p className="muted">Checking open slots...</p>}
        {Array.isArray(slots) && slots.length === 0 && <p className="muted">No open slots on this date. Please try another day (the clinic is open Monday to Saturday).</p>}
        {Array.isArray(slots) && slots.length > 0 && (
          <div className="slots" role="group" aria-label="Open time slots">
            {slots.map((s) => (
              <button type="button" key={s.start} className={f.start_time === s.start ? 'on' : ''} aria-pressed={f.start_time === s.start} onClick={() => set('start_time', s.start)}>
                {fmtTime(s.start)} - {fmtTime(s.end)}
              </button>
            ))}
          </div>
        )}

        <label htmlFor="notes">Notes for the clinic (optional)</label>
        <textarea id="notes" rows={3} maxLength={1000} value={f.patient_notes} onChange={(e) => set('patient_notes', e.target.value)} />

        <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontWeight: 400, marginTop: 20 }}>
          <input
            type="checkbox" required checked={f.privacy} style={{ width: 'auto', marginTop: 4 }}
            onChange={(e) => {
              if (e.target.checked && !read) { setShowTerms(true); return; }   // must open and read first
              set('privacy', e.target.checked);
            }}
          />
          <span>
            I have read and agree to the{' '}
            <button type="button" onClick={() => setShowTerms(true)}
              style={{ all: 'unset', cursor: 'pointer', color: '#0b5fa5', textDecoration: 'underline' }}>
              Appointment Terms and Conditions and Data Privacy Notice
            </button>.
          </span>
        </label>

        {err && <p className="err" role="alert">{err}</p>}
        <button disabled={busy}>{busy ? 'Sending...' : 'Send request'}</button>
      </form>

      {showTerms && (
        <div className="dlg-overlay" onClick={() => setShowTerms(false)}>
          <div className="dlg-panel" role="dialog" aria-modal="true" aria-labelledby="terms-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="terms-title">Appointment Terms and Conditions</h2>
            <p className="muted">Please read the following before booking your appointment.</p>
            <ul style={{ paddingLeft: 18 }}>
              <li><b>Appointment Booking:</b> Please book your appointment 1–2 days before your visit.</li>
              <li><b>Walk-ins:</b> Walk-in patients are accepted for emergencies only.</li>
              <li><b>Appointment Duration:</b> Each patient has an estimated appointment time of 1 hour.</li>
              <li><b>Maximum Extraction:</b> Only 2 teeth can be extracted per appointment, and both must be on the same side.</li>
              <li><b>Tooth Extraction:</b> Another extraction is allowed after skipping one day.</li>
            </ul>
            <h3>Data Privacy Notice</h3>
            <p>Your personal information will only be used for appointment booking and dental services. We will keep your information private and secure.</p>
            <div className="row" style={{ marginTop: 16, justifyContent: 'flex-end' }}>
              <button type="button" className="alt" onClick={() => setShowTerms(false)}>Close</button>
              <button type="button" onClick={() => { setRead(true); set('privacy', true); setShowTerms(false); }}>I have read and agree</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
