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
                Designed and built a context system that gives coding agents the
                right information for each decision: what the team learned,
                decided, and is building toward, delivered at session start and
                at the moment the agent edits a file a rule covers.
              </li>
              <li>
                In blind A/B replays of real engineering changes, Opus with the
                Vault produced 45% more accepted changes, zero blocker or major
                bugs (down from 9), and cost 47% less per accepted change. Rules
                delivered at the edit took compliance from 0 of 8 runs to 6 of
                8.
              </li>
              <li>
                Published an open source starter. My former team adopted the
                pattern and runs its own shared vault.
              </li>
            </ul>
          </div>

          <div className={`${styles.features} ${styles.featuresAfterRole}`}>
            <div>
              <h3>
                <a href="https://www.williambratz.com/blog">Essays</a>
              </h3>
              <p>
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
                . I built the site on Astro, React, and TypeScript on Cloudflare
                Workers, with a public{" "}
                <a href="https://www.williambratz.com/ask">Q&amp;A assistant</a>{" "}
                and an MCP search endpoint over the published pages.
              </p>
            </div>
            <div>
              <h3>
                <ExternalLink href="https://github.com/wbratz/billys-ai-skills">
                  Billy’s AI Skills
                </ExternalLink>
              </h3>
              <p>
                Plugins for Claude Code and OpenAI Codex that reason over
                sources far larger than the context window, with budgets, dry
                runs, and a public demo.
              </p>
            </div>
            <div>
              <h3>Side projects</h3>
              <p>
                <ExternalLink href="https://github.com/wbratz/hugo-slack-bot">
                  Hugo
                </ExternalLink>
                , a Slack reading assistant on Claude ·{" "}
                <ExternalLink href="https://neverendingstorypointer.com">
                  Neverending Story Pointer
                </ExternalLink>{" "}
                ·{" "}
                <ExternalLink href="https://howuniqueisaguid.com">
                  How Unique Is a GUID?
                </ExternalLink>{" "}
                · contributions to RestSharp and NUnit.
              </p>
            </div>
          </div>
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
                  Cut median retrieval latency 65% (1.6 s to 555 ms) and p90 63%
                  with identical answers on 170 of 170 calls, bringing knowledge
                  search inside the voice agent’s latency budget.
                </li>
                <li>
                  Designed priority lanes and a cross-pod in-flight limiter for
                  context preloading, so background loading can’t crowd out a
                  live customer conversation.
                </li>
                <li>
                  Led a second-provider rollout for a document-reading service
                  that 6 services call tens of thousands of times a week: spike
                  to production in 16 days, error rate halved (1.01% to 0.51%),
                  one-minute rollback with no restart.
                </li>
                <li>
                  Traced a runaway token bill to its root cause: over 99% of the
                  first call’s context was inherited conversation history, not
                  tool output. Proved with an A/B test that full tool output
                  schemas cost 0% extra input tokens, so the team kept them.
                </li>
                <li>
                  Built provable argument repair for agent tool calls. About 9%
                  of failed calls now recover on their own, with no risk of a
                  wrong answer.
                </li>
                <li>
                  Designed and shipped routing fixtures for all 60 tools on our
                  MCP server, 2–5 example questions each, so tool, prompt, and
                  model changes can be checked for routing regressions.
                </li>
                <li>
                  Shipped React and TypeScript features in the gateway’s admin
                  dashboard: one page per tool, example-question review and
                  editing, and context-loading configuration.
                </li>
                <li>
                  Root-caused a production alert storm five hops downstream,
                  outside the team’s services, and wrote the runbook the same
                  day. The diagnosis stopped an unneeded pod recycle and
                  release. Found six silent failures across services, tests, and
                  CI.
                </li>
                <li>
                  Caught a flaw that would have invalidated a model-migration
                  split test: one traffic lane had silently dropped to zero.
                  Measured correctly, responses ran 36% longer, not shorter.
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
                  Founded the team’s first MCP server and agent orchestrator,
                  the foundation for its later agent work.
                </li>
                <li>
                  Founded the company’s first Claude Code plugin marketplace, a
                  week ahead of the org-wide one.
                </li>
                <li>
                  Built an autonomous delivery pipeline that turns tickets into
                  reviewable commits. One unsupervised run shipped about 20
                  commits in 10.6 hours.
                </li>
                <li>
                  Architected a fraud-analysis service from spike to production
                  for sixfold growth: 13 architecture decision records, a C4
                  model, and 5 runbooks.
                </li>
                <li>
                  Led the team’s move to secretless workload identity and wrote
                  the ~1,000-line migration playbook for the services that
                  follow.
                </li>
                <li>
                  Cut a customer-advocate document task by more than 80%, and
                  delivered an OCR proof of concept in three days.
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
                Technical lead for Instant Insights: split monolithic services
                into .NET microservices and built a React and Redux analytics
                app.
              </li>
              <li>
                One of three engineers who brought STR’s hospitality data into
                CoStar Suite (over one million searches a day). Built a report
                platform on AWS Lambda and Step Functions.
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
                plugins and skills, OpenAI and Anthropic APIs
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
