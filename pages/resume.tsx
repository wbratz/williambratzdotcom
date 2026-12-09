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
                Built a context system that hands coding agents what the team
                knows at session start, and the matching rule when they edit a
                file it covers. Published an open source starter, and my former
                team runs its own.
              </li>
              <li>
                In blind A/B replays of real engineering changes, Opus with the
                Vault produced 45% more accepted changes, zero blocker or major
                bugs (down from 9), and cost 47% less per accepted change.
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
                , Claude Code and Codex plugins ·{" "}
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
                Jun 2026–Present · Python, FastAPI, FastMCP, React, TypeScript,
                Kubernetes, Datadog
              </p>
              <p className={styles.assignmentContext}>
                Context, tools, and the MCP gateway behind the company’s
                customer-facing AI agents, in chat and voice.
              </p>
              <ul>
                <li>
                  Cut median retrieval latency 65% (1.6 s to 555 ms) with
                  identical answers on 170 of 170 calls.
                </li>
                <li>
                  Led a second-provider rollout for document reading in 16 days:
                  error rate halved (1.01% to 0.51%).
                </li>
                <li>
                  Traced a runaway token bill: over 99% of the first call’s
                  context was conversation history, not tool output.
                </li>
                <li>
                  Built routing tests for all 60 MCP tools, and argument repair
                  that recovers about 9% of failed tool calls.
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
                  Founded the team’s first MCP server and the company’s first
                  Claude Code plugin marketplace.
                </li>
                <li>
                  Built a pipeline that turns tickets into reviewable commits:
                  about 20 commits in one 10.6-hour unsupervised run.
                </li>
                <li>
                  Architected a fraud-analysis service for sixfold growth, and
                  led the team’s move to secretless workload identity.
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
                MCP servers and gateways, evals, tool calling, RAG, Claude Code
                plugins, Claude and OpenAI APIs
              </dd>
            </div>
            <div>
              <dt>Systems</dt>
              <dd>
                FastAPI, React, .NET, Kafka, Kubernetes, Azure, AWS, Datadog,
                OpenTelemetry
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
