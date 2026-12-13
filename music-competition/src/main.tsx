/// <reference types="vite/client" />
import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { competition as c, resultPlaces, type ProgrammeItem } from "./data";
import { demoRepository } from "./demoRepository";
import "./styles.css";
import { Home } from "./Home";
import { AwardSchedule, CompetitionDetails } from "./CompetitionDetails";

const publicPages = [
  "Home",
  "Competition",
  "Registration",
  "Programme",
  "Results",
] as const;
type Page = (typeof publicPages)[number] | "Organiser Preview";
// Vite removes the development-only workspace from the production build.
const pages: readonly Page[] = import.meta.env.DEV
  ? [...publicPages, "Organiser Preview"]
  : publicPages;
const slug = (page: Page) => page.toLowerCase().replaceAll(" ", "-");
function readPage(): Page {
  return pages.find((page) => `#${slug(page)}` === location.hash) ?? "Home";
}
function Link({
  page,
  children,
  secondary = false,
}: {
  page: Page;
  children: React.ReactNode;
  secondary?: boolean;
}) {
  return (
    <a
      className={`button ${secondary ? "secondary" : ""}`}
      href={`#${slug(page)}`}
    >
      {children}
      <span aria-hidden="true">↗</span>
    </a>
  );
}
function Tag({ children }: { children: React.ReactNode }) {
  return <span className="tag">{children}</span>;
}
function Heading({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}
function ProgrammeTable({
  items,
  editable,
  onMove,
}: {
  items: ProgrammeItem[];
  editable?: boolean;
  onMove?: (index: number, direction: number) => void;
}) {
  return (
    <div
      className="table-scroll"
      tabIndex={0}
      role="region"
      aria-label="Scrollable sample table"
    >
      <table>
        <caption className="sr-only">
          Sample programme — fictional performances, no confirmed times
        </caption>
        <thead>
          <tr>
            <th scope="col">Order</th>
            <th scope="col">Performer</th>
            <th scope="col">Piece</th>
            <th scope="col">Performance</th>
            {editable && <th scope="col">Reorder</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={item.id}>
              <td className="order">{String(index + 1).padStart(2, "0")}</td>
              <th scope="row">{item.performer}</th>
              <td>
                {item.piece}
                <small>{item.artist}</small>
              </td>
              <td>{item.type}</td>
              {editable && (
                <td>
                  <div className="reorder">
                    <button
                      disabled={index === 0}
                      aria-label={`Move ${item.performer} up`}
                      onClick={() => onMove?.(index, -1)}
                    >
                      ↑
                    </button>
                    <button
                      disabled={index === items.length - 1}
                      aria-label={`Move ${item.performer} down`}
                      onClick={() => onMove?.(index, 1)}
                    >
                      ↓
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function RunningOrder({ items }: { items: ProgrammeItem[] }) {
  const [query, setQuery] = useState("");
  const matches = items.filter((item) =>
    [item.performer, item.piece, item.artist, item.type]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <section className="running">
      <label htmlFor="search">
        Search by performer, piece or performance type
      </label>
      <input
        type="search"
        id="search"
        value={query}
        placeholder="Try piano or vocal"
        onChange={(e) => setQuery(e.target.value)}
      />
      <p role="status">
        {matches.length
          ? matches.length + " of " + items.length + " sample acts"
          : "No matches. Try another name or piece."}
      </p>
      <ol>
        {matches.map((item) => (
          <li key={item.id}>
            <span className="order">
              {String(items.indexOf(item) + 1).padStart(2, "0")}
            </span>
            <div>
              <h3>{item.piece}</h3>
              {item.artist}
            </div>
            <strong>{item.performer}</strong>
            <span>{item.type}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
const initialForm = {
  name: "",
  year: "",
  school: "",
  contactName: "",
  contactEmail: "",
  email: "",
  mode: "Solo",
  category: "Instrumental",
  instrument: "",
  piece: "",
  artist: "",
  duration: "",
  equipment: "",
  group: "",
  members: "",
};
type Entry = typeof initialForm;
function Registration() {
  const [entry, setEntry] = useState<Entry>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof Entry, string>>>(
    {},
  );
  const [preview, setPreview] = useState(false);
  const previewRef = useRef<HTMLElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (preview) previewRef.current?.focus();
  }, [preview]);
  const required: (keyof Entry)[] = [
    "name",
    "year",
    "school",
    "contactName",
    "contactEmail",
    "email",
    "instrument",
    "piece",
    "artist",
    "duration",
  ];
  if (entry.mode === "Group") required.push("group", "members");
  const filled = required.filter((key) => entry[key].trim()).length;
  function example() {
    setErrors({});
    setEntry({
      ...initialForm,
      name: "Sample Student",
      year: "Grade 8",
      school: c.participatingSchools[0],
      contactName: "Sample Music Teacher",
      contactEmail: "teacher@example.edu",
      email: "student@example.edu",
      instrument: "Piano",
      piece: "Morning Sketch",
      artist: "Sample Composer",
      duration: "3:20",
      equipment: "Piano bench",
    });
  }
  function change(key: keyof Entry, value: string) {
    if (key === "mode" && value === "Solo")
      setErrors(({ group, members, ...rest }) => rest);
    setEntry((old) => ({ ...old, [key]: value }));
    setErrors((old) => ({ ...old, [key]: undefined }));
  }
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: Partial<Record<keyof Entry, string>> = {};
    required.forEach((key) => {
      if (!entry[key].trim()) next[key] = "Please complete this field.";
    });
    if (entry.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entry.email.trim()))
      next.email =
        "Enter a valid school email address, for example name@school.edu.";
    if (
      entry.contactEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(entry.contactEmail.trim())
    )
      next.contactEmail = "Enter a valid school contact email address.";
    if (
      entry.duration &&
      (!/^\d{1,2}:[0-5]\d$/.test(entry.duration.trim()) ||
        entry.duration.trim() === "0:00" ||
        entry.duration.trim() === "00:00")
    )
      next.duration =
        "Use minutes:seconds, for example 3:30, and enter a duration above zero.";
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() => errorRef.current?.focus());
      return;
    }
    setPreview(true);
  }
  function field(
    key: keyof Entry,
    label: string,
    options: {
      optional?: boolean;
      placeholder?: string;
      type?: string;
      multiline?: boolean;
    } = {},
  ) {
    const props = {
      id: key,
      name: key,
      value: entry[key],
      onChange: (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => change(key, event.target.value),
      "aria-invalid": !!errors[key],
      "aria-describedby": errors[key] ? `${key}-error` : undefined,
      required: !options.optional,
      placeholder: options.placeholder,
      maxLength: key === "members" || key === "equipment" ? 1200 : 200,
    };
    return (
      <div className={`field ${options.multiline ? "full" : ""}`}>
        <label htmlFor={key}>
          {label}{" "}
          {options.optional ? (
            <span>(optional)</span>
          ) : (
            <span aria-hidden="true">*</span>
          )}
        </label>
        {options.multiline ? (
          <textarea {...props} rows={3} />
        ) : (
          <input {...props} type={options.type ?? "text"} />
        )}
        {errors[key] && (
          <span className="error" id={`${key}-error`}>
            {errors[key]}
          </span>
        )}
      </div>
    );
  }
  return (
    <>
      <Heading eyebrow="Take the first step" title="How to enter">
        Entries are not open yet. Choose a piece, check its length and try a
        practice entry below.
      </Heading>
      <div className="notice">
        <strong>Demo form — entries are not being collected.</strong>
        <span>
          Only you can see this preview. Use fictional details. Nothing is sent
          or saved; this page resets when you leave it or refresh.
        </span>
      </div>
      <div className="registration-context">
        <span className="eyebrow">Draft grade pools</span>
        <div className="pool-list">
          {c.pools.map((pool) => (
            <span key={pool.name}>{pool.name}</span>
          ))}
        </div>
        <p>
          Equivalent grades across schools and mixed-grade group eligibility are
          to be confirmed. No pool is assigned by this demo.
        </p>
        <p>
          <strong>Confirmed participating schools:</strong>{" "}
          {c.participatingSchools.join(", ")}.<br />
          {c.repertoire}
        </p>
        <p>
          Submission deadline: {c.submissionDeadline ?? "To be confirmed"} ·
          Change deadline: {c.changeDeadline ?? "To be confirmed"}. Both must be
          set before entries open.
        </p>
      </div>
      {preview ? (
        <section className="entry-preview panel" ref={previewRef} tabIndex={-1}>
          <Tag>Preview only</Tag>
          <h2>Your entry, at a glance.</h2>
          <p>This is a preview. It has not been submitted or registered.</p>
          <dl className="preview-grid">
            {Object.entries(entry)
              .filter(
                ([key]) =>
                  entry.mode === "Group" || !["group", "members"].includes(key),
              )
              .map(([key, value]) => (
                <div key={key}>
                  <dt>
                    {
                      {
                        name: "Name",
                        year: "Grade / school equivalent",
                        school: "School",
                        contactName: "School contact name / role",
                        contactEmail: "School contact email",
                        email: "School email",
                        mode: "Entry type",
                        category: "Category",
                        instrument: "Instrument / performance type",
                        piece: "Piece",
                        artist: "Composer / artist",
                        duration: "Estimated duration",
                        equipment: "Equipment",
                        group: "Group name",
                        members: "Group members",
                      }[key]
                    }
                  </dt>
                  <dd>{value || "None specified"}</dd>
                </div>
              ))}
          </dl>
          <button
            className="button"
            onClick={() => {
              setPreview(false);
              requestAnimationFrame(() =>
                document.getElementById("name")?.focus(),
              );
            }}
          >
            Edit entry <span aria-hidden="true">←</span>
          </button>
        </section>
      ) : (
        <form autoComplete="off" noValidate onSubmit={submit}>
          <div className="form-intro">
            <h2>Practice entry</h2>
            <p>Fields marked * are required for this preview.</p>
            {entry === initialForm && (
              <button
                type="button"
                className="button secondary"
                onClick={example}
              >
                Try a sample entry ↗
              </button>
            )}
            <p role="status">
              {filled} of {required.length} required fields filled
            </p>
            <progress
              aria-label="Fields filled"
              value={filled}
              max={required.length}
            />
          </div>
          {Object.values(errors).some(Boolean) && (
            <div
              className="error-summary"
              role="alert"
              tabIndex={-1}
              ref={errorRef}
            >
              <strong>Check the highlighted fields.</strong>
              <p>
                Please complete the required details and correct any errors
                below.
              </p>
            </div>
          )}
          <div className="form-grid">
            <h3 className="full form-title">01 / Performer & school</h3>
            {field("name", "Name")}
            {field("year", "Grade / school equivalent", {
              placeholder: "For example: Grade 7 or your school equivalent",
            })}
            {field("school", "School")}
            {field("contactName", "School contact name / role")}
            {field("contactEmail", "School contact email", {
              type: "email",
              placeholder: "contact@example.edu",
            })}
            {field("email", "School email", {
              type: "email",
              placeholder: "name@school.edu",
            })}
            <h3 className="full form-title">02 / Performance</h3>
            <div className="field">
              <label htmlFor="mode">Entry type *</label>
              <select
                id="mode"
                value={entry.mode}
                onChange={(e) => change("mode", e.target.value)}
              >
                <option>Solo</option>
                <option>Group</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="category">Performance category *</label>
              <select
                id="category"
                value={entry.category}
                onChange={(e) => change("category", e.target.value)}
              >
                <option>Instrumental</option>
                <option>Vocal</option>
                <option>Other</option>
              </select>
            </div>
            {field("instrument", "Instrument or performance type")}
            {entry.mode === "Group" && (
              <div className="group-fields full">
                <h3>Your ensemble</h3>
                <p className="form-hint">
                  Include every member’s grade. The rule for mixed-grade groups
                  is to be agreed before registration opens.
                </p>
                <div className="form-grid">
                  {field("group", "Group name")}
                  {field("members", "Group members", {
                    multiline: true,
                    placeholder:
                      "List each member’s name and grade, one per line. Use fictional details for this demo.",
                  })}
                </div>
              </div>
            )}
            <h3 className="full form-title">03 / Music & equipment</h3>
            {field("piece", "Song / piece title")}
            {field("artist", "Composer / artist")}
            {field("duration", "Estimated duration", { placeholder: "3:30" })}
            {field("equipment", "Equipment needed", {
              optional: true,
              multiline: true,
              placeholder: "For example: piano, two microphones, music stands",
            })}
          </div>
          <div className="form-bottom">
            <p>
              Preview only. Nothing will be sent to organisers. Proposed
              maximum: {c.proposedMinutes} minutes per performance. The limit is
              not yet enforced; final conditions are to be confirmed.
            </p>
            <button className="button" type="submit">
              Preview Entry <span aria-hidden="true">↗</span>
            </button>
          </div>
        </form>
      )}
    </>
  );
}
function App() {
  const [page, setPage] = useState<Page>(readPage);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#0c0c0e" : "#faf9f5");
  }, [theme]);
  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [menuOpen]);
  const [demo, setDemo] = useState(demoRepository.load);
  const [draft, setDraft] = useState(demo.announcement);
  const [message, setMessage] = useState("");
  const mainRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const change = () => {
      setPage(readPage());
      setMenuOpen(false);
      setMessage("");
      window.scrollTo({ top: 0 });
      requestAnimationFrame(() =>
        mainRef.current?.focus({ preventScroll: true }),
      );
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.title = `${page === "Home" ? c.name : `${page} · ${c.name}`} — ${c.slogan}`;
  }, [page]);
  function move(index: number, direction: number) {
    const items = [...demo.programme];
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    [items[index], items[target]] = [items[target], items[index]];
    setDemo((old) => ({ ...old, programme: items }));
    setMessage(
      `Sample programme updated. ${items[target].performer} moved to position ${target + 1}.`,
    );
  }
  return (
    <>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          mainRef.current?.focus();
        }}
      >
        Skip to content
      </a>
      <header>
        <a className="brand" href="#home" aria-label={`${c.name} home`}>
          <span className="brand-word">
            {c.shortName}
            <span className="brand-dot">.</span>
          </span>
          <span className="brand-sub">MUSIC COMPETITION</span>
        </a>
        <nav
          id="main-nav"
          className={menuOpen ? "open" : ""}
          aria-label="Main navigation"
        >
          {pages.map((item) => (
            <a
              key={item}
              href={`#${slug(item)}`}
              aria-current={page === item ? "page" : undefined}
            >
              {item === "Registration"
                ? "How to Enter"
                : item === "Programme"
                  ? "Performance Order"
                  : item}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button
            className="theme-toggle"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            <span aria-hidden="true">{theme === "dark" ? "☼" : "◐"}</span>
            <span>{theme === "dark" ? "Light" : "Dark"}</span>
          </button>
          <button
            ref={menuButtonRef}
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? "Close" : "Menu"}{" "}
            <span aria-hidden="true">{menuOpen ? "−" : "+"}</span>
          </button>
        </div>
      </header>
      <main id="main-content" ref={mainRef} tabIndex={-1} key={page}>
        {page === "Home" && <Home announcement={demo.announcement} />}
        {page === "Competition" && (
          <>
            <Heading eyebrow="The competition" title="Competition guide">
              Presented by the Academic Committee. Explore the latest format and
              rules draft, together with the confirmed cash prize allocation.
            </Heading>
            <CompetitionDetails />
            <Link page="Registration">Explore the demo entry form</Link>
          </>
        )}
        {page === "Registration" && <Registration />}
        {page === "Programme" && (
          <>
            <Heading eyebrow="On the stage" title="Performance order">
              A first look at how the running order could appear. The official
              programme will be shared once performances and event details are
              confirmed.
            </Heading>
            <div className="section-line">
              <h2>Sample programme</h2>
              <Tag>Fictional performances</Tag>
            </div>
            <p>
              These names and pieces are illustrative only. No performance times
              or running order have been confirmed.
            </p>
            <RunningOrder items={demo.programme} />
            <div className="footnote">
              The official performance order will be published once entries and
              event arrangements are confirmed.
            </div>
          </>
        )}
        {page === "Results" && (
          <>
            <Heading eyebrow="The applause comes later" title="Results">
              This space will recognise the performances and achievements of our
              student musicians after the event.
            </Heading>
            <section className="empty-state">
              <span className="empty-art" aria-hidden="true">
                ✳
              </span>
              <Tag>Awaiting the competition</Tag>
              <h2>
                Great things are
                <br />
                still to be heard.
              </h2>
              <p>Results will be published after the competition.</p>
              <Link page="Competition" secondary>
                Explore the Competition
              </Link>
            </section>
            <section className="results-plan">
              <h3>Future award announcements</h3>
              <p>
                Entries will be ranked within their grade pool. Future results
                can include placing, performer or group, piece and award
                details. Award conditions and non-cash recognition remain to be
                agreed.
              </p>
              <div>
                {c.pools.map((pool) => (
                  <span key={pool.name}>
                    {pool.name}
                    <small>No results published</small>
                  </span>
                ))}
              </div>
            </section>
            <AwardSchedule />
          </>
        )}
        {import.meta.env.DEV && page === "Organiser Preview" && (
          <>
            <Heading
              eyebrow="Behind the performance"
              title="The organiser’s desk."
            >
              A small playground for planning the experience. All entries below
              are fictional samples.
            </Heading>
            <div className="notice">
              <strong>Demo workspace — no authentication or live data.</strong>
              <span>
                Changes only affect this open session and reset on refresh. This
                is a public prototype, with no login or access control.
              </span>
            </div>
            <section className="section-space">
              <div className="section-line">
                <h2>01 / Announcement</h2>
                <Tag>Session-only editing</Tag>
              </div>
              <label htmlFor="announcement">Home page announcement</label>
              <textarea
                id="announcement"
                rows={4}
                maxLength={1200}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <div className="actions">
                <button
                  className="button"
                  disabled={!draft.trim()}
                  onClick={() => {
                    setDemo((old) => ({ ...old, announcement: draft.trim() }));
                    setMessage(
                      "Demo announcement updated on Home for this session only.",
                    );
                  }}
                >
                  Update demo announcement <span aria-hidden="true">↗</span>
                </button>
                <a className="text-link" href="#home">
                  View Home ↗
                </a>
              </div>
            </section>
            <section className="section-space">
              <div className="section-line">
                <h2>02 / Sample entries</h2>
                <Tag>Fictional data</Tag>
              </div>
              <div
                className="table-scroll"
                tabIndex={0}
                role="region"
                aria-label="Scrollable sample table"
              >
                <table>
                  <caption className="sr-only">
                    Fictional sample entries
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Reference</th>
                      <th scope="col">Performer</th>
                      <th scope="col">Grade</th>
                      <th scope="col">School</th>
                      <th scope="col">Entry</th>
                      <th scope="col">Category</th>
                      <th scope="col">Duration</th>
                    </tr>
                  </thead>
                  <tbody>
                    {demo.entries.map((entry) => (
                      <tr key={entry.id}>
                        <td>{entry.id}</td>
                        <th scope="row">{entry.name}</th>
                        <td>{entry.grade}</td>
                        <td>{entry.school}</td>
                        <td>{entry.mode}</td>
                        <td>{entry.type}</td>
                        <td>{entry.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            <section className="section-space">
              <div className="section-line">
                <h2>03 / Sample running order</h2>
                <Tag>Try the arrows</Tag>
              </div>
              <p>
                Changes appear on Programme in this session. No live schedule is
                updated.
              </p>
              <ProgrammeTable items={demo.programme} editable onMove={move} />
            </section>
            <section className="panel section-space">
              <Tag>Future functionality</Tag>
              <h2>04 / Results publishing</h2>
              <p>
                A future workspace can prepare {resultPlaces.join(", ")} within
                each grade pool, together with award details for review and
                publication. Result editing and publishing are not implemented
                in this prototype.
              </p>
              <a className="text-link" href="#results">
                View the Results page ↗
              </a>
            </section>
            <section className="panel section-space">
              <span className="tag">Planning checklist · not an approval</span>
              <h2>05 / Before entries open</h2>
              <p>
                Confirm school grade equivalence, mixed-grade group eligibility,
                submission and change deadlines, final performance conditions,
                judge availability and conflicts, aggregation and tie-breaks,
                award conditions, and school safeguarding procedures.
              </p>
              <p>{c.budget.allocationNote}</p>
              <p>{c.budget.responsibility}</p>
            </section>
            <button
              className="reset-button"
              onClick={() => {
                const fresh = demoRepository.load();
                setDemo(fresh);
                setDraft(fresh.announcement);
                setMessage("All demo workspace changes have been reset.");
              }}
            >
              Reset demo workspace
            </button>
            <p className="live-message" role="status">
              {message}
            </p>
          </>
        )}
      </main>
      <footer>
        <div className="footer-top">
          <div>
            <span className="eyebrow">{c.organiser}</span>
            <h2>
              Make a sound.
              <br />
              Leave an <em>echo.</em>
            </h2>
          </div>
          <a href="#registration" className="footer-cta">
            Preview an entry <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="footer-bottom">
          <span>
            {c.name} · Hosted by {c.school} Academic Committee
          </span>
          <span>Prototype · Event details to be confirmed</span>
          {import.meta.env.DEV && (
            <a href="#organiser-preview">Organiser Preview ↗</a>
          )}
        </div>
      </footer>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
