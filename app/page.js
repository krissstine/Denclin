import Link from "next/link";
import { Fraunces, Figtree } from "next/font/google";
import "./home.css";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display", weight: ["500", "600"] });
const body = Figtree({ subsets: ["latin"], variable: "--font-body" });

const services = [
  { name: "Dental Checkup", text: "A full look at your teeth and gums, with advice on what to do next.", icon: "M12 3c-3 0-5 1-6 3s-1 5 0 8 1 7 3 7 2-4 3-4 1 4 3 4 2-4 3-7 1-6 0-8-3-3-6-3z" },
  { name: "Tooth Extraction", text: "Safe removal of damaged or problem teeth. Extraction limits apply per visit.", icon: "M12 2v9m0 0l-4-4m4 4l4-4M6 15c0 4 2 7 3 7s2-3 3-3 2 3 3 3 3-3 3-7" },
  { name: "Dental Cleaning", text: "Removes plaque and tartar so your teeth stay fresh and your gums healthy.", icon: "M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4L12 3zM19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z" },
  { name: "Tooth Filling", text: "Repairs cavities and restores the shape and strength of the tooth.", icon: "M12 3c-3 0-5 1-6 3s-1 5 0 8 1 7 3 7 2-4 3-4 1 4 3 4 2-4 3-7 1-6 0-8-3-3-6-3zM9.5 9.5h5" },
  { name: "Dentures", text: "Replacement teeth that help you chew and smile comfortably again.", icon: "M4 10c0-3 3-5 8-5s8 2 8 5c0 3-2 6-4 6-1.5 0-2-1-4-1s-2.500 1-4 1c-2 0-4-3-4-6z" },
];

const slots = ["10:00 – 11:00 AM", "11:00 AM – 12:00 PM", "12:00 – 1:00 PM", "1:00 – 2:00 PM"];

const steps = [
  { title: "Send your request", text: "Pick a service and a date. You will only see time slots that are still open." },
  { title: "Wait for approval", text: "The receptionist reviews every request. Your visit is confirmed only after approval." },
  { title: "Track your booking", text: "Use your reference number and contact number to check the status anytime." },
];

export default function Home() {
  return (
    <div className={`${display.variable} ${body.variable} dc-home`}>
      <div className="dc-bg" aria-hidden="true">
        <span className="dc-orb dc-orb-a" />
        <span className="dc-orb dc-orb-b" />
        <span className="dc-orb dc-orb-c" />
      </div>


      <main>
        <section className="dc-hero">
          <div className="dc-hero-copy">
            <h1>Healthy teeth, booked in a few taps.</h1>
            <p className="dc-lead">
              Request a dental appointment online at Brent Hospital &amp; College. No account needed. Our receptionist will confirm your schedule.
            </p>
            <div className="dc-cta">
              <Link href="/book" className="dc-btn">Book an Appointment</Link>
              <Link href="/track" className="dc-btn dc-btn-ghost glass">Track my booking</Link>
            </div>
            <p className="dc-dentist">Dr. JB Galvez, General Dentistry</p>
          </div>

          <aside className="dc-hours glass" aria-label="Clinic hours">
            <h2>Clinic hours</h2>
            <p className="dc-days">Monday to Saturday</p>
            <ul className="dc-slots">
              {slots.map((s) => (
                <li key={s}>
                  <span className="dc-dot" />
                  {s}
                </li>
              ))}
            </ul>
            <p className="dc-note">Each visit lasts one hour. Student check-ups: Monday to Friday, 9:00 AM – 12:00 PM.</p>
          </aside>
        </section>

        <section id="services" className="dc-section">
          <h2 className="dc-h2">What we can help with</h2>
          <div className="dc-grid">
            {services.map((s) => (
              <article key={s.name} className="dc-card glass">
                <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={s.icon} />
                </svg>
                <h3>{s.name}</h3>
                <p>{s.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="dc-section">
          <h2 className="dc-h2">How booking works</h2>
          <ol className="dc-steps">
            {steps.map((s, i) => (
              <li key={s.title} className="dc-step glass">
                <span className="dc-num">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="dc-section">
          <div className="dc-final glass">
            <h2>Ready for your visit?</h2>
            <p>Choose a service and pick an open slot. It takes about a minute.</p>
            <Link href="/book" className="dc-btn">Book an Appointment</Link>
          </div>
        </section>
      </main>

      <footer className="dc-footer">
  <p>Brent Hospital &amp; College Incorporated · Dental Clinic</p>
  <p style={{ fontSize: 14, marginTop: 8 }}>
    <Link href="/admin" style={{ color: "inherit", opacity: 0.75 }}>Staff login</Link>
  </p>
</footer>
    </div>
  );
}