'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function Inbox() {
  const [user, setUser] = useState(undefined);
  const [list, setList] = useState([]);
  const [filter, setFilter] = useState('');
  const [sel, setSel] = useState(null);
  const [reply, setReply] = useState('');
  const [err, setErr] = useState(null);

  const loadList = useCallback(() => api('/staff/inbox.php' + (filter ? '?status=' + filter : '')).then(setList).catch((e) => setErr(e.message)), [filter]);
  const openOne = (id) => api('/staff/inbox.php?id=' + id).then((d) => { setSel(d); loadList(); }).catch((e) => setErr(e.message));

  useEffect(() => { api('/staff/auth.php').then(setUser).catch(() => setUser(null)); }, []);
  useEffect(() => { if (user) loadList(); }, [user, loadList]);

  const post = async (body) => { setErr(null); try { await api('/staff/inbox.php', { method:'POST', body:{ id:sel.inquiry.id, ...body } }); setReply(''); openOne(sel.inquiry.id); } catch (x) { setErr(x.message); } };

  if (user === undefined) return <main><p>Loading…</p></main>;
  if (!user) return <main><div className="card"><p>Please <Link href="/admin">log in</Link> first.</p></div></main>;

  return (
    <main className="wide">
      <div className="row" style={{justifyContent:'space-between',alignItems:'center'}}>
        <h1>Inquiries</h1><Link href="/admin"><button className="alt">← Appointments</button></Link>
      </div>
      {err && <p className="err">{err}</p>}
      <div className="row" style={{alignItems:'flex-start',flexWrap:'wrap'}}>
        <div className="card" style={{flex:'1 1 320px',maxWidth:420}}>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            {['', 'Open', 'Answered', 'Closed'].map((s) => <option key={s} value={s}>{s || 'All'}</option>)}</select>
          {list.map((i) => (
            <div key={i.id} onClick={() => openOne(i.id)} style={{cursor:'pointer',padding:'10px 4px',borderBottom:'1px solid var(--line)'}}>
              <b>{i.name}</b> {i.unread > 0 && <span className="badge Pending">{i.unread} new</span>}
              <div className="muted">{i.subject || '(no subject)'} · {i.inquiry_reference} · {i.status}</div>
            </div>))}
          {list.length === 0 && <p className="muted">No inquiries.</p>}
        </div>
        <div className="card" style={{flex:'2 1 420px'}}>
          {!sel ? <p className="muted">Select an inquiry to read it.</p> : (<>
            <h3>{sel.inquiry.subject || 'Inquiry'} <span className="muted">({sel.inquiry.inquiry_reference})</span></h3>
            <p className="muted">{sel.inquiry.name} · {sel.inquiry.contact_number}{sel.inquiry.email ? ' · ' + sel.inquiry.email : ''} · {sel.inquiry.status}</p>
            {sel.messages.map((m, i) => (
              <div key={i} style={{margin:'10px 0',padding:12,borderRadius:8,background:'var(--bg)',borderLeft:'4px solid ' + (m.sender_type === 'staff' ? 'var(--brand)' : 'var(--line)')}}>
                <b>{m.sender_type === 'staff' ? (m.staff_name || 'Clinic') : sel.inquiry.name}</b> <span className="muted">· {m.created_at}</span>
                <div style={{whiteSpace:'pre-wrap',marginTop:6}}>{m.message_body}</div>
              </div>))}
            <label>Reply</label><textarea rows={3} maxLength={3000} value={reply} onChange={(e) => setReply(e.target.value)} />
            <br /><div className="row">
              <button disabled={!reply.trim()} onClick={() => post({ action:'reply', message:reply })}>Send reply</button>
              {sel.inquiry.status === 'Closed' ? <button className="alt" onClick={() => post({ action:'reopen' })}>Reopen</button>
                : <button className="alt" onClick={() => post({ action:'close' })}>Close</button>}
            </div>
          </>)}
        </div>
      </div>
    </main>
  );
}