import { RecordArt } from "./RecordArt";
import { competition as c } from "./data";

export function Home({ announcement }: { announcement: string }) {
  return (
    <>
      <section className="hero" aria-labelledby="echo-title">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span className="gold-rule" />
            <span className="eyebrow">An inter-school music experience</span>
          </div>
          <h1 id="echo-title">
            {c.shortName}
            <span>Music Competition</span>
          </h1>
          <p className="hero-slogan">{c.slogan}.</p>
          <p className="hero-description">
            Choose your own piece and share the stage with student musicians
            from {c.participatingSchools.join(", ")}.
          </p>
          <div className="actions">
            <a className="button" href="#competition">
              Explore the competition <span aria-hidden="true">↗</span>
            </a>
            <a className="text-link" href="#registration">
              How to enter <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="hero-note">
            <span className="status-dot" /> Entries not yet open{" "}
            <span className="hero-note-divider">/</span>{" "}
            {c.date ?? "Dates to be confirmed"}
          </div>
        </div>
        <RecordArt />
      </section>
      <section className="school-strip" aria-labelledby="schools-title">
        <div>
          <span className="eyebrow" id="schools-title">
            Sharing the stage
          </span>
          <span className="strip-note">Confirmed participating schools</span>
        </div>
        <div className="school-names">
          {c.participatingSchools.map((school) => (
            <span key={school}>{school}</span>
          ))}
        </div>
      </section>
      <section className="home-story">
        <div>
          <span className="eyebrow">More than a performance</span>
          <h2>
            Let your music
            <br />
            leave an <em>echo.</em>
          </h2>
        </div>
        <div className="story-copy">
          <p>
            Different schools. Individual voices. A shared love of music. Écho
            brings student musicians together to express themselves on one
            stage.
          </p>
          <p>
            Choose your own piece and make it yours. Solo and group instrumental
            or vocal performances are under consideration.
          </p>
          <a className="text-link" href="#competition">
            Explore the format & rules <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>
      <section className="event-strip" aria-label="Competition at a glance">
        <div>
          <span className="eyebrow">01 / When</span>
          <strong>{c.timing}</strong>
          <small>
            {c.timingStatus} · {c.date ?? "exact date to be confirmed"}
          </small>
        </div>
        <div>
          <span className="eyebrow">02 / Where</span>
          <strong>{c.venue ?? "To be confirmed"}</strong>
          <small>{c.venue ? "Event venue" : "Venue details will follow"}</small>
        </div>
        <div>
          <span className="eyebrow">03 / Your repertoire</span>
          <strong>Free choice. Your expression.</strong>
          <small>{c.repertoire}</small>
        </div>
      </section>
      <section className="home-lower">
        <div className="entry-invitation">
          <span className="eyebrow">Your next step</span>
          <h2>
            The stage starts
            <br />
            with <em>you.</em>
          </h2>
          <p>
            Get to know the grade pools, confirmed cash awards and proposed
            performance conditions. Try the entry preview while the final
            details take shape.
          </p>
          <a className="button secondary" href="#registration">
            Explore the entry preview <span aria-hidden="true">↗</span>
          </a>
          <span className="quiet-note">
            Demo only. Entries are not being collected.
          </span>
        </div>
        <aside className="announcement">
          <div className="section-line">
            <span className="eyebrow">From the committee</span>
            <span className="announcement-star" aria-hidden="true">
              ✦
            </span>
          </div>
          <span className="tag">Latest update</span>
          <h3>
            A new name.
            <br />A shared stage.
          </h3>
          <p className="preserve">{announcement}</p>
          <a className="text-link" href="#competition">
            Read the competition details <span aria-hidden="true">↗</span>
          </a>
        </aside>
      </section>
      <section className="questions">
        <span className="eyebrow">Student FAQ</span>
        <h2>Before you enter</h2>
        <details>
          <summary>Can I submit an entry now?</summary>
          <p>
            No. Only you can see your preview. Organisers receive nothing. The
            opening date is to be confirmed.
          </p>
        </details>
        <details>
          <summary>Can I choose my own music?</summary>
          <p>
            {c.repertoire} The proposed maximum length is {c.proposedMinutes}{" "}
            minutes.
          </p>
        </details>
        <details>
          <summary>Can friends in different grades perform together?</summary>
          <p>
            Group performances are proposed. Eligibility for mixed-grade groups
            is to be confirmed.
          </p>
        </details>
      </section>
    </>
  );
}
