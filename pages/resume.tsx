import Head from "next/head";
import Layout from "../src/components/Layout";
import styles from "../styles/Resume.module.css";

const ExternalLink = ({ href, children }) => (
  <a href={href} target="_blank" rel="noreferrer">
    {children}
  </a>
);

export default function Resume() {
  return (
    <Layout>
      <Head>
        <title>William “Billy” Bratz | Senior AI &amp; Software Engineer</title>
        <meta
          name="description"
          content="Resume for William Bratz, a senior software engineer building the context and tool layer that production LLM agents run on."
        />
        <link rel="canonical" href="https://www.williambratz.com/resume" />
        <meta property="og:type" content="profile" />
        <meta property="og:url" content="https://www.williambratz.com/resume" />
        <meta
          property="og:title"
          content="William “Billy” Bratz | Senior Software Engineer"
        />
        <meta
          property="og:description"
          content="Senior software engineer building the context and tool layer that production LLM agents run on."
        />
        <meta name="twitter:card" content="summary" />
      </Head>

      <article className={styles.resume}>
        <header className={styles.hero}>
          <div>
            <p className={styles.eyebrow}>
              Senior Software Engineer · Tri-Cities, Tennessee
            </p>
            <h1>William “Billy” Bratz</h1>
            <p className={styles.intro}>
              Senior engineer with 11 years in distributed systems, building the
              context and tool layer that production LLM agents run on: context
              engineering, MCP servers and gateways, evals, and the latency and
              token cost of everything an agent is handed.
            </p>
          </div>

          <a
            className={styles.download}
            href="/WilliamBratz-resume.pdf"
            download
            aria-label="Download William Bratz’s resume as a PDF"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3v12m0 0 5-5m-5 5-5-5M5 21h14" />
            </svg>
            Download PDF
          </a>

          <nav className={styles.contact} aria-label="Resume contact links">
            <a href="mailto:WilliamBratz615@gmail.com">
              WilliamBratz615@gmail.com
            </a>
            <ExternalLink href="https://www.linkedin.com/in/williambratz">
              LinkedIn
            </ExternalLink>
            <ExternalLink href="https://github.com/wbratz">GitHub</ExternalLink>
            <ExternalLink href="https://www.williambratz.com">
              williambratz.com
            </ExternalLink>
          </nav>
        </header>

        <section className={styles.section}>
          <h2>Writing &amp; Open Source</h2>

          <div className={styles.role}>
            <div className={styles.roleHeading}>
              <div>
                <h3>The Vault</h3>
                <p>A context system for coding agents</p>
              </div>
              <p className={styles.meta}>
                <a href="https://www.williambratz.com/projects/vault">
                  Overview
                </a>{" "}
                ·{" "}
                <ExternalLink href="https://github.com/wbratz/vault-scaffold">
                  vault-scaffold
                </ExternalLink>
              </p>
            </div>
            <ul>
              <li>
                Built a context system that gives coding agents what the team
                knows at session start, and the matching rule at each edit.
                Published an open source starter. My former team runs its own,
                kept current by their Slack agent.
              </li>
              <li>
                Designed a blind A/B eval on replays of real engineering
                changes: Opus with the Vault produced 45% more accepted changes,
                zero blocker or major bugs (down from 9), and cost 47% less per
                accepted change.
              </li>
            </ul>
          </div>

          <dl className={`${styles.skills} ${styles.links}`}>
            <div>
              <dt>
                <a href="https://www.williambratz.com/blog">Essays</a>
              </dt>
              <dd>
                <a href="https://www.williambratz.com/blog/rules-at-the-edit">
                  Rules at the Edit
                </a>{" "}
                ·{" "}
                <a href="https://www.williambratz.com/blog/proving-the-vaults-value">
                  Proving the Vault’s Value
                </a>{" "}
                ·{" "}
                <a href="https://www.williambratz.com/blog/bridging-the-gap">
                  When the Map Starts Learning
                </a>
              </dd>
            </div>
            <div>
              <dt>Projects</dt>
              <dd>
                <ExternalLink href="https://github.com/wbratz/billys-ai-skills">
                  Billy’s AI Skills
                </ExternalLink>
                , Recursive Language Model plugins that let Claude Code and
                Codex work over sources too large for one context window ·{" "}
                <ExternalLink href="https://github.com/wbratz/hugo-slack-bot">
                  Hugo
                </ExternalLink>
                , a Slack reading assistant on Claude
              </dd>
            </div>
          </dl>
        </section>

        <section className={styles.section}>
          <h2>Experience</h2>

          <div className={styles.role}>
            <div className={styles.roleHeading}>
              <div>
                <h3>Carvana</h3>
                <p>Senior Software Engineer II</p>
              </div>
              <p className={styles.meta}>2020–Present · Remote</p>
            </div>

            <div className={styles.assignment}>
              <h4>LLM Platform, Conversational AI</h4>
              <p className={styles.assignmentMeta}>
                Jun 2026–Present · Python, FastAPI, FastMCP, Kafka, Redis,
                React, TypeScript, Kubernetes, Datadog
              </p>
              <p className={styles.assignmentContext}>
                Context, tools, and the MCP gateway behind the company’s
                customer-facing AI agents, in chat and voice.
              </p>
              <ul>
                <li>
                  Moved the agents’ customer-context preloading onto Kafka (1M
                  requests a week), with refresh on financing changes and burst
                  protection that kept agent p95 at 1.2 s (1.1 s baseline) in a
                  250-request test replay.
                </li>
                <li>
                  Cut median latency 65% in test (1.6 s to 555 ms), with
                  identical answers on 170 of 170 calls, on a knowledge search
                  tool the voice agent had avoided as too slow.
                </li>
                <li>
                  Fixed a tool that had told the agent “no deadline, no risk
                  flags” for three weeks after its data source broke: a failed
                  source now reads as unknown, never as none, and CI checks its
                  queries against upstream schemas.
                </li>
                <li>
                  Added a second vision provider for document reading in 16
                  days, switched on only after a shadow eval on 47k prod calls
                  (labels matched 97%): error rate halved (1.01% to 0.51%).
                </li>
              </ul>
            </div>

            <div className={styles.assignment}>
              <h4>Verifications &amp; Underwriting</h4>
              <p className={styles.assignmentMeta}>
                2020–Jun 2026 · .NET, Azure, Kafka, Kubernetes
              </p>
              <ul>
                <li>
                  Founded the team’s first MCP server and agent (2025) and the
                  company’s first Claude Code plugin marketplace.
                </li>
                <li>
                  Built an agent orchestrator that takes a ticket to reviewable
                  commits unattended, each stage with fresh context.
                </li>
              </ul>
            </div>
          </div>

          <div className={styles.role}>
            <div className={styles.roleHeading}>
              <div>
                <h3>
                  CoStar Group <span>(formerly STR)</span>
                </h3>
                <p>Software Engineer</p>
              </div>
              <p className={styles.meta}>2015–2020</p>
            </div>
            <ul>
              <li>
                Technical lead for Instant Insights: split a monolith into .NET
                microservices, built a React and Redux app.
              </li>
              <li>
                One of three engineers who brought STR’s hospitality data into
                CoStar Suite, over one million searches a day.
              </li>
            </ul>
          </div>
        </section>

        <section className={styles.section}>
          <h2>Skills</h2>
          <dl className={styles.skills}>
            <div>
              <dt>Languages</dt>
              <dd>Python, TypeScript, C#, SQL</dd>
            </div>
            <div>
              <dt>AI and agents</dt>
              <dd>
                Context engineering, MCP servers and gateways, evals, tool
                calling, RAG, Claude and OpenAI APIs
              </dd>
            </div>
            <div>
              <dt>Systems</dt>
              <dd>
                FastAPI, React, .NET, Kafka, Redis, Kubernetes, Azure, AWS,
                Datadog, OpenTelemetry
              </dd>
            </div>
          </dl>
        </section>

        <section className={styles.section}>
          <h2>Education</h2>
          <div className={styles.education}>
            <div>
              <h3>Arizona State University</h3>
              <p>B.S. Software Engineering · In progress</p>
            </div>
            <div>
              <h3>Volunteer State Community College</h3>
              <p>A.A.S. Computer Programming · 2022</p>
              <p className={styles.subtle}>Phi Theta Kappa · Dean’s List</p>
            </div>
          </div>
        </section>
      </article>
    </Layout>
  );
}
