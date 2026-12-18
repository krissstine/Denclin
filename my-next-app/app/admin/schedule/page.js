'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

const DAYS = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const blank = { start_date:'', end_date:'', all_day:true, start_time:'10:00', end_time:'14:00', reason:'' };

export default function Schedule() {
  const [user, setUser] = useState(undefined);
  const [rules, setRules] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [form, setForm] = useState(blank);
  const [note, setNote] = useState(null);
  const [err, setErr] = useState(null);

  const loadAll = () => {
    api('/staff/hours.php').then(setRules).catch((e) => setErr(e.message));
    api('/staff/closures.php').then(setBlocks).catch((e) => setErr(e.message));
  };
  useEffect(() => { api('/staff/auth.php').then((u) => { setUser(u); loadAll(); }).catch(() => setUser(null)); }, []);

  const editRule = (i, k, v) => setRules((r) => r.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const isAdmin = user?.role === 'admin';

  async function saveHours() {
    setErr(null); setNote(null);
    try { await api('/staff/hours.php', { method:'POST', body:{ rules } }); setNote('Working hours saved.'); }
    catch (e) { setErr(e.message); }
  }
  async function addBlock(e) {
    e.preventDefault(); setErr(null); setNote(null);
    try {
      const r = await api('/staff/closures.php', { method:'POST', body:form });
      setNote(r.affected > 0 ? `Closure added. Warning: ${r.affected} existing Pending/Approved appointment(s) fall in this period. Please handle them on the Appointments page.` : 'Closure added.');
      setForm(blank); loadAll();
    } catch (x) { setErr(x.message); }
  }
  async function removeBlock(id) {
    if (!confirm('Remove this closure? Those slots become bookable again.')) return;
    try { await api('/staff/closures.php', { method:'POST', body:{ action:'delete', id } }); loadAll(); } catch (x) { setErr(x.message); }
  }

  if (user === undefined) return <main><p>Loading…</p></main>;
  if (!user) return <main><div className="card"><p>Please <Link href="/admin">log in</Link> first.</p></div></main>;

  return (
    <main className="wide">
      <div className="row" style={{justifyContent:'space-between',alignItems:'center'}}>
        <h1>Schedule &amp; closures</h1>
        <Link href="/admin"><button className="alt">← Appointments</button></Link>
      </div>
      {err && <p className="err">{err}</p>}
      {note && <p className="ok">{note}</p>}

      <div className="card" style={{overflowX:'auto'}}>
        <h3>Weekly working hours</h3>
        {!isAdmin && <p className="muted">Only the admin can change working hours.</p>}
        <table>
          <thead><tr><th>Open</th><th>Day</th><th>From</th><th>To</th><th>Slot length</th></tr></thead>
          <tbody>{rules.map((r, i) => (
            <tr key={r.weekday}>
              <td><input type="checkbox" style={{width:'auto'}} disabled={!isAdmin} checked={!!r.is_active} onChange={(e) => editRule(i, 'is_active', e.target.checked ? 1 : 0)} /></td>
              <td>{DAYS[r.weekday]}</td>
              <td><input type="time" disabled={!isAdmin} value={r.start_time} onChange={(e) => editRule(i, 'start_time', e.target.value)} /></td>
              <td><input type="time" disabled={!isAdmin} value={r.end_time} onChange={(e) => editRule(i, 'end_time', e.target.value)} /></td>
              <td><select disabled={!isAdmin} value={r.slot_duration_minutes} onChange={(e) => editRule(i, 'slot_duration_minutes', +e.target.value)}>
                {[30, 45, 60, 90, 120].map((m) => <option key={m} value={m}>{m} min</option>)}</select></td>
            </tr>))}
          </tbody>
        </table>
        {isAdmin && <><br /><button onClick={saveHours}>Save working hours</button></>}
      </div>

      <form className="card" onSubmit={addBlock}>
        <h3>Add a closure (holiday, leave, emergency)</h3>
        <div className="row">
          <div style={{flex:1,minWidth:150}}><label>From date *</label><input type="date" required value={form.start_date} onChange={(e) => setForm({ ...form, start_date:e.target.value })} /></div>
          <div style={{flex:1,minWidth:150}}><label>To date <span className="muted">(blank = same day)</span></label><input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date:e.target.value })} /></div>
        </div>
        <label style={{display:'flex',gap:8,fontWeight:400}}><input type="checkbox" style={{width:'auto'}} checked={form.all_day} onChange={(e) => setForm({ ...form, all_day:e.target.checked })} /> Closed all day</label>
        {!form.all_day && <div className="row">
          <div style={{flex:1}}><label>From time</label><input type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time:e.target.value })} /></div>
          <div style={{flex:1}}><label>To time</label><input type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time:e.target.value })} /></div>
        </div>}
        <label>Reason (internal)</label><input maxLength={255} value={form.reason} onChange={(e) => setForm({ ...form, reason:e.target.value })} placeholder="e.g. Christmas Day" />
        <br /><button>Add closure</button>
      </form>

      <div className="card" style={{overflowX:'auto'}}>
        <h3>Upcoming closures</h3>
        <table>
          <thead><tr><th>From</th><th>To</th><th>Reason</th><th></th></tr></thead>
          <tbody>
            {blocks.map((b) => (
              <tr key={b.id}><td>{b.start_datetime.slice(0, 16)}</td><td>{b.end_datetime.slice(0, 16)}</td><td>{b.reason || '—'}</td>
                <td><button className="alt" onClick={() => removeBlock(b.id)}>Remove</button></td></tr>))}
            {blocks.length === 0 && <tr><td colSpan={4} className="muted">No upcoming closures.</td></tr>}
          </tbody>
        </table>
      </div>
    </main>
  );
}