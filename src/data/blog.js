export const BLOG_CATEGORIES = {
  ai: {
    label: "Artificial Intelligence",
    accent: "#6366f1",
    gradient: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
  },
  engineering: {
    label: "Engineering",
    accent: "#0ea5e9",
    gradient: "linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%)",
  },
  marketing: {
    label: "Marketing",
    accent: "#f43f5e",
    gradient: "linear-gradient(135deg, #f43f5e 0%, #ec4899 100%)",
  },
  productivity: {
    label: "Productivity",
    accent: "#10b981",
    gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
  },
  guides: {
    label: "Guides",
    accent: "#f59e0b",
    gradient: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
  },
  finance: {
    label: "Finance",
    accent: "#8b5cf6",
    gradient: "linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)",
  },
};

export const BLOG_AUTHORS = {
  "ourinc-team": {
    id: "ourinc-team",
    name: "OurInc Team",
    initials: "OI",
    bio: "The OurInc editorial team writes about AI productivity, engineering best practices, and how teams can leverage AI Skills to do their best work faster.",
    color: "#6366f1",
  },
};

export const BLOG_POSTS = [
  {
    id: "1",
    slug: "how-to-build-a-marketing-machine-with-ai-skills",
    title: "How to Build a Marketing Machine with AI Skills",
    excerpt:
      "Discover how marketing teams are using AI Skills to automate content pipelines, run competitor analyses, and ship campaigns in days instead of weeks.",
    content: `## The New Marketing Stack Is AI-First

Marketing used to mean juggling a dozen tools, briefing agencies, and waiting weeks to see results. Today, the most effective marketing teams look more like small software shops — they encode their best processes into AI Skills and let those skills do the heavy lifting.

This isn't about replacing marketers. It's about removing the parts of the job that drain energy without producing value: reformatting briefs, adapting copy for different channels, pulling together competitive intel before a launch. With AI Skills, all of that becomes a prompt.

## What an AI Skill Actually Is

An AI Skill is a structured, reusable prompt template that combines your domain knowledge with a capable model. Think of it as the difference between asking a contractor to "build something" versus handing them a set of blueprints drawn by your best architect.

A good marketing skill includes:

- **Context** — who your brand is, what tone you use, who your audience is
- **Task definition** — what the model should produce and in what format
- **Constraints** — what to avoid, length limits, channel-specific rules
- **Examples** — a few shots of great output so the model knows what "great" looks like

\`\`\`
SKILL: Campaign Brief Generator
INPUT: product name, launch date, target segment, core value prop
OUTPUT: 1-page campaign brief with positioning statement, key messages (x3), channel recommendations, success metrics
TONE: confident, data-informed, jargon-free
AVOID: superlatives, passive voice, unsubstantiated claims
\`\`\`

## Building Your Marketing Machine

### Step 1 — Audit Your Repetitive Work

Spend one week logging every marketing task that takes more than 30 minutes and follows a recognizable pattern. You will almost certainly find the same culprits: campaign briefs, blog outlines, social adaptations, email sequences, and competitor summaries.

### Step 2 — Pick Your Highest-ROI Skill First

Not all repetitive tasks are worth automating. Prioritize skills that unblock other work. A campaign brief generator, for example, unblocks copywriters, designers, and paid media buyers. Build that one first.

### Step 3 — Write the Skill with Your Best Marketer

The quality of an AI Skill is determined by the quality of the knowledge baked into it. Sit down with whoever does the task best, record how they think through it, and encode that thinking into the skill template.

### Step 4 — Test, Calibrate, Ship

Run the skill against five real examples from your history. Compare the output to what was actually shipped. Adjust the context and constraints until you consistently hit 80%+ usable on the first pass.

> "We cut our campaign brief cycle from two weeks to two hours. The skill doesn't replace the strategist — it gives the strategist leverage." — Growth team lead at a Series B SaaS company

## Common Mistakes to Avoid

- **Being too vague with context.** "Write marketing copy" produces generic output. "Write a 60-word Instagram caption for a B2B SaaS tool targeting HR directors who hate manual reporting" produces something you can actually use.
- **Skipping examples.** Few-shot prompting is one of the most reliable ways to improve output quality. Include two or three examples of ideal output.
- **Treating the first version as final.** Skills improve with use. Build in a review cycle every 30 days.

## The Compounding Effect

The real power of a marketing machine built on AI Skills is compounding. Each skill you build makes the next one easier. Shared vocabulary, standard formats, and reusable context blocks accumulate into an institutional knowledge base that new team members can tap from day one.

Start with one skill this week. Run it on real work. Iterate. Then build the next one.

The teams winning in 2026 aren't the ones with the biggest budgets. They're the ones who encoded their expertise first.
`,
    author: "ourinc-team",
    category: "marketing",
    tags: ["ai skills", "marketing automation", "content", "campaigns", "productivity"],
    publishedAt: "2026-04-20T09:00:00.000Z",
    readingTime: 8,
    featured: true,
  },
  {
    id: "2",
    slug: "claude-code-mcp-the-complete-developer-setup",
    title: "Claude Code + MCP: The Complete Developer Setup",
    excerpt:
      "A step-by-step guide to configuring Claude Code with the Model Context Protocol so your AI assistant can read your codebase, query your database, and call your APIs.",
    content: `## Why MCP Changes Everything for Developers

Claude Code is already a capable coding assistant out of the box. But when you connect it to the Model Context Protocol (MCP), it transforms from a smart autocomplete into a genuine engineering collaborator — one that can inspect your running database, browse your file system, call internal APIs, and reason across your entire stack.

This guide walks you through a complete developer setup from scratch.

## Prerequisites

Before you start, make sure you have:

- Node.js 20 or higher
- Claude Code installed (\`npm install -g @anthropic-ai/claude-code\`)
- A working project (any language/framework)
- An Anthropic API key in your environment as \`ANTHROPIC_API_KEY\`

## Step 1 — Install the MCP CLI

\`\`\`bash
npm install -g @modelcontextprotocol/cli
mcp --version  # should print 0.9.x or higher
\`\`\`

## Step 2 — Create Your MCP Config File

MCP servers are defined in a JSON config file. Create \`.mcp/config.json\` at your project root:

\`\`\`json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "./src"]
    },
    "postgres": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres"],
      "env": {
        "DATABASE_URL": "postgresql://localhost:5432/mydb"
      }
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_TOKEN": "\${GITHUB_TOKEN}"
      }
    }
  }
}
\`\`\`

## Step 3 — Launch Claude Code with MCP

\`\`\`bash
claude-code --mcp-config .mcp/config.json
\`\`\`

Claude Code will connect to each configured server on startup. You will see a confirmation line for each successful connection.

## Step 4 — Verify the Setup

Inside Claude Code, run:

\`\`\`
/mcp status
\`\`\`

You should see a table listing each server, its status (connected/disconnected), and the tools it exposes.

## Real-World Use Cases

### Codebase-Aware Refactoring

Once the filesystem server is connected, Claude can read your actual source files before suggesting changes. Instead of hallucinating function signatures, it reads the real ones.

### Database-Informed Queries

With the Postgres server connected:

> "Write a migration to add a \`deleted_at\` column to the \`users\` table. Check the existing schema first."

Claude will inspect your live schema, then write a migration that matches your existing conventions.

### Cross-Repo Context

The GitHub server lets Claude browse issues, PRs, and code across multiple repositories — useful when you're coordinating a change that spans services.

## Security Considerations

- **Scope filesystem access narrowly.** Point the filesystem server at \`./src\`, not \`/\`.
- **Use read-only DB credentials** for the database server unless you explicitly need writes.
- **Never commit secrets** in your MCP config. Use environment variable interpolation (\`\${VAR_NAME}\`) as shown above.

> MCP is a trust boundary. Only connect servers you control to Claude Code sessions that have access to production credentials.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| Server shows "disconnected" | Missing dependency | Run \`npx -y <server-package>\` manually to check for errors |
| Claude ignores MCP context | Config path wrong | Use an absolute path with \`--mcp-config\` |
| DB server crashes | Wrong connection string | Test \`DATABASE_URL\` with \`psql\` directly |

The payoff for a 20-minute setup is an AI pair programmer that actually knows your codebase. It is worth the effort.
`,
    author: "ourinc-team",
    category: "engineering",
    tags: ["claude code", "mcp", "developer tools", "ai", "setup"],
    publishedAt: "2026-04-15T10:00:00.000Z",
    readingTime: 6,
    featured: false,
  },
  {
    id: "3",
    slug: "ai-assisted-legal-review-speed-without-losing-control",
    title: "AI-Assisted Legal Review: Speed Without Losing Control",
    excerpt:
      "How in-house legal teams and operations leads are using AI Skills to speed up contract review cycles without increasing risk — and where the guardrails need to go.",
    content: `## The Contract Review Bottleneck

Every growing company hits the same wall: the legal queue backs up, deal velocity slows, and everyone starts trying to route around the lawyers. It's not that the lawyers are slow — it's that the volume of contracts requiring review grows faster than headcount ever can.

AI-assisted legal review doesn't solve this by replacing lawyers. It solves it by handling the 70% of review work that is genuinely mechanical: checking for missing clauses, flagging non-standard terms, surfacing governing law and jurisdiction issues, and formatting redlines.

## What AI Can and Cannot Do in Legal Review

### What AI Does Well

- **Clause identification** — "Does this agreement include a limitation of liability clause? What is the cap?"
- **Deviation flagging** — comparing a contract against your standard template and calling out deviations
- **Summarization** — producing a one-page executive summary of a 40-page master services agreement
- **Risk tagging** — highlighting terms that your legal team has flagged as high-risk (auto-renewal, uncapped indemnity, IP assignment)
- **Jurisdiction checks** — confirming that governing law and dispute resolution clauses are present and match your preferred defaults

### What AI Should Not Do Unsupervised

- Make final legal judgments on novel or high-stakes clauses
- Negotiate on your behalf
- Advise on regulatory compliance in unfamiliar jurisdictions
- Replace counsel on M&A, financing, or litigation matters

> "AI is a great first reader. It is never the last one." — General counsel at a 200-person tech company

## Building a Legal Review Skill

A well-designed AI Skill for contract review looks like this:

\`\`\`
SKILL: MSA First Review
INPUT: Contract text (paste or upload)
OUTPUT:
  1. Contract type and parties
  2. Key commercial terms (term, payment, auto-renewal)
  3. Deviations from standard template (list each clause, flag severity: LOW / MEDIUM / HIGH)
  4. Missing required clauses (list)
  5. Recommended next steps

STANDARD TEMPLATE CONTEXT: [embed your standard MSA terms here]
HIGH-RISK TERMS TO FLAG: uncapped indemnity, IP ownership assignment, exclusivity,
  governing law outside preferred jurisdictions, liquidated damages
\`\`\`

## Workflow Integration

### Stage 1 — Intake and Triage

When a contract lands, run the review skill immediately. The output tells you within two minutes whether this is:

- **Green** — standard terms, minor deviations, can go to signature with a light human check
- **Yellow** — notable deviations, needs legal review but no showstoppers
- **Red** — high-risk terms or missing essentials, requires full legal attention

### Stage 2 — Redline Generation

For yellow-flag contracts, use a redline skill that takes the deviations list and drafts suggested language changes based on your standard positions.

### Stage 3 — Human Review

Legal reviews the AI output, not the raw contract. This alone cuts review time by 40-60% because the lawyer is reacting and deciding rather than reading and cataloguing.

## Guardrails You Must Have

1. **Human sign-off is mandatory.** No contract should go out with only AI review. The skill is a first reader, not a final approver.
2. **Version your skills.** When your standard terms change, update the skill and version it. Keep old versions for auditing past reviews.
3. **Log all AI-assisted reviews.** Maintain a record of which contracts were reviewed with AI assistance and which skill version was used.
4. **Restrict access to sensitive contracts.** NDAs with acquisition targets, term sheets, and litigation-related documents should bypass the AI review workflow entirely.

## The ROI Case

A mid-size operations team running 50 contracts per month, each taking an average of 90 minutes to first-review, can reduce that to 30-35 minutes with AI assistance. At a fully-loaded cost of $120/hour for a senior ops or legal role, that's roughly $55,000 per year in recaptured capacity — on a workflow that takes a week to build.

Speed without control is liability. Control without speed is a bottleneck. AI-assisted review, done right, gives you both.
`,
    author: "ourinc-team",
    category: "guides",
    tags: ["legal", "contract review", "ai skills", "operations", "risk"],
    publishedAt: "2026-04-10T08:30:00.000Z",
    readingTime: 7,
    featured: false,
  },
  {
    id: "4",
    slug: "10-engineering-tasks-ai-can-handle-in-seconds",
    title: "10 Engineering Tasks AI Can Handle in Seconds",
    excerpt:
      "From writing database migrations to generating test cases, here are 10 engineering tasks where AI pays back your investment in the first five minutes.",
    content: `## Stop Doing These by Hand

Not every engineering task requires deep thinking. A substantial portion of the average engineer's day is occupied by tasks that are tedious, pattern-based, and frankly beneath the cognitive level of anyone who can design a distributed system.

Here are ten tasks where AI earns its keep immediately — no setup required beyond a capable model and a clear prompt.

## 1. Writing Database Migrations

Describe the schema change you need and the existing table structure. Get a migration file back, complete with up and down functions, in seconds.

\`\`\`sql
-- Generated migration: add stripe_customer_id to users
ALTER TABLE users ADD COLUMN stripe_customer_id VARCHAR(255);
CREATE INDEX idx_users_stripe_customer_id ON users(stripe_customer_id);
\`\`\`

## 2. Generating Unit Test Scaffolding

Paste a function signature and its docstring. Get a complete test file with happy path, edge cases, and error cases stubbed out and ready to fill in.

## 3. Writing OpenAPI / Swagger Specs

Give the model a list of endpoints with their expected inputs and outputs. It returns a valid OpenAPI 3.0 YAML spec that you can drop straight into your docs toolchain.

## 4. Converting Between Data Formats

JSON to CSV, CSV to SQL inserts, XML to JSON, Protobuf to TypeScript interfaces — any format conversion that follows a deterministic mapping is instant with AI.

## 5. Explaining Unfamiliar Code

Paste a gnarly block of legacy code and ask: "Explain what this does, line by line, and flag any potential bugs." This is especially useful during onboarding or when inheriting a codebase.

## 6. Writing Regex Patterns

Describe the pattern in plain English. Get a regex back with an explanation of each component and test cases.

\`\`\`javascript
// Match ISO 8601 dates (YYYY-MM-DD)
const isoDate = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
\`\`\`

## 7. Drafting Error Messages

Good error messages are specific, actionable, and non-technical for end users. AI is very good at taking a technical error condition and producing a user-facing message that is all three.

## 8. Writing Commit Messages and PR Descriptions

Paste a diff. Get a structured commit message and a PR description with context, what changed, and how to test it.

## 9. Generating Seed Data

Need realistic-looking test data for local development? Describe the schema and constraints, get back 50 rows of seed data as SQL inserts or JSON fixtures.

## 10. Documenting Functions and Modules

Paste a function. Get a JSDoc, docstring, or inline comment block back that accurately describes parameters, return values, and side effects.

## A Note on Verification

None of these outputs should go straight to production without review. AI makes mistakes — especially with edge cases in migrations and regex patterns. The value is in the 80% speedup on the first draft, not in eliminating human judgment.

> Treat AI output the same way you treat a pull request from a smart junior engineer: read it, test it, and merge it when it's right.

## Getting Started

Pick the task from this list that costs you the most time this week. Write a prompt. Run it on three real examples from your codebase. Measure the time saved. Then pick the next one.

The cumulative effect across a 10-person engineering team is easily measured in weeks of recovered capacity per quarter.
`,
    author: "ourinc-team",
    category: "engineering",
    tags: ["engineering", "ai tools", "productivity", "developer experience", "automation"],
    publishedAt: "2026-04-05T11:00:00.000Z",
    readingTime: 5,
    featured: false,
  },
  {
    id: "5",
    slug: "writing-better-how-ai-skills-elevate-your-content",
    title: "Writing Better: How AI Skills Elevate Your Content",
    excerpt:
      "AI doesn't replace good writing — it removes the barriers that prevent good writing from happening in the first place. Here's how to use AI Skills to write with more clarity, speed, and confidence.",
    content: `## The Writing Problem Is Not What You Think

Most people assume they have a writing problem when what they actually have is a thinking problem. They stare at a blank document not because they lack the ability to write, but because they haven't finished thinking through what they want to say.

AI Skills, used well, solve the thinking problem first — and the writing flows from there.

## Stage 1 — Idea Sharpening

Before you write a word, use an AI Skill to sharpen your idea. A good sharpening prompt looks like this:

\`\`\`
I want to write a piece about [topic]. My main argument is [argument].
My audience is [audience description].

Ask me three clarifying questions that will make this argument sharper
and the piece more useful to my audience.
\`\`\`

The questions the model asks will reveal assumptions you haven't examined and angles you haven't considered. Half the time, answering those questions is all the outline you need.

## Stage 2 — Structural Scaffolding

Once your thinking is clear, use a structure skill to get a draft outline:

- Headline options (3 variations: direct, curiosity-driven, benefit-led)
- Subheading structure
- One-sentence summary of each section
- Suggested supporting evidence or examples for each section

This is the skeleton. You add the muscle and the voice.

## Stage 3 — First Draft Acceleration

The hardest part of a first draft is the first paragraph. Use AI to unblock it:

> "Write three different opening paragraphs for a piece titled '[your title]'. One should open with a bold claim, one with a concrete story, and one with a counterintuitive observation."

Pick the one that feels closest to your voice, rewrite it until it sounds like you, and keep going.

## Stage 4 — Editing and Clarity

After you have a complete draft, use an editing skill:

\`\`\`
Review this draft for:
1. Sentences that are longer than they need to be
2. Jargon that could be replaced with plain language
3. Claims that need supporting evidence
4. Sections where the logic doesn't flow clearly

Return a bulleted list of suggested edits, not a rewritten draft.
\`\`\`

The key here is asking for suggestions, not a rewrite. You keep your voice. The AI improves the craft.

## What Good AI-Assisted Writing Looks Like

- The thinking is yours
- The structure was co-developed
- The first draft was accelerated
- The edits were AI-suggested, human-applied
- The voice is entirely yours

What it does not look like: pasting a prompt and publishing the output. That produces content that reads like content — technically correct, structurally sound, and completely forgettable.

> "AI is a great editor. It's a terrible author. Keep those roles straight."

## Building a Personal Writing System

The writers getting the most from AI Skills are the ones who have built a personal system — a small library of prompts they return to for every piece they write. Idea sharpening, structure, opening paragraphs, editing, headline generation, social adaptation.

Each skill takes 30 minutes to build and saves 30 minutes every time you write. After 20 pieces, the investment has paid for itself ten times over.

Start with the skill that solves your biggest writing bottleneck. For most people, that's the blank page. Build the opening paragraph skill first.
`,
    author: "ourinc-team",
    category: "productivity",
    tags: ["writing", "content", "ai skills", "productivity", "creativity"],
    publishedAt: "2026-03-28T09:00:00.000Z",
    readingTime: 6,
    featured: false,
  },
  {
    id: "6",
    slug: "finance-automation-running-reports-without-the-drudgery",
    title: "Finance Automation: Running Reports Without the Drudgery",
    excerpt:
      "Finance teams spend up to 40% of their time on report assembly and data reconciliation. AI Skills can reclaim most of that time — here's a practical playbook.",
    content: `## The Hidden Cost of Financial Reporting

Ask any finance professional what they actually do all week and you'll hear a familiar list: pulling data from three different systems, reconciling discrepancies, reformatting exports into the board deck template, writing the same variance commentary for the fourth month in a row.

This is not the work that finance was hired to do. It's the work that prevents finance from doing the job it was hired to do.

AI Skills, combined with lightweight automation, can eliminate the majority of this drudgery.

## The Finance Automation Stack

A practical finance automation stack for a 50-200 person company looks like this:

| Layer | Tool | Purpose |
|---|---|---|
| Data extraction | Scheduled exports from ERP/accounting | Raw data in CSV/JSON |
| Data prep | Python or dbt | Clean, structured tables |
| AI skills | OurInc or similar | Narrative generation, variance analysis |
| Output | Google Slides / Notion / PDF | Board-ready deliverable |

You don't need to automate all of it at once. Start with the AI layer — it delivers value immediately even when the data prep is still manual.

## Skill 1 — Monthly Variance Commentary

This is the most universally hated finance task. Every month, the same structure: actuals vs. budget, explain the variances, flag the outliers.

\`\`\`
SKILL: Monthly Variance Commentary
INPUT:
  - Table of actuals vs budget by cost center (paste CSV)
  - Prior month comparison (paste CSV)
  - Company context: [company stage, headcount, any known one-time items]

OUTPUT:
  - Executive summary (3 sentences max)
  - Top 5 variance drivers with explanations
  - Items requiring board attention (flagged)
  - Recommended talking points for CFO

TONE: precise, non-defensive, forward-looking
AVOID: passive voice, unnecessary qualifiers, blaming specific teams
\`\`\`

## Skill 2 — Cash Flow Narrative

\`\`\`
SKILL: Cash Flow Narrative
INPUT: Cash flow statement for current and prior period
OUTPUT:
  - Operating cash flow summary
  - Key working capital movements
  - Runway calculation at current burn (if applicable)
  - Three-sentence forward-looking commentary
\`\`\`

## Skill 3 — Budget vs. Actuals Anomaly Detection

Rather than having a human scan hundreds of line items, this skill does the first pass:

\`\`\`
Review this budget vs. actuals table. Flag any line item where:
- Variance exceeds 15% AND $10,000
- The explanation is not obvious from the account name
- The trend has worsened for two consecutive months

For each flagged item, provide: account name, variance %, variance $,
and a one-line hypothesis for the cause.
\`\`\`

## Building the Board Deck Narrative

The board deck is the highest-leverage place to apply AI in the finance workflow. The structure is always the same: financial summary, key metrics, variance commentary, forward look.

Once you have a template skill that knows your board's preferences — how much detail they want, which metrics they track, what tone the CEO uses — assembling the narrative section drops from 4 hours to 45 minutes.

> "The numbers don't change. The commentary used to take our FP&A analyst a full day. Now it takes an hour. She spends the rest of the time on analysis we never had time for before." — VP Finance, Series C company

## What Not to Automate

- **Audit-sensitive calculations.** AI should never be the source of record for any number that goes into a financial statement.
- **Tax and compliance filings.** These require human sign-off and documented review trails.
- **Sensitive personnel cost data.** Be mindful of what data you paste into AI systems. Use anonymized or aggregated data where possible.

## Getting Started This Week

1. Take your most recent monthly variance commentary.
2. Build a skill that could have produced the first draft of it.
3. Test it on last month's data.
4. Compare the output to what you actually wrote.
5. Refine until you're at 80% usable on the first pass.

The drudgery doesn't disappear overnight. But it shrinks by half in week one.
`,
    author: "ourinc-team",
    category: "finance",
    tags: ["finance", "automation", "reporting", "ai skills", "fp&a"],
    publishedAt: "2026-03-15T10:00:00.000Z",
    readingTime: 7,
    featured: false,
  },
  {
    id: "7",
    slug: "product-discovery-in-half-the-time-with-ai",
    title: "Product Discovery in Half the Time with AI",
    excerpt:
      "Product discovery is the most time-intensive part of building software. AI Skills can compress the research, synthesis, and prioritization phases without sacrificing quality.",
    content: `## Why Discovery Takes So Long

Product discovery is fundamentally a research and synthesis problem. You gather signals from users, competitors, support tickets, sales calls, and market trends — then you synthesize those signals into a prioritized set of bets. The gathering is often fast. The synthesis is almost always slow.

AI Skills compress the synthesis phase dramatically.

## The Discovery Workflow, AI-Enhanced

### Phase 1 — Signal Gathering (unchanged)

User interviews, support ticket reviews, sales call summaries, NPS verbatims, competitive teardowns. This phase still requires human judgment and relationship. AI doesn't replace it.

### Phase 2 — Synthesis (10x faster with AI)

This is where AI earns its place in the discovery workflow.

**Thematic clustering from user interviews:**

\`\`\`
I have notes from 12 user interviews. Each interview covered pain points
with our current onboarding flow.

Cluster these notes into 4-6 themes. For each theme:
- Theme name (plain language)
- How many interviews mentioned it
- The strongest quote that represents it
- Severity (blocking / annoying / minor)

[paste interview notes]
\`\`\`

**Opportunity scoring:**

\`\`\`
Review this list of potential features. For each one, score it on:
- Frequency: how often do users ask for this? (1-5)
- Severity: how much does the absence hurt them? (1-5)
- Strategic fit: does this align with where we're going? (1-5)
- Confidence: how well do we understand the solution space? (1-5)

Return a ranked list with total scores and a one-line rationale.
[paste feature list]
\`\`\`

### Phase 3 — Problem Framing

The most valuable thing a PM can do after synthesis is write a clear problem statement. AI is excellent at stress-testing yours:

\`\`\`
Here is my problem statement: [your statement]

Challenge it by:
1. Identifying any assumptions baked into the framing
2. Suggesting an alternative framing that might lead to different solutions
3. Pointing out what's missing (which user? which context? which metric?)
\`\`\`

## Competitive Analysis in an Afternoon

A thorough competitive analysis used to take a week. With AI, you can get to 80% in an afternoon.

The workflow:

1. Pull product pages, G2/Capterra reviews, job postings, and blog posts from each competitor
2. Paste them into a synthesis skill that produces: positioning summary, feature comparison, apparent strategic direction, and gaps
3. Use a gap analysis skill to identify where your competitors are consistently weak or silent

> You won't get the depth of a primary research project. But you'll get enough to make a decision — which is usually all you needed.

## Writing Better PRDs, Faster

Once you have your discovery synthesis, a PRD skill can give you a first draft in 20 minutes:

\`\`\`
SKILL: PRD First Draft
INPUT: Problem statement, target user, success metrics, constraints
OUTPUT:
  - Background and context
  - Problem statement (refined)
  - Proposed solution (brief)
  - Success metrics (SMART format)
  - Out of scope
  - Open questions
  - Appendix: research summary
\`\`\`

The first draft is never the final PRD. But it's always better than a blank page.

## The Compounding Effect on Teams

The most significant impact of AI-assisted discovery is not individual speed — it's team alignment. When synthesis is documented in a consistent format, when problem statements are structured, when opportunity scores are explicit, the team spends less time re-litigating discovery and more time building.

Discovery debt — the accumulated confusion about why you're building what you're building — is expensive. AI Skills help you stay current.
`,
    author: "ourinc-team",
    category: "productivity",
    tags: ["product management", "discovery", "ai skills", "ux research", "prioritization"],
    publishedAt: "2026-02-20T09:00:00.000Z",
    readingTime: 5,
    featured: false,
  },
  {
    id: "8",
    slug: "the-skill-standard-how-ourinc-encodes-expert-knowledge",
    title: "The Skill Standard: How OurInc Encodes Expert Knowledge",
    excerpt:
      "Behind every great AI Skill is a structured approach to capturing expert knowledge. Here's how OurInc thinks about skill architecture — and why the standard matters.",
    content: `## Knowledge Is the Bottleneck

The limiting factor in AI adoption is not the models. The models are excellent. The limiting factor is knowledge — specifically, the difficulty of translating hard-won human expertise into a form that a model can reliably apply.

Most teams approach this by writing prompts. Some prompts are great. Most are mediocre. The difference between a prompt that works 40% of the time and one that works 85% of the time is almost entirely in how well the underlying knowledge is structured.

The OurInc Skill Standard is our answer to this problem.

## The Four Layers of a Skill

Every skill in the OurInc framework has four layers:

### 1. Context Layer

Who is the expert? What domain are they working in? What does their audience look like? What are the non-negotiable standards they hold their work to?

The context layer is what separates a generic prompt from an institutional one. It's the difference between "write a legal summary" and "write a legal summary in the style of our senior counsel, for a non-legal executive audience, flagging only issues that would require board attention."

### 2. Task Layer

What exactly should the model do? This layer is explicit about:

- Input format
- Output format
- Length and structure
- Sequencing (what should the model do first, second, third)

\`\`\`
TASK:
1. Read the input document
2. Identify the document type and parties
3. Extract the five most commercially significant terms
4. Flag any deviation from the standard template (provided in context)
5. Output in the specified JSON format
\`\`\`

### 3. Constraint Layer

What should the model avoid? Constraints are as important as instructions. Common constraint categories:

- **Tone constraints** — avoid jargon, avoid passive voice, match brand voice
- **Scope constraints** — only address X, do not speculate about Y
- **Format constraints** — max 200 words, bullet points only, no headers
- **Safety constraints** — do not include personally identifiable information in the output

### 4. Calibration Layer

Examples. The most underused layer, and often the most impactful. Two or three examples of ideal input-output pairs train the model on what "good" looks like for this specific skill.

> "Every hour you spend on calibration saves ten hours of post-generation editing. It is the highest-ROI investment in skill quality."

## Why Standards Matter

Without a standard, AI skills accumulate like technical debt. Everyone writes prompts differently. Skills that work on one model version break on the next. Institutional knowledge walks out the door with the person who wrote the prompt.

The Skill Standard makes AI knowledge durable, transferable, and improvable.

## Skill Versioning

Every skill should be versioned. When you update a skill, the old version should be preserved. This matters for:

- **Auditing** — knowing which version of a skill produced a given output
- **Regression testing** — confirming that a new version performs better than the old one
- **Rollback** — reverting when a new version underperforms

A simple versioning convention: \`skill-name-v1.2\`, with a changelog entry for each version noting what changed and why.

## The Long-Term Vision

The teams that will be most capable in three years are not the ones with the best models. Every team will have access to the same models. The teams that win will be the ones who have spent those three years encoding their best thinking into skills that compound.

Each skill you build today is a piece of institutional knowledge that doesn't leave when someone leaves, doesn't degrade when you're under pressure, and doesn't forget the lessons your team learned the hard way.

That's the standard we're building toward.
`,
    author: "ourinc-team",
    category: "ai",
    tags: ["ai skills", "knowledge management", "prompt engineering", "ourinc", "standards"],
    publishedAt: "2026-01-30T09:00:00.000Z",
    readingTime: 4,
    featured: false,
  },
];
