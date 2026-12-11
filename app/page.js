'use client';
import { useEffect, useState } from 'react';
import { api, fmtTime } from '@/lib/api';

// Local date (YYYY-MM-DD), so "today" is correct in the Philippines (UTC+8)
const localToday = () => {
  const d = new Date();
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
  const today = localToday();

  useEffect(() => { api('/public/services.php').then(setServices).catch((e) => setMsg(e.message)); }, []);

  useEffect(() => {
    setMsg(null);
    if (!f.appointment_date || f.appointment_date < today || f.appointment_date.length !== 10) { setSlots([]); return; }
    set('start_time', '');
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
      <p className="muted">Status: Pending. Save this number and the contact number you used, then check your status on the Track page.</p>
    </div></main>
  );

  return (
    <main>
      <h1>Book an appointment</h1>
      <form className="card" onSubmit={submit}>
        <label>Full name *</label><input required value={f.patient_name} onChange={(e) => set('patient_name', e.target.value)} />
        <label>Contact number *</label><input required value={f.contact_number} onChange={(e) => set('contact_number', e.target.value)} placeholder="09xxxxxxxxx" />
        <label>Email (optional)</label><input type="email" value={f.email} onChange={(e) => set('email', e.target.value)} />
        <label>Service *</label>
        <select required value={f.service_id} onChange={(e) => set('service_id', e.target.value)}>
          <option value="">Select a service</option>
          {services.map((s) => <option key={s.id} value={s.id}>{s.name} — {s.price_note}</option>)}
        </select>
        <label>Date * <span className="muted">(Mon–Sat)</span></label>
        <input type="date" required min={today} value={f.appointment_date} onChange={(e) => set('appointment_date', e.target.value)} />
        {f.appointment_date && (<>
          <label>Time *</label>
          {slots.length === 0 ? <p className="muted">No available slots on this date.</p> :
            <div className="slots">{slots.map((s) => (
              <button type="button" key={s.start} className={f.start_time === s.start ? 'on' : ''} onClick={() => set('start_time', s.start)}>{fmtTime(s.start)}</button>
            ))}</div>}
        </>)}
        <label>Notes (optional)</label><textarea rows={3} maxLength={1000} value={f.patient_notes} onChange={(e) => set('patient_notes', e.target.value)} />
        <label style={{display:'flex',gap:8,fontWeight:400}}>
          <input type="checkbox" style={{width:'auto'}} checked={f.privacy_accepted} onChange={(e) => set('privacy_accepted', e.target.checked)} />
          I agree to the clinic collecting my details to process this appointment.
        </label>
        {msg && <p className="err">{msg}</p>}
        <br /><button disabled={busy || !f.start_time || !f.privacy_accepted}>{busy ? 'Sending…' : 'Request appointment'}</button>
      </form>
    </main>
  );
}