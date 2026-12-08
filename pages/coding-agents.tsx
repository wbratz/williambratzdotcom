import React from "react";
import ContactCallout from "../src/components/ContactCallout";
import Layout from "../src/components/Layout";
import styles from "../styles/Context.module.css";

const Next = () => <span aria-hidden="true">→</span>;

const results = [
  {
    setup: "Opus, no Vault",
    accepted: 11,
    bugs: "3 / 6",
    cost: "$7.79",
    minutes: "12.8",
  },
  {
    setup: "Opus + Vault",
    accepted: 16,
    bugs: "0 / 0",
    cost: "$4.12",
    minutes: "9.1",
    vault: true,
  },
  {
    setup: "Sonnet, no Vault",
    accepted: 7,
    bugs: "3 / 13",
    cost: "$4.70",
    minutes: "10.5",
  },
  {
    setup: "Sonnet + Vault",
    accepted: 8,
    bugs: "1 / 9",
    cost: "$3.31",
    minutes: "8.2",
    vault: true,
  },
];

export default function CodingAgents() {
  return (
    <Layout>
      <div className={styles.page}>
        <header className={styles.pageHero}>
          <p className={styles.eyebrow}>Context engineering · Coding agents</p>
          <h1>
            Give a coding agent your team’s context, and it writes your team’s
            code
          </h1>
          <p className={styles.lede}>
            Claude Code knows how to program. It doesn’t know why your system is
            shaped the way it is, which decisions are settled, or which mistakes
            already hurt you. I built the Vault to tell it, and tested the
            difference with blind replays of real work requests.
          </p>
        </header>

        <section className={styles.section} aria-labelledby="vault-title">
          <p className={styles.label}>The Vault</p>
          <h2 id="vault-title">The right information for each decision</h2>
          <p className={styles.sectionLede}>
            A second brain for my coding agents. It keeps what we learned,
            decided, and are building toward, and brings it to the agent when a
            decision comes up, so the agent can make the right call.
          </p>
          <div className={styles.statRow}>
            <p>
              <strong>97% leaner</strong> startup context: agents get a map, not
              the pages
            </p>
            <p>
              <strong>13k lines</strong> of Python, <strong>900+</strong> tests
            </p>
          </div>
          <div className={styles.links}>
            <a href="/projects/vault">
              Explore The Vault <Next />
            </a>
          </div>
        </section>

        <section
          className={`${styles.section} ${styles.split}`}
          aria-labelledby="edit-title"
        >
          <div>
            <p className={styles.label}>Rules at the edit</p>
            <h2 id="edit-title">Deliver the rule at the moment it applies</h2>
            <p className={styles.sectionLede}>
              A work request rarely contains a question, so an agent doesn’t
              know which rule to look up. Each rule is attached to the files it
              covers. When the agent edits one of them, a hook returns the rule
              with the edit result, and the agent can fix the change before
              review.
            </p>
            <div className={styles.links}>
              <a href="/blog/rules-at-the-edit">
                Read Rules at the Edit <Next />
              </a>
            </div>
          </div>
          <div className={styles.panel}>
            <p className={styles.cardBody}>Edit-hook trial on two tasks</p>
            <div className={styles.statGrid}>
              <div className={styles.stat}>
                <p className={styles.statValue}>0 → 6</p>
                <p className={styles.statText}>of 8 runs followed the rule</p>
              </div>
              <div className={styles.stat}>
                <p className={styles.statValue}>0 → 5</p>
                <p className={styles.statText}>of 8 changes accepted as is</p>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="proof-title">
          <p className={styles.label}>The proof</p>
          <h2 id="proof-title">
            Same engineering changes, same models, context on and off
          </h2>
          <p className={styles.sectionLede}>
            Each run started from the commit before the original work. Runs with
            the Vault got a snapshot from that day with the answer removed.
            Blind judges scored each change using an answer key and a review
            rubric based on 1,277 real comments.
          </p>
          <div
            className={styles.tableWrap}
            role="region"
            aria-label="Results with and without the Vault"
            tabIndex={0}
          >
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Setup (24 runs each)</th>
                  <th scope="col">Accepted changes</th>
                  <th scope="col">Blocker / major bugs</th>
                  <th scope="col">$ per accepted change</th>
                  <th scope="col">Avg minutes</th>
                </tr>
              </thead>
              <tbody>
                {results.map((row) => (
                  <tr
                    key={row.setup}
                    className={row.vault ? styles.withVault : undefined}
                  >
                    <th scope="row">{row.setup}</th>
                    <td>{row.accepted}</td>
                    <td>{row.bugs}</td>
                    <td>{row.cost}</td>
                    <td>{row.minutes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className={styles.cardGrid}>
            <article className={`${styles.card} ${styles.cardPlain}`}>
              <p className={styles.cardFigure}>0 of 8 → 9 of 16</p>
              <p className={styles.cardBody}>
                Runs that pushed back on a request for a tool that already
                existed.
              </p>
            </article>
            <article className={`${styles.card} ${styles.cardPlain}`}>
              <p className={styles.cardFigure}>3.4 → 4.0</p>
              <p className={styles.cardBody}>
                Fit with the codebase, the score that moved most (out of 5,
                Opus).
              </p>
            </article>
          </div>
          <div className={styles.links}>
            <a href="/blog/proving-the-vaults-value">
              Study methods and results <Next />
            </a>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="ontology-title">
          <p className={styles.label}>The ontology pipeline</p>
          <h2 id="ontology-title">
            File knowledge where it’s needed, not where it was learned
          </h2>
          <p className={styles.sectionLede}>
            Knowledge tends to be filed where it was learned, so a rule learned
            on one project often doesn’t reach the other repositories it applies
            to. I tested a fix built from the first four steps of Jessica
            Talisman’s ontology pipeline: shared terms, metadata on every page,
            a map of which repositories belong to which group, and alternate
            names.
          </p>
          <div className={styles.stepGrid}>
            <article className={styles.card}>
              <h3>1 · Vocabulary</h3>
              <p className={styles.cardBody}>
                Each term gets one ID and one definition with a source. A term
                gets an entry only once two or more pages are about it.
              </p>
            </article>
            <article className={styles.card}>
              <h3>2 · Metadata</h3>
              <p className={styles.cardBody}>
                Every page says what it’s mainly about and, where it matters,
                when it applies. Checked on every write.
              </p>
            </article>
            <article className={styles.card}>
              <h3>3 · Taxonomy</h3>
              <p className={styles.cardBody}>
                Repositories roll up to teams and platform groups, so a rule for
                a group is filed for every repository in it.
              </p>
            </article>
            <article className={styles.card}>
              <h3>4 · Thesaurus</h3>
              <p className={styles.cardBody}>
                Alternate names and known name collisions, so search finds a
                page by whatever name you use.
              </p>
            </article>
          </div>
          <div className={`${styles.panel} ${styles.example}`}>
            <p className={styles.panelLabel}>Illustrative example</p>
            <p className={styles.cardBody}>
              In payments-api, I learn that production values come from the
              config service, not from config/prod.json. I file the rule for the
              payments group, which also holds billing-api. Later, an agent
              working in billing-api gets the same rule, though I learned it in
              payments-api.
            </p>
          </div>
          <div className={styles.figureRow}>
            <p className={styles.bigFigure}>
              95% <span>vs 76%</span>
            </p>
            <p>
              Agents read the right rule before their first edit in 20 of 21
              runs with these four steps, against 16 of 21 without them. The
              test used seven practice tasks built for it, with each rule filed
              far from the code it governs. Beyond these four steps, a separate
              pilot defines kinds of claim, such as what a source recommended,
              what the Vault inferred, and what an owner decided. Its records
              are Markdown files with a small graph view built from them. I’ll
              add a graph database only if a real question needs one.
            </p>
          </div>
          <div className={styles.links}>
            <a href="/blog/vault-context-system">
              How the Vault is evolving <Next />
            </a>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="dogfood-title">
          <p className={styles.label}>Dogfooding</p>
          <h2 id="dogfood-title">I measure my own tooling the same way</h2>
          <div className={styles.projectGrid}>
            <article className={`${styles.card} ${styles.cardPlain}`}>
              <h3>What did the agent see?</h3>
              <p className={styles.cardBody}>
                A report reads my session logs back and shows what context each
                session was actually given: searches, hits, pages opened, and
                rules delivered.
              </p>
            </article>
            <article className={`${styles.card} ${styles.cardPlain}`}>
              <h3>What happened next?</h3>
              <p className={styles.cardBody}>
                Each session links to the changes it produced and to any later
                fix on the same lines, so quality is measured, not assumed.
              </p>
            </article>
            <article className={`${styles.card} ${styles.cardPlain}`}>
              <h3>When inefficiencies arise, test and correct</h3>
              <p className={styles.cardBody}>
                A blind test showed one workflow step doubled cost for the
                strongest model without improving its results. It now runs only
                where it helps.
              </p>
            </article>
          </div>
          <div className={styles.links}>
            <a href="/projects/vault">
              The Vault overview <Next />
            </a>
            <a href="/projects/vault#start">
              Start with one project <Next />
            </a>
          </div>
        </section>

        <div className={styles.contact}>
          <ContactCallout
            title="Want your coding agents to write your team’s code?"
            body="Ask me a question about context for coding agents, or invite me to talk it through with your team."
          />
        </div>
      </div>
    </Layout>
  );
}
