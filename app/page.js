'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, fmtTime } from '@/lib/api';

// Local date (YYYY-MM-DD), so "tomorrow" is correct in the Philippines (UTC+8)
const localTomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export default function Book() {
  const [services, setServices] = useState([]);
  const [slots, setSlots] = useState([]);
  const [f, setF] = useState({ patient_name:'', contact_number:'', email:'', service_id:'', appointment_date:'', start_time:'', patient_notes:'', privacy_accepted:false });
  const [msg, setMsg] = useState(null);
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const earliest = localTomorrow();
  const isSunday = f.appointment_date && new Date(f.appointment_date + 'T00:00').getDay() === 0;

  useEffect(() => { api('/public/services.php').then(setServices).catch((e) => setMsg(e.message)); }, []);

  useEffect(() => {
    setMsg(null); setSlots([]); set('start_time', '');
    if (!f.appointment_date || f.appointment_date < earliest || f.appointment_date.length !== 10) return;
    api('/public/slots.php?date=' + f.appointment_date).then(setSlots).catch((e) => setMsg(e.message));
  }, [f.appointment_date]);

  async function submit(e) {
    e.preventDefault(); setMsg(null); setBusy(true);
    try { setDone(await api('/public/book.php', { method:'POST', body:f })); }
    catch (err) {
      setMsg(err.message);
      if (f.appointment_date) api('/public/slots.php?date=' + f.appointment_date).then(setSlots).catch(() => {});
    }
    setBusy(false);
  }

  if (done) return (
    <main><div className="card">
      <h2 className="ok">Request received!</h2>
      <p>Your reference number is <b style={{fontSize:24}}>{done.reference_no}</b></p>
      <p className="muted">Status: Pending. Save this number and the contact number you used, then check your status on the <Link href="/track">Track page</Link>.</p>
    </div></main>
  );

  return (
    <main>
      <h1>Book a dental appointment</h1>
      <p className="muted">
        Brent Hospital &amp; College Incorporated<br />
        Dr. JB Galvez, General Dentistry. Monday to Saturday, 10:00 AM to 2:00 PM.<br />
        Students dental check-up: Monday to Friday, 9:00 AM to 12:00 PM. Call Joy at <a href="tel:09659033879">09659033879</a>.
      </p>
      <section className="card">
        <h2 style={{fontSize:18}}>Appointment terms and conditions</h2>
        <p>Please read the following before booking your appointment.</p>
        <ul>
          <li><b>Appointment booking:</b> Please book your appointment 1–2 days before your visit.</li>
          <li><b>Walk-ins:</b> Walk-in patients are accepted for emergencies only.</li>
          <li><b>Appointment duration:</b> Each patient has an estimated appointment time of 1 hour.</li>
          <li><b>Maximum extraction:</b> Only 2 teeth can be extracted per appointment, and both must be on the same side.</li>
          <li><b>Tooth extraction:</b> Another extraction is allowed after skipping one day.</li>
        </ul>
        <h2 style={{fontSize:18}}>Data privacy notice</h2>
        <p>Your personal information will only be used for appointment booking and dental services. We will keep your information private and secure.</p>
      </section>
      <form className="card" onSubmit={submit}>
        <h2 style={{fontSize:18,marginTop:0}}>Patient and appointment details</h2>
        <label>Full name *</label><input required value={f.patient_name} onChange={(e) => set('patient_name', e.target.value)} />
        <label>Contact number *</label><input type="tel" required value={f.contact_number} onChange={(e) => set('contact_number', e.target.value)} placeholder="09xxxxxxxxx" />
        <label>Email (optional)</label><input type="email" value={f.email} onChange={(e) => set('email', e.target.value)} />
        <label>Service *</label>
        <select required value={f.service_id} onChange={(e) => set('service_id', e.target.value)}>
          <option value="">Select a service</option>
          {services.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.price_note})</option>)}
        </select>
        <label>Date * <span className="muted">(Monday to Saturday)</span></label>
        <input type="date" required min={earliest} value={f.appointment_date} onChange={(e) => set('appointment_date', e.target.value)} />
        {f.appointment_date && (<>
          <label>Time *</label>
          {isSunday ? <p className="err">The clinic is closed on Sundays. Please choose another date.</p> :
            slots.length === 0 ? <p className="muted">No available slots on this date.</p> :
            <div className="slots">{slots.map((s) => (
              <button type="button" key={s.start} className={f.start_time === s.start ? 'on' : ''} onClick={() => set('start_time', s.start)}>{fmtTime(s.start)}</button>
            ))}</div>}
        </>)}
        <label>Notes (optional)</label><textarea rows={3} maxLength={1000} value={f.patient_notes} onChange={(e) => set('patient_notes', e.target.value)} />
        <label style={{display:'flex',gap:8,alignItems:'flex-start',fontWeight:400}}>
          <input type="checkbox" required style={{width:'auto',marginTop:5}} checked={f.privacy_accepted} onChange={(e) => set('privacy_accepted', e.target.checked)} />
          I have read and agree to the Appointment Terms and Conditions and Data Privacy Notice.
        </label>
        {msg && <p className="err">{msg}</p>}
        <button disabled={busy || !f.start_time || !f.privacy_accepted}>{busy ? 'Sending…' : 'Request appointment'}</button>
      </form>
    </main>
  );
}