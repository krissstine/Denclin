'use client';
import { useCallback, useEffect, useState } from 'react';
import { api, fmtTime } from '@/lib/api';

const STATUSES = ['', 'Pending', 'Approved', 'Rejected', 'Alternative Schedule Suggested', 'Cancelled', 'Completed'];
const SUGGEST = 'Alternative Schedule Suggested';

// Which actions staff can take from each status: [new status, button label]
const ACTIONS = {
  Pending: [['Approved', 'Approve'], ['Rejected', 'Reject'], [SUGGEST, 'Suggest other time'], ['Cancelled', 'Cancel']],
  Approved: [['Completed', 'Mark completed'], [SUGGEST, 'Suggest other time'], ['Cancelled', 'Cancel']],
  [SUGGEST]: [['Approved', 'Approve'], ['Cancelled', 'Cancel']],
};

const todayISO = () => new Date().toLocaleDateString('en-CA');

export default function Admin() {
  const [user, setUser] = useState(undefined);
  const [login, setLogin] = useState({ username: '', password: '' });
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filter, setFilter] = useState('Pending');
  const [date, setDate] = useState('');
  const [q, setQ] = useState('');
  const [err, setErr] = useState(null);

  // confirmation dialog
  const [dlg, setDlg] = useState(null);          // { a, status }
  const [form, setForm] = useState({ message: '', note: '', date: '', slot: '' });
  const [slots, setSlots] = useState([]);
  const [dlgErr, setDlgErr] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    const p = new URLSearchParams();
    if (filter) p.set('status', filter);
    if (date) p.set('date', date);
    if (q.trim()) p.set('q', q.trim());
    api('/staff/appointments.php' + (p.toString() ? '?' + p : ''))
      .then((r) => { setRows(r); setErr(null); })
      .catch((e) => setErr(e.message));
    api('/staff/dashboard.php').then(setSummary).catch(() => {});
  }, [filter, date, q]);

  useEffect(() => { api('/staff/auth.php').then(setUser).catch(() => setUser(null)); }, []);
  useEffect(() => {
    if (!user) return;
    const t = setTimeout(load, 250);   // small delay while typing in the search box
    return () => clearTimeout(t);
  }, [user, load]);

  // load open slots when staff picks a date for a suggested schedule
  useEffect(() => {
    if (!dlg || dlg.status !== SUGGEST || !form.date) { setSlots([]); return; }
    api('/public/slots.php?date=' + encodeURIComponent(form.date)).then(setSlots).catch(() => setSlots([]));
  }, [dlg, form.date]);

  async function doLogin(e) {
    e.preventDefault(); setErr(null);
    try {
      setUser(await api('/staff/auth.php?action=login', { method: 'POST', body: login }));
      window.dispatchEvent(new Event('staff-auth'));   // tells the sidebar to appear
    } catch (x) { setErr(x.message); }
  }

  function openDialog(a, status) {
    setDlg({ a, status });
    setForm({ message: '', note: '', date: '', slot: '' });
    setDlgErr(null);
  }

  async function confirm() {
    const { a, status } = dlg;
    const needsReason = status === 'Rejected' || status === 'Cancelled';
    if (needsReason && !form.message.trim()) { setDlgErr('Please write a reason. The patient will see it.'); return; }
    const body = { id: a.id, status, patient_message: form.message.trim(), staff_note: form.note.trim() };
    if (status === SUGGEST) {
      const s = slots.find((x) => x.start === form.slot);
      if (!form.date || !s) { setDlgErr('Choose a date and one of the open time slots.'); return; }
      body.suggested_date = form.date; body.suggested_start_time = s.start; body.suggested_end_time = s.end;
    }
    setBusy(true); setDlgErr(null);
    try { await api('/staff/appointments.php', { method: 'POST', body }); setDlg(null); load(); }
    catch (x) { setDlgErr(x.message); }
    finally { setBusy(false); }
  }

  if (user === undefined) return <main><p>Loading...</p></main>;
  if (!user) return (
    <main className="staff-login">
      <form className="card" onSubmit={doLogin}>
        <h2>Staff login</h2>
        <p className="muted">Dental Clinic staff dashboard</p>
        <label>Username</label><input required autoComplete="username" value={login.username} onChange={(e) => setLogin({ ...login, username: e.target.value })} />
        <label>Password</label><input type="password" required autoComplete="current-password" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} />
        {err && <p className="err" role="alert">{err}</p>}
        <button>Log in</button>
        <p className="muted" style={{ marginTop: 16 }}><a href="/">Back to the website</a></p>
      </form>
    </main>
  );

  const cards = summary ? [
    ['Pending requests', summary.pending, () => { setFilter('Pending'); setDate(''); }],
    ['Approved', summary.approved, () => { setFilter('Approved'); setDate(''); }],
    ['Upcoming', summary.upcoming, () => { setFilter('Approved'); setDate(''); }],
    ['Today', summary.today, () => { setFilter(''); setDate(todayISO()); }],
  ] : [];

  return (
    <main className="wide">
      <header className="page-head">
        <h1>Appointments</h1>
        <p className="muted">Review requests, confirm visits and manage the schedule.</p>
      </header>

      {summary && (
        <div className="stat-grid">
          {cards.map(([label, n, onClick]) => (
            <button key={label} className="card stat" onClick={onClick}>
              <span className="num">{n}</span>
              <span className="muted">{label}</span>
            </button>
          ))}
        </div>
      )}

      <div className="filters">
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Status">
          {STATUSES.map((s) => <option key={s} value={s}>{s || 'All statuses'}</option>)}
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Date" />
        <input className="grow" placeholder="Search name, reference, phone or service" value={q} onChange={(e) => setQ(e.target.value)} />
        {(date || q) && <button className="alt" onClick={() => { setDate(''); setQ(''); }}>Clear</button>}
      </div>

      {err && <p className="err" role="alert">{err}</p>}
      <div className="card table-card">
        <table className="stack">
          <thead><tr><th>Ref</th><th>Patient</th><th>Service</th><th>When</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={6} className="muted">No appointments match these filters.</td></tr>}
            {rows.map((a) => (
              <tr key={a.id}>
                <td data-label="Ref">{a.reference_no}</td>
                <td data-label="Patient">
                  {a.patient_name}<br /><span className="muted">{a.contact_number}</span>
                  {a.patient_notes && <><br /><span className="muted">Note: {a.patient_notes}</span></>}
                </td>
                <td data-label="Service">{a.service}</td>
                <td data-label="When">{a.appointment_date}<br />{fmtTime(a.start_time)} - {fmtTime(a.end_time)}
                  {a.suggested_date && <><br /><span className="muted">Suggested: {a.suggested_date} {a.suggested_start_time && fmtTime(a.suggested_start_time)}</span></>}
                </td>
                <td data-label="Status"><span className={'badge ' + a.status.replace(/\s+/g, '')}>{a.status}</span>
                  {a.patient_message && <><br /><span className="muted">{a.patient_message}</span></>}
                </td>
                <td data-label="Actions">
                  <div className="row">
                    {(ACTIONS[a.status] || []).map(([st, label]) => (
                      <button key={st} className={st === 'Approved' ? '' : 'alt'} onClick={() => openDialog(a, st)}>{label}</button>
                    ))}
                    {!ACTIONS[a.status] && <span className="muted">No actions</span>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {summary?.recent?.length > 0 && (
        <div className="card">
          <h3>Recent activity</h3>
          {summary.recent.map((r, i) => (
            <p key={i} className="muted">
              {r.full_name || 'Staff'}: {String(r.action).replace(/[._]/g, ' ')}{r.record_id ? ' #' + r.record_id : ''} ({r.created_at})
            </p>
          ))}
        </div>
      )}

      {dlg && (
        <div className="dlg-overlay" onClick={() => !busy && setDlg(null)}>
          <div className="dlg-panel" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h2>{dlg.status === SUGGEST ? 'Suggest another schedule' : (ACTIONS[dlg.a.status].find(([s]) => s === dlg.status) || [])[1]}</h2>
            <p className="muted">
              {dlg.a.patient_name} ({dlg.a.reference_no})<br />
              {dlg.a.service}, {dlg.a.appointment_date} at {fmtTime(dlg.a.start_time)}
            </p>

            {dlg.status === SUGGEST && (
              <>
                <label>New date</label>
                <input type="date" min={todayISO()} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value, slot: '' })} />
                <label>Open time slots</label>
                <select value={form.slot} onChange={(e) => setForm({ ...form, slot: e.target.value })} disabled={!form.date}>
                  <option value="">{!form.date ? 'Pick a date first' : slots.length ? 'Choose a time' : 'No open slots on this date'}</option>
                  {slots.map((s) => <option key={s.start} value={s.start}>{fmtTime(s.start)} - {fmtTime(s.end)}</option>)}
                </select>
              </>
            )}

            <label>
              {dlg.status === 'Rejected' || dlg.status === 'Cancelled' ? 'Reason shown to the patient (required)' : 'Message shown to the patient (optional)'}
            </label>
            <textarea rows={3} maxLength={500} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            <label>Internal note (staff only)</label>
            <textarea rows={2} maxLength={500} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />

            {dlgErr && <p className="err" role="alert">{dlgErr}</p>}
            <div className="row" style={{ marginTop: 16, justifyContent: 'flex-end' }}>
              <button className="alt" onClick={() => setDlg(null)} disabled={busy}>Back</button>
              <button onClick={confirm} disabled={busy}>{busy ? 'Saving...' : 'Confirm'}</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}