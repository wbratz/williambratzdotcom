import styles from "../../styles/VaultProject.module.css";

const ruleCard = `# Production config

<!-- rule path="config/.*\\.json$" section="## Where prod values live" -->
## Where prod values live
Production values come from the config service, not from config/prod.json.
Add the setting to the service and read it at runtime. Don't hard-code it in the file.`;

const uses = [
  {
    id: "remember",
    title: "A second brain",
    body: "Your notes, decisions, designs, and past work in one searchable place. An LLM keeps it organized, and every claim links back to its source. Ask it a question, or let your agent look things up.",
  },
  {
    id: "learn",
    title: "It learns from your sessions",
    body: "Your AI coding sessions go in as sources, along with pull requests and design documents. Each night it pulls out the decisions and lessons, so what you explained once is there next time.",
  },
  {
    id: "deliver",
    title: "The right context at the right time",
    body: "Team standards, past decisions, and what’s active now reach your agent when they apply: a short map when the session starts, and a team rule when the agent edits a file that rule covers.",
  },
  {
    id: "approve",
    title: "It checks itself, and you approve what matters",
    body: "A weekly check finds stale claims, contradictions, and broken links. Low-risk pages update on their own. Changes to standards and decisions wait for a person to approve them.",
  },
];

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
          Give your coding agent the right information to make the right
          decision.
        </p>
        <p className={styles.lede}>
          LLMs read more than any of us can, but they forget everything between
          sessions. And a change that fixes the problem in front of it can still
          pull away from what you’re building, or close off options for later.
          The Vault keeps what you and your team learned, decided, and are
          building toward, and brings it to your agent when a decision comes up.
          The goal is a task that finishes without stopping to ask you. It’s a
          folder of Markdown files in Git that any agent can read, so you can
          keep one for yourself or share one with a team.
        </p>
        <nav className={styles.actions} aria-label="On this page">
          <a className={styles.secondaryAction} href="#what">
            What does it do?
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

      <section className={styles.section} aria-labelledby="what">
        <h2 id="what">What does it do?</h2>
        <div className={styles.uses}>
          {uses.map((use, index) => (
            <div key={use.id}>
              <span className={styles.useNumber}>{index + 1}</span>
              <h3>{use.title}</h3>
              <p>{use.body}</p>
              <a className={styles.textLink} href={`#${use.id}`}>
                How it works
              </a>
            </div>
          ))}
        </div>
        <p>
          The <a href="#start">open source starter</a> gives you the second
          brain and a check that proposes fixes and waits for your approval. You
          add sources and save lessons by hand. The nightly run and the edit
          hook come from my own Vault.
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

        <h3 className={styles.subhead}>Step in once</h3>
        <p>
          When you have to correct the agent, aim for that to be the last time.
          In my Vault, the nightly run picks up lessons from sessions on its
          own. With the starter, you save them yourself:
        </p>
        <ul className={styles.habits}>
          <li>
            After a review, save the decision with the{" "}
            <code>capture-decision</code> skill: what you decided, where it
            applies, and a link to the evidence.
          </li>
          <li>
            When you make the same correction twice, write it as a rule. With
            the edit hook, attach it to the files it covers.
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
          What I want from it is faster changes, fewer tokens, and fewer bugs. I
          replayed real engineering changes with the Vault on and off, and
          judges graded the results without knowing which was which. These runs
          used my own Vault, not the starter. Opus, 24 runs per setup:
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
          pattern, so nobody organizes it by hand. Then it delivers what it
          knows to the agent at the moment of a decision.
        </p>

        <h3 id="remember" className={styles.subhead}>
          1 · A second brain
        </h3>
        <p>
          Sources go in as they are: pull requests, design documents, meeting
          notes, review comments, and the AI sessions where the work happened.
          Nothing edits them after that. An LLM writes and updates one page per
          decision, service, or topic, and every claim links back to the source
          it came from.
        </p>
        <p>
          Why: you can check any answer against its source, and if a page goes
          wrong, it can be rebuilt from the sources.
        </p>
        <a
          className={styles.textLink}
          href="/blog/bridging-the-gap#evidence-first"
        >
          More in Bridging the Gap
        </a>

        <h3 id="learn" className={styles.subhead}>
          2 · It learns from your sessions
        </h3>
        <p>
          A nightly run collects what’s new, including the AI sessions where the
          work happened, and writes it into the wiki. It pulls out lessons from
          conversations and decisions buried in implementation work, and
          refreshes a short summary of what’s active now. With the starter, you
          run this step yourself when you add a source.
        </p>
        <p>
          Why: what you teach an agent in one session is gone in the next,
          unless something keeps it.
        </p>
        <a
          className={styles.textLink}
          href="/blog/bridging-the-gap#a-memory-loop-not-a-document-dump"
        >
          More in Bridging the Gap
        </a>

        <h3 id="deliver" className={styles.subhead}>
          3 · The right context at the right time
        </h3>
        <p>
          <strong>The big picture, when the session starts.</strong> The agent
          starts with a short map: the relevant standards, a summary of what’s
          active now, and a path into deeper pages. It’s about 2 KB, down from
          the 68 KB of pages I used to load, and the agent opens pages only when
          the task needs them. A change can fix the problem in front of it and
          still pull away from what you’re building, so the agent needs to know
          what already exists and why. In the study, agents with access to the
          Vault pushed back on a request for a tool that already existed in 9 of
          16 runs, against 0 of 8 without it.
        </p>
        <p>
          <strong>The rule, when the agent edits a file.</strong> Coding work
          rarely comes as a question. “Add a production timeout” is a call to
          action, and nothing in it tells the agent there’s a rule to look up.
          So a rule page carries a marker with a file pattern. A hook, a small
          script Claude Code runs when the agent uses its file-editing tools,
          matches the edited file against those markers and shows the agent the
          rule with the edit result.
        </p>
        <p>The rule from the example session:</p>
        <pre className={styles.ruleCard}>
          <code>{ruleCard}</code>
        </pre>
        <div className={styles.linkRow}>
          <a className={styles.textLink} href="/blog/rules-at-the-edit">
            Read Rules at the Edit, with the hook’s code
          </a>
          <a
            className={styles.textLink}
            href="/blog/proving-the-vaults-value#agents-that-push-back-on-unnecessary-work"
          >
            Read about agents that push back
          </a>
        </div>

        <h3 id="approve" className={styles.subhead}>
          4 · It checks itself, and you approve what matters
        </h3>
        <p>
          A weekly check looks for broken links, stale claims, contradictions,
          orphaned pages, and gaps between the sources and the wiki. Reference
          pages can update on their own. Riskier knowledge, like a team standard
          or a decision, needs a person to approve it, and every change leaves
          an audit trail. With the starter, you run <code>lint</code> yourself.
          It proposes fixes and waits for your approval before it changes
          anything.
        </p>
        <p>
          Why: a rule delivered at the edit gets followed with confidence, wrong
          or not, so the pages that steer the agent most get a human check.
        </p>
        <a
          className={styles.textLink}
          href="/blog/bridging-the-gap#a-memory-loop-not-a-document-dump"
        >
          More in Bridging the Gap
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
            When a rule goes stale. Keep rules current and cite their sources.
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
          The starter gives you the second brain. You add sources with{" "}
          <code>ingest</code> and check it with <code>lint</code> and{" "}
          <code>review-answer</code>. The nightly run and the edit hook come
          from my own Vault. The hook’s code is in Rules at the Edit.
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
