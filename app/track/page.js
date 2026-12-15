'use client';
import { useState } from 'react';
import { Fraunces, Figtree } from 'next/font/google';
import { api, fmtTime } from '@/lib/api';
import './track.css';

const display = Fraunces({ subsets: ['latin'], variable: '--font-display', weight: ['500', '600'] });
const body = Figtree({ subsets: ['latin'], variable: '--font-body' });

const STATUS_INFO = {
  Pending: 'We received your request. It is not confirmed until the receptionist approves it.',
  Approved: 'The receptionist approved your appointment. Please arrive on time.',
  'Alternative Schedule Suggested': 'The clinic suggested a different date or time. Please inform the receptionist if you accept it.',
  Rejected: 'Your request could not be accepted.',
  Cancelled: 'This appointment was cancelled.',
  Completed: 'This appointment has taken place.',
};
const PROGRESS = ['Pending', 'Approved', 'Completed'];
const NOT_FOUND = 'No matching appointment was found. Check your reference number and contact number, then try again.';

function fmtDate(d) {
  if (!d) return '';
  const date = new Date(d + 'T00:00:00');
  return isNaN(date) ? d : date.toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

export default function Track() {
  const [ref, setRef] = useState('');
  const [contact, setContact] = useState('');
  const [res, setRes] = useState(null);
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);

  async function go(e) {
    e.preventDefault();
    if (loading) return;
    setErr(null); setRes(null); setLoading(true);
    try {
      const data = await api('/public/track.php', {
        method: 'POST',
        body: { ref: ref.trim().toUpperCase(), contact: contact.trim() },
      });
      setRes(data);
    } catch (x) {
      if (x?.status === 429 || /too many/i.test(x?.message || '')) setErr('Too many attempts. Please wait a few minutes and try again.');
      else if (x instanceof TypeError) setErr('Could not reach the server. Check your internet connection and try again.');
      else setErr(NOT_FOUND);
    } finally {
      setLoading(false);
    }
  }

  const stepIndex = res ? PROGRESS.indexOf(res.status) : -1;

  return (
    <div className={`${display.variable} ${body.variable} dc-track`}>
      <span className="dc-orb dc-orb-a" aria-hidden="true" />
      <span className="dc-orb dc-orb-b" aria-hidden="true" />

      <main className="dc-wrap">
        <section className="dc-intro">
          <h1>Track your appointment</h1>
          <p className="dc-lead">Enter the reference number you received after booking and the contact number you used.</p>
          <ul className="dc-legend">
            <li><span className="dc-badge Pending">Pending</span><span><b>Waiting for review.</b> Not confirmed yet.</span></li>
            <li><span className="dc-badge Approved">Approved</span><span><b>Confirmed</b> by the receptionist.</span></li>
            <li><span className="dc-badge Rejected">Rejected</span><span>The request was not accepted.</span></li>
          </ul>
        </section>

        <form className="dc-form glass" onSubmit={go}>
          <div className="dc-field">
            <label htmlFor="ref">Reference number</label>
            <input id="ref" required value={ref} autoComplete="off" spellCheck={false}
              onChange={(e) => setRef(e.target.value.toUpperCase())} placeholder="APT-XXXXXX" />
          </div>
          <div className="dc-field">
            <label htmlFor="contact">Contact number used when booking</label>
            <input id="contact" required type="tel" inputMode="tel" autoComplete="off"
              value={contact} onChange={(e) => setContact(e.target.value)} placeholder="09XXXXXXXXX" />
            <small>Use the same number you typed in the booking form.</small>
          </div>
          <button className="dc-btn" disabled={loading}>{loading ? 'Checking…' : 'Check status'}</button>
          {err && <p className="dc-err" role="alert">{err}</p>}
        </form>

        {res && (
          <section className="dc-result glass" aria-live="polite">
            <div className="dc-result-head">
              <span className={'dc-badge ' + String(res.status).replace(/\s+/g, '')}>{res.status}</span>
              <span className="dc-ref">Reference: {res.reference_no || ref}</span>
            </div>

            <h2>{res.service}</h2>
            <p className="dc-when">{fmtDate(res.appointment_date)}, {fmtTime(res.start_time)} – {fmtTime(res.end_time)}</p>
            <p className="dc-status-text">{STATUS_INFO[res.status] || ''}</p>

            {stepIndex >= 0 && (
              <ol className="dc-steps" aria-label="Appointment progress">
                {PROGRESS.map((s, i) => (
                  <li key={s} className={i <= stepIndex ? 'done' : ''}>{s}</li>
                ))}
              </ol>
            )}

            {res.patient_message && (
              <div className="dc-msg">
                <b>{res.status === 'Cancelled' ? 'Reason for cancellation' : 'Message from the clinic'}</b>
                {res.patient_message}
              </div>
            )}
            {res.suggested_date && (
              <div className="dc-msg">
                <b>Suggested new schedule</b>
                {fmtDate(res.suggested_date)}{res.suggested_start_time && ` at ${fmtTime(res.suggested_start_time)}`}
                <br /><small>To accept or change it, please inform the receptionist.</small>
              </div>
            )}
            {(res.status === 'Pending' || res.status === 'Approved') && (
              <p className="dc-help">Need to cancel or reschedule? Please inform the receptionist (see Contact Us).</p>
            )}
          </section>
        )}
      </main>
    </div>
  );
}