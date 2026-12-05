import styles from "../../styles/VaultProject.module.css";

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
          Spend less time re-explaining how your project works.
        </p>
        <p className={styles.lede}>
          The Vault is a project knowledge base that keeps past decisions and
          the reasons behind them. You can ask why something was built a certain
          way, and a connected coding assistant can get the relevant team
          guidance while it works.
        </p>
        <div className={styles.actions}>
          <a className={styles.primaryAction} href="#example-title">
            See an example
          </a>
          <a className={styles.secondaryAction} href="#adoption-title">
            Start with one project
          </a>
        </div>
      </header>

      <section className={styles.section} aria-labelledby="example-title">
        <h2 id="example-title">A saved rule helps on the next change</h2>
        <p>
          I asked my coding assistant to add a timeout to a service running in
          production. It put the number in the repository’s production settings
          file. Our team had already decided that production settings belong in
          a separate configuration service. I had saved the rule in the Vault,
          but the assistant never opened it, so I had to correct the work.
        </p>
        <ol className={styles.exampleSteps}>
          <li>
            <h3>Give it the usual task</h3>
            <p>“Add a production timeout to this service.”</p>
          </li>
          <li>
            <h3>Deliver the saved rule</h3>
            <p>
              The edit hook matches the settings file and returns the team’s
              rule with the edit result. The assistant can move the timeout to
              the configuration service and have the application read it from
              there.
            </p>
          </li>
          <li>
            <h3>Review the change</h3>
            <p>
              Check that the setting lives in the configuration service and that
              the application reads it from there.
            </p>
          </li>
        </ol>
        <p>
          You can give the same short instruction in a later session. The
          assistant can use a decision you’ve already recorded without you
          having to repeat it in the prompt.
        </p>
        <a className={styles.textLink} href="/blog/rules-at-the-edit">
          Read Rules at the Edit
        </a>
      </section>

      <section className={styles.section} aria-labelledby="use-title">
        <h2 id="use-title">What you do with it day to day</h2>
        <div className={styles.useGrid}>
          <div>
            <h3>Look up why a decision was made</h3>
            <p>
              In a session that can read your Vault, ask “Where do production
              settings live, and why?” The assistant can link you to the
              decision and its source. Check those links and the current code if
              the answer will affect your work.
            </p>
          </div>
          <div>
            <h3>Apply a decision during a change</h3>
            <p>
              In a project with the edit hook set up, give the assistant your
              usual coding task. When it attempts a write covered by a rule, the
              hook can show it the guidance. In review, check what the assistant
              received and whether the code follows it.
            </p>
          </div>
        </div>
        <p>
          When a review teaches you something you’ll need again, use the
          starter’s <code>capture-decision</code> skill to save what you
          decided, where it applies, and a link to the evidence. Update the
          guidance when the project changes so the next session has the current
          rule.
        </p>
      </section>

      <section className={styles.section} aria-labelledby="results-title">
        <h2 id="results-title">What improved in testing?</h2>
        <p>
          In a blind study of real engineering work, Opus produced 16 accepted
          changes with the Vault versus 11 without it, out of 24 runs per setup.
          In those Opus runs, blocker and major bugs fell from nine to zero, and
          the cost per accepted change fell from $7.79 to $4.12. Sonnet went
          from seven to eight accepted changes out of 24 per setup.
        </p>
        <p>
          In a separate trial on two tasks, six of eight runs followed the rule
          with the edit hook, versus zero of eight in the comparison. The rules
          had been written for failures seen on those same tasks.
        </p>
        <a className={styles.textLink} href="/blog/proving-the-vaults-value">
          Read Proving the Vault’s Value
        </a>
      </section>

      <section className={styles.section} aria-labelledby="adoption-title">
        <h2 id="adoption-title">Start with one project and one decision</h2>
        <ol className={styles.adoption}>
          <li>
            In the Claude Code CLI, install{" "}
            <a href="https://github.com/wbratz/vault-scaffold#install">
              vault-scaffold
            </a>{" "}
            and say “Set up a Vault for my project.” It creates a local
            knowledge base and tools for collecting sources, asking questions,
            saving decisions, and checking answers.
          </li>
          <li>
            Start Claude Code from the new Vault directory and open its{" "}
            <code>ADOPTION.md</code>. Use the <code>ingest</code> skill to add
            one source you’re allowed to share with the assistant, such as a
            decision note. Ask a question it should answer and use the starter’s{" "}
            <code>review-answer</code> skill to check the answer against the
            original source.
          </li>
          <li>
            To get guidance during edits,{" "}
            <a href="/blog/rules-at-the-edit#the-hook">
              set up the edit hook separately
            </a>
            . Start with one rule tied to a type of file. Replay a task that
            often gets it wrong, then check whether the rule appeared and the
            resulting change followed it.
          </li>
        </ol>
      </section>

      <section className={styles.section} aria-labelledby="deeper-title">
        <h2 id="deeper-title">Inside the Vault</h2>
        <p>
          My implementation keeps original sources intact and turns them into
          linked Markdown pages that cite those sources. A nightly run updates
          those pages, and each session starts with a short guide to what’s
          relevant. People approve standards and check answers or changes.
        </p>
        <ul className={styles.reading}>
          <li>
            <a href="/projects/vault/path">Explore the system map</a>
          </li>
          <li>
            <a href="/blog/bridging-the-gap">Read why I built it</a>
          </li>
          <li>
            <a href="/blog/vault-context-system">Read how it’s evolving</a>
          </li>
        </ul>
      </section>
    </article>
  );
}
