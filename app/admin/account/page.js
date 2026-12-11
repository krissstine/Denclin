'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function Account() {
  const [user, setUser] = useState(undefined);
  const [users, setUsers] = useState([]);
  const [pw, setPw] = useState({ current_password:'', new_password:'', confirm:'' });
  const [nu, setNu] = useState({ full_name:'', username:'', email:'', role:'receptionist', password:'' });
  const [note, setNote] = useState(null);
  const [err, setErr] = useState(null);

  const loadUsers = () => api('/staff/users.php').then(setUsers).catch((e) => setErr(e.message));
  useEffect(() => {
    api('/staff/auth.php').then((u) => { setUser(u); if (u.role === 'admin') loadUsers(); }).catch(() => setUser(null));
  }, []);

  const run = async (fn, ok) => { setErr(null); setNote(null); try { await fn(); setNote(ok); } catch (e) { setErr(e.message); } };

  const changePw = (e) => { e.preventDefault();
    if (pw.new_password !== pw.confirm) return setErr('New passwords do not match.');
    run(async () => { await api('/staff/password.php', { method:'POST', body:pw }); setPw({ current_password:'', new_password:'', confirm:'' }); }, 'Password changed.'); };
  const addUser = (e) => { e.preventDefault();
    run(async () => { await api('/staff/users.php', { method:'POST', body:{ action:'create', ...nu } }); setNu({ full_name:'', username:'', email:'', role:'receptionist', password:'' }); await loadUsers(); }, 'Account created.'); };
  const toggle = (id) => run(async () => { await api('/staff/users.php', { method:'POST', body:{ action:'toggle', id } }); await loadUsers(); }, 'Account updated.');
  const reset = (u) => { const p = prompt(`New password for ${u.username} (8+ chars, letters and numbers):`); if (p) run(() => api('/staff/users.php', { method:'POST', body:{ action:'reset', id:u.id, password:p } }), 'Password reset.'); };

  if (user === undefined) return <main><p>Loading…</p></main>;
  if (!user) return <main><div className="card"><p>Please <Link href="/admin">log in</Link> first.</p></div></main>;

  return (
    <main className="wide">
      <div className="row" style={{justifyContent:'space-between',alignItems:'center'}}>
        <h1>My account</h1><Link href="/admin"><button className="alt">← Appointments</button></Link>
      </div>
      {err && <p className="err">{err}</p>}{note && <p className="ok">{note}</p>}

      <form className="card" onSubmit={changePw} style={{maxWidth:520}}>
        <h3>Change my password</h3>
        <label>Current password</label><input type="password" required value={pw.current_password} onChange={(e) => setPw({ ...pw, current_password:e.target.value })} />
        <label>New password</label><input type="password" required value={pw.new_password} onChange={(e) => setPw({ ...pw, new_password:e.target.value })} />
        <label>Confirm new password</label><input type="password" required value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm:e.target.value })} />
        <br /><button>Change password</button>
      </form>

      {user.role === 'admin' && (<>
        <form className="card" onSubmit={addUser}>
          <h3>Add staff account</h3>
          <div className="row">
            <div style={{flex:1,minWidth:180}}><label>Full name</label><input required value={nu.full_name} onChange={(e) => setNu({ ...nu, full_name:e.target.value })} /></div>
            <div style={{flex:1,minWidth:180}}><label>Username</label><input required value={nu.username} onChange={(e) => setNu({ ...nu, username:e.target.value })} /></div>
            <div style={{flex:1,minWidth:180}}><label>Email (optional)</label><input type="email" value={nu.email} onChange={(e) => setNu({ ...nu, email:e.target.value })} /></div>
          </div>
          <div className="row">
            <div style={{flex:1,minWidth:180}}><label>Role</label><select value={nu.role} onChange={(e) => setNu({ ...nu, role:e.target.value })}><option value="receptionist">Receptionist</option><option value="admin">Admin</option></select></div>
            <div style={{flex:1,minWidth:180}}><label>Temporary password</label><input type="password" required value={nu.password} onChange={(e) => setNu({ ...nu, password:e.target.value })} /></div>
          </div>
          <br /><button>Create account</button>
        </form>

        <div className="card" style={{overflowX:'auto'}}>
          <h3>Staff accounts</h3>
          <table>
            <thead><tr><th>Name</th><th>Username</th><th>Role</th><th>Last login</th><th>Status</th><th></th></tr></thead>
            <tbody>{users.map((u) => (
              <tr key={u.id}><td>{u.full_name}</td><td>{u.username}</td><td>{u.role}</td><td>{u.last_login_at || '—'}</td>
                <td><span className={'badge ' + (u.is_active == 1 ? 'Approved' : 'Rejected')}>{u.is_active == 1 ? 'Active' : 'Disabled'}</span></td>
                <td><div className="row"><button className="alt" onClick={() => reset(u)}>Reset password</button>
                  {u.id !== user.id && <button className="alt" onClick={() => toggle(u.id)}>{u.is_active == 1 ? 'Disable' : 'Enable'}</button>}</div></td></tr>))}
            </tbody>
          </table>
        </div>
      </>)}
    </main>
  );
}