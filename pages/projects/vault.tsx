import styles from "../../styles/VaultProject.module.css";

const ruleCard = `# Production config

<!-- rule path="config/.*\\.json$" section="## Where prod values live" -->
## Where prod values live
Production values come from the config service, not from config/prod.json.
Add the setting to the service and read it at runtime. Don't hard-code it in the file.`;

const results = [
  { value: "11 → 16", label: "accepted changes, of 24 runs" },
  { value: "9 → 0", label: "blocker and major bugs" },
  { value: "−47%", label: "cost per accepted change" },
  { value: "−29%", label: "time per change" },
];

export default function VaultProject() {
  return (
    <article className={styles.vault}>
      <header className={styles.hero}>
        <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
          <a href="/projects">Projects</a>
          <span aria-hidden="true">/</span>
          <span>The Vault</span>
        </nav>
        <h1>The Vault</h1>
        <p className={styles.tagline}>
          A second brain for you and your coding agents.
        </p>
        <p className={styles.lede}>
          People are bad at remembering, and coding agents start every session
          knowing nothing about your project. The Vault keeps what you learn,
          discuss, and decide in one searchable place, and an LLM keeps it
          organized. It’s a folder of Markdown files in Git, so you can keep one
          for yourself or share one with a team. It’s for anyone who uses a
          coding agent on a project with history: past decisions, team
          standards, and designs worth reusing.
        </p>
        <nav className={styles.actions} aria-label="On this page">
          <a className={styles.secondaryAction} href="#use-for">
            What would I use it for?
          </a>
          <a className={styles.secondaryAction} href="#use">
            How would I use it?
          </a>
          <a className={styles.secondaryAction} href="#results">
            Does it help?
          </a>
          <a className={styles.secondaryAction} href="#how">
            How does it work?
          </a>
          <a className={styles.primaryAction} href="#start">
            Set one up
          </a>
        </nav>
      </header>

      <section className={styles.section} aria-labelledby="use-for">
        <h2 id="use-for">What would I use it for?</h2>
        <p>Two jobs.</p>
        <div className={styles.twoUses}>
          <div>
            <span className={styles.useNumber}>1</span>
            <h3>Answering questions about past work</h3>
            <p>
              Anything you worked on, talked about, or decided. Why does
              checkout only retry twice? What did we agree in last month’s
              design review? Where did I leave off on this change? You get an
              answer with links to where it came from.
            </p>
          </div>
          <div>
            <span className={styles.useNumber}>2</span>
            <h3>Getting your coding agent to follow your rules</h3>
            <p>
              Following standards, reusing past designs, and making changes that
              fit the bigger picture. The agent gets the rule when it edits a
              file the rule covers, so nobody has to remember to ask for it.
            </p>
          </div>
        </div>
        <p>
          The second job needs its own mechanism because coding work rarely
          comes as a question. “Add a production timeout” is a call to action.
          Nothing in it tells the agent there’s a rule to look up.
        </p>
      </section>

      <section className={styles.section} aria-labelledby="use">
        <h2 id="use">How would I use it?</h2>
        <h3 className={styles.subhead}>Ask it, the way you’d ask a teammate</h3>
        <p>
          In a Claude Code session, ask your question. The answer cites the
          pages and sources it used, so you can check it.
        </p>
        <figure className={styles.transcript}>
          <div className={styles.transcriptBody}>
            <p className={styles.prompt}>
              <span aria-hidden="true">❯</span>
              Why does checkout retry twice when background recovery retries
              three times?
            </p>
            <p>
              The original spec called for three attempts everywhere. During the
              build, the team cut checkout to two so it stays under its 800 ms
              latency budget. Background jobs have no customer waiting, so they
              kept three. The current code and tests match that decision.
            </p>
            <p className={styles.sources}>
              Sources: retry budget decision · payment recovery spec §4.2 ·
              retry-policy.ts:44
            </p>
          </div>
          <figcaption>
            A fictional example. Check the sources when the answer matters.
          </figcaption>
        </figure>

        <h3 className={styles.subhead}>Give your agent the usual work</h3>
        <p>
          You don’t mention the rule. When the agent edits a file a rule covers,
          the rule shows up in its session and it fixes the change before you
          review it. This part needs the edit hook, which you add separately
          from the starter.
        </p>
        <figure className={styles.transcript}>
          <div className={styles.transcriptBody}>
            <p className={styles.prompt}>
              <span aria-hidden="true">❯</span>
              Add an 8 second production timeout to the payments service.
            </p>
            <p>edit · config/prod.json</p>
            <p className={styles.ruleShown}>
              rule · Production values come from the config service, not from
              config/prod.json.
            </p>
            <p>edit · moved the timeout to the config service</p>
            <p>edit · removed it from config/prod.json</p>
          </div>
          <figcaption>An illustrative session.</figcaption>
        </figure>

        <h3 className={styles.subhead}>Save what you learn</h3>
        <ul className={styles.habits}>
          <li>
            After a review, save the decision with the{" "}
            <code>capture-decision</code> skill, which comes with the{" "}
            <a href="#start">starter</a>: what you decided, where it applies,
            and a link to the evidence.
          </li>
          <li>
            When you make the same correction twice, write it as a rule and
            attach it to the files it covers.
          </li>
          <li>
            When an answer is wrong, check it with <code>review-answer</code>,
            fix the page or source that caused it, and ask again.
          </li>
          <li>
            When the project changes, update the rule so the next session gets
            the current one.
          </li>
        </ul>
        <p>
          In my use, the more it knows about the context I work in, the closer
          its decisions get to the ones I’d make, and the fewer corrections it
          takes to get there.
        </p>
      </section>

      <section className={styles.section} aria-labelledby="results">
        <h2 id="results">Does it help?</h2>
        <p>
          I replayed real engineering changes with the Vault on and off, and
          judges graded the results without knowing which was which. Opus, 24
          runs per setup:
        </p>
        <div className={styles.stats}>
          {results.map((result) => (
            <div key={result.label}>
              <p className={styles.statValue}>{result.value}</p>
              <p className={styles.statLabel}>{result.label}</p>
            </div>
          ))}
        </div>
        <p>
          Sonnet improved less, from 7 to 8 accepted changes, and still had
          serious bugs. Twenty-four runs per setup is small. Read these as
          results from this study, not a promise for every model or task.
        </p>
        <p>
          A separate trial tested rules delivered during edits, on two tasks.
          With them, 6 of 8 runs followed the rule, against 0 of 8 without. I
          wrote those rules for those tasks, so it shows the hook works for
          them, not for every rule.
        </p>
        <a className={styles.textLink} href="/blog/proving-the-vaults-value">
          Read Proving the Vault’s Value
        </a>
      </section>

      <section className={styles.section} aria-labelledby="how">
        <h2 id="how">How does it work?</h2>
        <p>
          It’s Tiago Forte’s{" "}
          <a href="https://www.buildingasecondbrain.com/">second brain</a> idea,
          built with{" "}
          <a href="https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f">
            Karpathy’s LLM Wiki
          </a>{" "}
          pattern, so nobody organizes it by hand. Then it adds a way to deliver
          rules during edits.
        </p>
        <ol className={styles.loop}>
          <li>
            <strong>Sources go in as they are.</strong> Pull requests, design
            documents, meeting notes, review comments, and the AI sessions where
            the work happened. Nothing edits them after that.
          </li>
          <li>
            <strong>A nightly run writes the wiki.</strong> An LLM reads what’s
            new and writes or updates one page per decision, service, or topic.
            Every claim links back to the source it came from. With the starter,
            you run this step yourself when you add a source.
          </li>
          <li>
            <strong>Each session starts with a short index.</strong> About 2 KB,
            down from the 68 KB of pages I used to load. The agent opens pages
            only when the task needs them, so it doesn’t rebuild the project’s
            context from scratch.
          </li>
          <li>
            <strong>Rules say which files they cover.</strong> A rule page
            carries a marker with a file pattern. A hook, a small script Claude
            Code runs when the agent uses its file-editing tools, matches the
            edited file against those markers and shows the agent the rule.
          </li>
        </ol>
        <p>The rule from the example session:</p>
        <pre className={styles.ruleCard}>
          <code>{ruleCard}</code>
        </pre>
        <a className={styles.textLink} href="/blog/rules-at-the-edit">
          Read Rules at the Edit, with the hook’s code
        </a>
      </section>

      <section className={styles.section} aria-labelledby="limits">
        <h2 id="limits">When won’t it help?</h2>
        <ul className={styles.habits}>
          <li>
            When the sources are thin or wrong. Answers are only as good as what
            went in, so check the citations when it matters.
          </li>
          <li>
            When a rule has no file to attach to. “Check whether this already
            exists before building it” is about approach, so the edit hook can’t
            deliver it.
          </li>
          <li>
            When a linter could check it. Mechanical rules belong in lint. The
            Vault is for rules that need a reason, like where a value lives and
            why.
          </li>
          <li>
            When a rule goes stale. A rule delivered at the edit gets followed
            with confidence, wrong or not. Keep rules current and cite their
            sources.
          </li>
          <li>
            When the agent writes files through shell commands. The hook in
            Rules at the Edit watches Claude Code’s editing tools, so shell
            writes need their own check.
          </li>
        </ul>
        <p>
          Delivering a rule also isn’t the same as the agent following it. Check
          the change.
        </p>
      </section>

      <section className={styles.section} aria-labelledby="start">
        <h2 id="start">Set one up</h2>
        <ol className={styles.adoption}>
          <li>
            In the Claude Code CLI, install{" "}
            <a href="https://github.com/wbratz/vault-scaffold#install">
              vault-scaffold
            </a>{" "}
            and say “Set up a Vault for my project.” It asks about seven
            questions, creates the folders, and installs skills, saved
            instructions Claude Code can run, for adding sources, asking
            questions, saving decisions, and checking answers.
          </li>
          <li>
            Open the new Vault’s <code>ADOPTION.md</code>. Add one source with
            the <code>ingest</code> skill, such as a decision you keep having to
            explain. Ask the question it should answer, then check the answer
            with <code>review-answer</code>.
          </li>
          <li>
            Add <a href="/blog/rules-at-the-edit#the-hook">the edit hook</a>{" "}
            separately. Start with one rule your team keeps re-teaching that
            applies to a kind of file. Replay a work request the agent got wrong
            and check that the rule showed up and the change followed it.
          </li>
        </ol>
        <p>
          The starter covers the first job, answering questions. You run{" "}
          <code>ingest</code> yourself when you add a source. The nightly run
          and the edit hook, which handles the second job, come from my own
          Vault. The hook’s code is in Rules at the Edit.
        </p>
      </section>

      <section className={styles.section} aria-labelledby="deeper">
        <h2 id="deeper">Go deeper</h2>
        <ul className={styles.reading}>
          <li>
            <a href="/blog/bridging-the-gap">Why I built it</a>
          </li>
          <li>
            <a href="/projects/vault/path">The full system map</a>
          </li>
          <li>
            <a href="/blog/vault-context-system">Where it’s going next</a>
          </li>
        </ul>
      </section>
    </article>
  );
}
