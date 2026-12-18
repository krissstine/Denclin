export const metadata = { title: "Appointment Terms and Data Privacy Notice" };

const box = { maxWidth: 800, margin: "40px auto", padding: 32, background: "#fff", borderRadius: 16, lineHeight: 1.6, color: "#1c2b36", fontFamily: "system-ui, sans-serif", boxShadow: "0 4px 20px rgba(0,0,0,.08)" };

export default function TermsPage() {
  return (
    <main style={box}>
      <h1>Appointment Terms and Conditions</h1>
      <ol>
        <li>Submitting the form is a request. The appointment is confirmed only after the clinic approves it.</li>
        <li>Please arrive 10 minutes before your confirmed time.</li>
        <li>To cancel or reschedule, contact the clinic at least 24 hours before your appointment.</li>
        <li>The clinic may reschedule because of dentist availability or emergencies.</li>
        <li>Information you provide must be true and accurate.</li>
      </ol>
      <h1>Data Privacy Notice</h1>
      <p>In line with the Data Privacy Act of 2012 (RA 10173), the clinic collects your name, contact number, email (optional), service, preferred schedule and notes only to process and manage your appointment and to contact you about it.</p>
      <ul>
        <li>Your data is stored securely and accessed only by authorized clinic staff.</li>
        <li>It is not sold or shared with third parties, except where required by law.</li>
        <li>You may request access, correction or deletion of your data by contacting the clinic.</li>
      </ul>
      <p><a href="/book" style={{ color: "#0b6fb8", textDecoration: "underline" }}>&larr; Back to booking</a></p>
    </main>
  );
}
