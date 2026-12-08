import React from "react";
import ContactCallout from "../src/components/ContactCallout";
import Layout from "../src/components/Layout";
import styles from "../styles/Context.module.css";

type HomeProps = {
  featuredPosts: PostSummary[];
};

type PostSummary = {
  title: string;
  slug: string;
  date: string;
  description: string;
};

const Arrow = () => <span aria-hidden="true">↗</span>;
const Next = () => <span aria-hidden="true">→</span>;

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));

const problems = [
  {
    name: "Too slow",
    agent: "production agents",
    problem: "Context arrives after the user stopped waiting",
    fix: "Have it ready before it’s asked for",
    body: "I predict the context an agent will need and load it ahead of time, with priority lanes so background loading can’t crowd out a live conversation.",
    receipt: "−65% retrieval latency · identical answers",
    href: "/production-agents#fast",
  },
  {
    name: "Too much",
    agent: "production agents",
    problem: "Bloat buries the signal and burns money",
    fix: "Trace every token to its source",
    body: "I find out what the model actually receives before cutting anything, so the savings come from real waste instead of guesses.",
    receipt: "99%+ of a runaway request traced to one cause",
    href: "/production-agents#lean",
  },
  {
    name: "Wrong",
    agent: "production agents",
    problem: "The agent sends the question to the wrong tool",
    fix: "Route questions to the right tool",
    body: "A wrong tool can produce a plausible, wrong answer. I make routing measurable, so changes to a tool, prompt, or model can be checked against example questions before a customer finds the mistake.",
    receipt: "routing measurable across every tool",
    href: "/production-agents#right",
  },
  {
    name: "Missing",
    agent: "coding agents",
    problem: "The rule for the code being changed never reaches the agent",
    fix: "Deliver the rule at the moment it applies",
    body: "Each rule is attached to the files it covers. When the agent edits one of them, a hook shows it the rule with the edit result, so it can fix the change before review.",
    receipt: "rule followed in 6 of 8 runs · 0 of 8 without · two tasks",
    href: "/projects/vault#deliver",
  },
];

export default function Home({ featuredPosts }: HomeProps) {
  return (
    <Layout>
      <div className={styles.page}>
        <section className={styles.hero} aria-labelledby="home-title">
          <div>
            <p className={styles.kicker}>
              Context engineering for production and coding agents
            </p>
            <h1 id="home-title">
              Stop teaching your agents{" "}
              <span className={styles.accent}>the same thing twice.</span>
            </h1>
            <p className={styles.promise}>
              I build context systems that remember what you learn, bring it to
              agents when it matters, and test whether it helps.
            </p>
            <p className={styles.intro}>
              I’m Billy Bratz, a senior software engineer focused on context
              engineering: what production agents are handed when they answer,
              and what coding agents know when they write code.
            </p>
            <div className={styles.actions}>
              <a className={styles.primaryAction} href="/ask">
                Ask about my work
              </a>
              <a className={styles.secondaryAction} href="#proof">
                See the proof
              </a>
              <a
                className={styles.secondaryAction}
                href="/blog/proving-the-vaults-value"
              >
                Proving the Vault’s value
              </a>
            </div>
          </div>

          <figure className={styles.trace}>
            <div
              className={styles.traceWindow}
              role="img"
              aria-label="Illustrative coding agent session. The work request asks for an 8 second timeout in production. The agent edits config/prod.json, gets the rule alongside the edit result, then removes the hard-coded value and reads it from the configuration service. The tests pass and the change is accepted."
            >
              <div className={styles.traceBar} aria-hidden="true">
                <span>claude code · session</span>
                <span>illustrative</span>
              </div>
              <div className={styles.traceBody} aria-hidden="true">
                <p className={styles.traceLine}>
                  <span>request</span>
                  <span>Use an 8s timeout for the payments client in prod</span>
                </p>
                <p className={styles.traceLine}>
                  <span>vault</span>
                  <span>map loaded · 2 decisions, 1 runbook</span>
                </p>
                <p className={styles.traceLine}>
                  <span>edit</span>
                  <span>config/prod.json</span>
                </p>
                <p className={styles.traceRule}>
                  <span>rule · shown with edit result</span>
                  Prod values live in the config service. Don&apos;t hard-code
                  them in prod.json.
                </p>
                <p className={styles.traceLine}>
                  <span>edit</span>
                  <span>settings/payments.py → reads PAYMENTS_TIMEOUT</span>
                </p>
                <p className={styles.traceLine}>
                  <span>cleanup</span>
                  <span>removed hard-coded timeout from config/prod.json</span>
                </p>
                <p className={styles.traceLine}>
                  <span>tests</span>
                  <span className={styles.traceDone}>48 passed</span>
                </p>
              </div>
              <div className={styles.traceFoot} aria-hidden="true">
                <span>review · accepted as is</span>
                <span>0 blocker or major bugs</span>
              </div>
            </div>
            <figcaption>
              The edit brings a saved rule into the session, so the agent can
              correct the change before review.{" "}
              <a href="/projects/vault#use">See how The Vault helps</a>.
            </figcaption>
          </figure>
        </section>

        <section
          id="proof"
          className={styles.proof}
          aria-labelledby="proof-title"
        >
          <h2 id="proof-title" className={styles.label}>
            Measured, not claimed
          </h2>
          <div className={styles.statGrid}>
            <div className={styles.stat}>
              <p className={styles.statValue}>−65%</p>
              <p className={styles.statText}>
                Retrieval latency for a{" "}
                <span className={styles.highlight}>live agent</span>, with 100%
                identical answers.
              </p>
            </div>
            <div className={styles.stat}>
              <p className={styles.statValue}>47% less</p>
              <p className={styles.statText}>
                Cost per accepted change in the{" "}
                <span className={styles.highlight}>Opus study runs</span> with
                domain context: $7.79 down to $4.12.
              </p>
            </div>
            <div className={styles.stat}>
              <p className={styles.statValue}>9 → 0</p>
              <p className={styles.statText}>
                Blocker and major bugs in the{" "}
                <span className={styles.highlight}>Opus study runs</span>,
                without vs with domain context.
              </p>
            </div>
            <div className={styles.stat}>
              <p className={styles.statValue}>0 → 6 of 8</p>
              <p className={styles.statText}>
                Runs that followed the rule in a separate{" "}
                <span className={styles.highlight}>edit-hook trial</span> on two
                tasks.
              </p>
            </div>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="problem-title">
          <p className={styles.label}>The problem</p>
          <h2 id="problem-title">
            Four ways agents lose the context they need
          </h2>
          <p className={styles.sectionLede}>
            A capable model can still struggle when context arrives too late,
            arrives in excess, points to the wrong tool, or omits a decisive
            fact. Each failure suggests a different engineering fix.
          </p>
          <ul className={styles.problemList}>
            {problems.map((item) => (
              <li key={item.name}>
                <div>
                  <p className={styles.cardTag}>
                    {item.name} · {item.agent}
                  </p>
                  <p className={styles.cardProblem}>{item.problem}</p>
                </div>
                <div>
                  <h3>{item.fix}</h3>
                  <p className={styles.cardBody}>{item.body}</p>
                  <a className={styles.textLink} href={item.href}>
                    How it works <Next />
                  </a>
                </div>
                <p className={styles.cardProof}>{item.receipt}</p>
              </li>
            ))}
          </ul>
        </section>

        <section
          className={`${styles.section} ${styles.split}`}
          aria-labelledby="production-title"
        >
          <div>
            <p className={styles.label}>Production agents</p>
            <h2 id="production-title">
              The right context, at the right moment, at the right cost
            </h2>
            <p className={styles.sectionLede}>
              A customer-facing agent has a few seconds and a token budget per
              turn. I’m focused on the layer between the model and the systems
              it calls: how fast context arrives, how much of it the model
              carries, and how tools tell the model what they do.
            </p>
            <div className={styles.links}>
              <a href="/production-agents">
                Context for production agents <Next />
              </a>
            </div>
          </div>
          <ul className={styles.list}>
            <li>
              <p className={styles.listTitle}>Faster retrieval, same answers</p>
              <p className={styles.listBody}>
                65% lower latency at the median, with identical answers.
              </p>
            </li>
            <li>
              <p className={styles.listTitle}>Context bloat, taken apart</p>
              <p className={styles.listBody}>
                In a runaway token bill, over 99% of the first call’s context
                was conversation history the agent inherited, there before any
                tool ran.
              </p>
            </li>
            <li>
              <p className={styles.listTitle}>Measure before you cut</p>
              <p className={styles.listBody}>
                Forwarding full tool schemas looked expensive. Measured: 0% more
                input tokens.
              </p>
            </li>
            <li>
              <p className={styles.listTitle}>Tools the model can read</p>
              <p className={styles.listBody}>
                Output schemas on every tool, plus example questions that test
                whether an agent picks the right one.
              </p>
            </li>
          </ul>
        </section>

        <section
          className={`${styles.section} ${styles.split}`}
          aria-labelledby="coding-title"
        >
          <div>
            <p className={styles.label}>Coding agents</p>
            <h2 id="coding-title">
              Give a coding agent your team’s context, and it writes your team’s
              code
            </h2>
            <p className={styles.sectionLede}>
              Claude Code can program. It doesn’t know why your system is shaped
              the way it is, which decisions are settled, or which mistakes
              already hurt you. I built The Vault to tell it, and tested the
              difference with blind replays of real engineering work.
            </p>
            <ul className={styles.bulletList}>
              <li>
                <a href="/projects/vault#remember">A second brain.</a> Notes,
                decisions, and past work in one searchable place, every claim
                linked to its source.
              </li>
              <li>
                <a href="/projects/vault#learn">It learns from sessions.</a>{" "}
                Each night it pulls the decisions and lessons out of the day’s
                AI coding sessions.
              </li>
              <li>
                <a href="/projects/vault#deliver">
                  The right context at the right time.
                </a>{" "}
                A short map of standards and what’s active now when a session
                starts, and a team rule when the agent edits a file it covers.
              </li>
              <li>
                <a href="/projects/vault#approve">
                  It checks itself, and you approve what matters.
                </a>{" "}
                Low-risk pages update on their own. Standards and decisions wait
                for a person.
              </li>
            </ul>
            <div className={styles.links}>
              <a href="/coding-agents">
                Context for coding agents <Next />
              </a>
              <a href="/blog/proving-the-vaults-value">
                Proving the Vault’s value <Next />
              </a>
            </div>
          </div>
          <div className={styles.panel}>
            <p className={styles.panelLabel}>
              Opus with and without the Vault (24 runs each)
            </p>
            <div className={styles.statGrid}>
              <div className={styles.stat}>
                <p className={styles.statValue}>+45%</p>
                <p className={styles.statText}>accepted changes</p>
              </div>
              <div className={styles.stat}>
                <p className={styles.statValue}>9 → 0</p>
                <p className={styles.statText}>blocker and major bugs</p>
              </div>
              <div className={styles.stat}>
                <p className={styles.statValue}>−47%</p>
                <p className={styles.statText}>cost per accepted change</p>
              </div>
              <div className={styles.stat}>
                <p className={styles.statValue}>−29%</p>
                <p className={styles.statText}>time per change</p>
              </div>
            </div>
            <p className={styles.note}>
              Same model, same real work requests, blind judges.
            </p>
          </div>
        </section>

        <section className={styles.section} aria-labelledby="dogfooding-title">
          <p className={styles.label}>Dogfooding</p>
          <h2 id="dogfooding-title">
            I use AI to make AI better, and I check its work
          </h2>
          <div className={styles.cardGrid}>
            <article className={`${styles.card} ${styles.cardPlain}`}>
              <h3>Agents review agent code</h3>
              <p className={styles.cardBody}>
                Every change I push gets two fresh AI reviewers, never a fork of
                my own session, because a fork already agrees with me.
              </p>
            </article>
            <article className={`${styles.card} ${styles.cardPlain}`}>
              <h3>Blind judges, real review standards</h3>
              <p className={styles.cardBody}>
                My A/B tests grade agent changes with blind model judges,
                scorecards built from 1,277 real human review comments, and two
                ranking passes in different orders.
              </p>
            </article>
            <article className={`${styles.card} ${styles.cardPlain}`}>
              <h3>The model proposes, code decides</h3>
              <p className={styles.cardBody}>
                Models extract and judge. Plain code writes the files, checks
                every citation, and overrules an “approved” verdict when the
                build is red.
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
        </section>

        <section className={styles.section} aria-labelledby="writing-title">
          <p className={styles.label}>Writing</p>
          <h2 id="writing-title">
            Ideas about context, with the evidence behind them
          </h2>
          <div className={styles.writingList}>
            {featuredPosts.map((post) => (
              <article key={post.slug}>
                <time dateTime={post.date}>{formatDate(post.date)}</time>
                <div>
                  <h3>
                    <a href={`/blog/${post.slug}`}>{post.title}</a>
                  </h3>
                  <p>{post.description}</p>
                </div>
              </article>
            ))}
          </div>
          <div className={styles.links}>
            <a href="/blog">
              Browse all writing <Next />
            </a>
          </div>
        </section>

        <section
          id="projects"
          className={styles.section}
          aria-labelledby="projects-title"
        >
          <p className={styles.label}>Open source</p>
          <h2 id="projects-title">Context tools you can run</h2>
          <div className={styles.projectGrid}>
            <article
              className={`${styles.card} ${styles.cardBoxed} ${styles.projectFeatured}`}
            >
              <h3>The Vault</h3>
              <p className={styles.cardBody}>
                A second brain for my coding agents. It keeps what we learned,
                decided, and are building toward, and brings it to the agent
                when a decision comes up, so the agent can make the right call.
              </p>
              <div className={styles.cardLinks}>
                <a href="/projects/vault">
                  Explore The Vault <Next />
                </a>
                <a href="/blog/rules-at-the-edit">
                  Read Rules at the Edit <Next />
                </a>
              </div>
            </article>
            <article className={styles.card}>
              <h3>Billy’s AI Skills</h3>
              <p className={styles.cardBody}>
                Recursive Language Model plugins for Claude Code and Codex. An
                agent reasons over sources far bigger than its context window by
                sending focused questions over chunks, with budgets and dry
                runs.
              </p>
              <div className={styles.cardLinks}>
                <a
                  href="https://github.com/wbratz/billys-ai-skills"
                  target="_blank"
                  rel="noreferrer"
                >
                  Run the demo <Arrow />
                </a>
              </div>
            </article>
            <article className={styles.card}>
              <h3>Hugo</h3>
              <p className={styles.cardBody}>
                Context curation for people. A Slack assistant that ranks
                technical RSS with Claude and posts a short daily digest instead
                of a firehose.
              </p>
              <div className={styles.cardLinks}>
                <a
                  href="https://github.com/wbratz/hugo-slack-bot"
                  target="_blank"
                  rel="noreferrer"
                >
                  View the source <Arrow />
                </a>
              </div>
            </article>
          </div>
          <p className={styles.also}>
            Also:{" "}
            <a
              href="https://neverendingstorypointer.com"
              target="_blank"
              rel="noreferrer"
            >
              Neverending Story Pointer
            </a>
            , free planning poker, and{" "}
            <a
              href="https://howuniqueisaguid.com"
              target="_blank"
              rel="noreferrer"
            >
              How Unique Is a GUID?
            </a>
            , an interactive probability explainer.
          </p>
        </section>

        <div className={styles.contact}>
          <ContactCallout
            title="Building agents that need better context?"
            body="Ask me a question, compare notes, or invite me to talk it through with your team."
          />
        </div>
      </div>
    </Layout>
  );
}
