'use client';
import { useState } from 'react';
import { api } from '@/lib/api';

export default function Inquiry() {
  const [ref, setRef] = useState(''); const [contact, setContact] = useState('');
  const [data, setData] = useState(null); const [reply, setReply] = useState(''); const [err, setErr] = useState(null);

  const open = async (e) => { e.preventDefault(); setErr(null);
    try { setData(await api(`/public/inquiry.php?ref=${encodeURIComponent(ref)}&contact=${encodeURIComponent(contact)}`)); } catch (x) { setErr(x.message); setData(null); } };
  const send = async (e) => { e.preventDefault(); setErr(null);
    try { setData(await api('/public/inquiry.php', { method:'POST', body:{ ref, contact, message:reply } })); setReply(''); } catch (x) { setErr(x.message); } };

  return (
    <main>
      <h1>Check your inquiry</h1>
      {!data ? (
        <form className="card" onSubmit={open}>
          <label>Inquiry number</label><input required value={ref} onChange={(e) => setRef(e.target.value)} placeholder="INQ-XXXXXX" />
          <label>Contact number you used</label><input required value={contact} onChange={(e) => setContact(e.target.value)} />
          {err && <p className="err">{err}</p>}<br /><button>View conversation</button>
        </form>
      ) : (
        <div className="card">
          <span className={'badge ' + (data.inquiry.status === 'Answered' ? 'Approved' : 'Pending')}>{data.inquiry.status}</span>
          <h3>{data.inquiry.subject || 'Your inquiry'} <span className="muted">({data.inquiry.inquiry_reference})</span></h3>
          {data.messages.map((m, i) => (
            <div key={i} style={{margin:'12px 0',padding:12,borderRadius:8,background:'var(--bg)',borderLeft:'4px solid ' + (m.sender_type === 'staff' ? 'var(--brand)' : 'var(--line)')}}>
              <b>{m.sender_type === 'staff' ? 'Clinic' : 'You'}</b> <span className="muted">· {m.created_at}</span>
              <div style={{whiteSpace:'pre-wrap',marginTop:6}}>{m.message_body}</div>
            </div>))}
          {data.inquiry.status !== 'Closed' ? (
            <form onSubmit={send}><label>Add a follow-up</label><textarea required rows={3} maxLength={3000} value={reply} onChange={(e) => setReply(e.target.value)} />
              {err && <p className="err">{err}</p>}<br /><button>Send</button></form>
          ) : <p className="muted">This inquiry is closed. Please send a new message from the Contact page.</p>}
        </div>
      )}
    </main>
  );
}