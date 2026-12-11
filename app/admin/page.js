'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, fmtTime } from '@/lib/api';

export default function Admin() {
  const [user, setUser] = useState(undefined);
  const [login, setLogin] = useState({ username:'', password:'' });
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState('Pending');
  const [err, setErr] = useState(null);

  const load = useCallback(() => {
    api('/staff/appointments.php' + (filter ? '?status=' + encodeURIComponent(filter) : '')).then(setRows).catch((e) => setErr(e.message));
  }, [filter]);

  useEffect(() => { api('/staff/auth.php').then(setUser).catch(() => setUser(null)); }, []);
  useEffect(() => { if (user) load(); }, [user, load]);

  async function doLogin(e) {
    e.preventDefault(); setErr(null);
    try { setUser(await api('/staff/auth.php?action=login', { method:'POST', body:login })); } catch (x) { setErr(x.message); }
  }
  async function act(a, status) {
    let patient_message = '', suggested_date = '', suggested_start_time = '', suggested_end_time = '';
    if (status !== 'Approved' && status !== 'Completed') {
      patient_message = prompt('Message shown to the patient (optional):') ?? null;
      if (patient_message === null) return;
    }
    if (status === 'Alternative Schedule Suggested') {
      suggested_date = prompt('Suggested date (YYYY-MM-DD):') || '';
      suggested_start_time = prompt('Suggested start time (HH:MM, 24h):') || '';
      if (suggested_start_time) suggested_end_time = `${String(+suggested_start_time.split(':')[0] + 1).padStart(2, '0')}:${suggested_start_time.split(':')[1]}`;
    }
    try { await api('/staff/appointments.php', { method:'POST', body:{ id:a.id, status, patient_message, suggested_date, suggested_start_time, suggested_end_time } }); load(); }
    catch (x) { alert(x.message); }
  }

  if (user === undefined) return <main><p>Loading…</p></main>;
  if (!user) return (
    <main><form className="card" onSubmit={doLogin}>
      <h2>Staff login</h2>
      <label>Username</label><input required value={login.username} onChange={(e) => setLogin({ ...login, username:e.target.value })} />
      <label>Password</label><input type="password" required value={login.password} onChange={(e) => setLogin({ ...login, password:e.target.value })} />
      {err && <p className="err">{err}</p>}<br /><button>Log in</button>
    </form></main>
  );

  return (
    <main className="wide">
      <div className="row" style={{justifyContent:'space-between',alignItems:'center'}}>
        <h1>Appointments</h1>
        <div className="row">
          <select style={{width:'auto'}} value={filter} onChange={(e) => setFilter(e.target.value)}>
            {['', 'Pending','Approved','Rejected','Alternative Schedule Suggested','Cancelled','Completed'].map((s) => <option key={s} value={s}>{s || 'All'}</option>)}
          </select>

          <a href="/admin/schedule"><button className="alt">Schedule</button></a>
          <a href="/admin/account"><button className="alt">Account</button></a>
          <a href="/admin/inbox"><button className="alt">Inbox</button></a>
          <button className="alt" onClick={async () => { await api('/staff/auth.php?action=logout'); setUser(null); }}>Log out ({user.name})</button>
        </div>
      </div>
      {err && <p className="err">{err}</p>}
      <div className="card" style={{overflowX:'auto'}}>
        <table>
          <thead><tr><th>Ref</th><th>Patient</th><th>Service</th><th>When</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id}>
                <td>{a.reference_no}</td>
                <td>{a.patient_name}<br /><span className="muted">{a.contact_number}</span>{a.patient_notes && <><br /><span className="muted">“{a.patient_notes}”</span></>}</td>
                <td>{a.service}</td>
                <td>{a.appointment_date}<br />{fmtTime(a.start_time)}</td>
                <td><span className={'badge ' + a.status}>{a.status}</span></td>
                <td><div className="row">
                  {a.status === 'Pending' && <>
                    <button onClick={() => act(a, 'Approved')}>Approve</button>
                    <button className="alt" onClick={() => act(a, 'Alternative Schedule Suggested')}>Suggest other</button>
                    <button className="alt" onClick={() => act(a, 'Rejected')}>Reject</button></>}
                  {a.status === 'Approved' && <>
                    <button onClick={() => act(a, 'Completed')}>Complete</button>
                    <button className="alt" onClick={() => act(a, 'Cancelled')}>Cancel</button></>}
                </div></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={6} className="muted">No appointments.</td></tr>}
          </tbody>
        </table>
      </div>
    </main>
  );
}