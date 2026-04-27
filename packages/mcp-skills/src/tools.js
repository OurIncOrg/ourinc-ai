/**
 * Shared tool implementations — used by both the stdio server (npm package)
 * and the HTTP MCP endpoint (Express).
 *
 * Every exported function receives SKILLS (the raw array) and returns a
 * standard MCP content block so the caller just does:
 *   return await buildPromptTool(SKILLS, args);
 */

export function cleanDesc(raw = "") {
  return raw.replace(/^\s*\|\s*/m, "").replace(/\n/g, " ").trim().slice(0, 200);
}

export function toSlug(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function skillUrl(s) {
  return `https://skills.ourinc.com/skills/${toSlug(s.category)}/${toSlug(s.name)}`;
}

// ── suggest_skill ─────────────────────────────────────────────────────────────
/**
 * Score each skill against the query using a simple weighted term-frequency
 * approach. Returns the top N ranked skills with their scores.
 */
export function suggestSkill(skills, { task, limit = 5 }) {
  if (!task?.trim()) {
    return {
      content: [{ type: "text", text: "Please provide a task description." }],
      isError: true,
    };
  }

  // Tokenise the query — split on spaces, strip punctuation, dedupe
  const queryWords = [...new Set(
    task.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(w => w.length > 2)
  )];

  const scored = skills.map((s) => {
    const name = s.name.toLowerCase();
    const desc = (s.description || "").toLowerCase();
    const body = (s.body || "").toLowerCase().slice(0, 3000);
    let score = 0;

    for (const word of queryWords) {
      if (name === word)          score += 20;  // exact name
      else if (name.includes(word)) score += 10; // name contains word
      if (desc.includes(word))    score +=  5;  // description match
      if (body.includes(word))    score +=  1;  // body match (lower weight)
    }

    return { skill: s, score };
  });

  const top = scored
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  if (!top.length) {
    return {
      content: [{
        type: "text",
        text: `No skills found matching "${task}". Try broader terms or use list_skills to browse by category.`,
      }],
    };
  }

  return {
    content: [{
      type: "text",
      text: JSON.stringify(
        top.map(({ skill: s, score }) => ({
          name: s.name,
          category: s.category,
          description: cleanDesc(s.description),
          relevance_score: score,
          url: skillUrl(s),
        })),
        null, 2
      ),
    }],
  };
}

// ── build_prompt ──────────────────────────────────────────────────────────────
/**
 * Assembles the system prompt and user message for a skill without executing it.
 * Useful for copy-paste workflows or chaining into other tools.
 */
export function buildPrompt(skills, { name, inputs = {} }) {
  const skill = skills.find((s) => s.name === name);
  if (!skill) {
    return {
      content: [{ type: "text", text: `Skill "${name}" not found. Use list_skills to browse.` }],
      isError: true,
    };
  }

  const inputLines = Object.entries(inputs)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");

  const userMessage = inputLines
    ? `Run this skill with the following inputs:\n\n${inputLines}`
    : "Run this skill.";

  const combined =
    `=== SYSTEM PROMPT ===\n\n${skill.body}\n\n=== USER MESSAGE ===\n\n${userMessage}`;

  return {
    content: [{
      type: "text",
      text: JSON.stringify({
        skill_name: skill.name,
        category: skill.category,
        system_prompt: skill.body,
        user_message: userMessage,
        ready_to_paste: combined,
        tip: "Paste system_prompt as the system message and user_message as the first user turn in any AI tool.",
      }, null, 2),
    }],
  };
}

// ── list_related ──────────────────────────────────────────────────────────────
/**
 * Find other skills in the same category as the given skill.
 */
export function listRelated(skills, { name, limit = 10 }) {
  const skill = skills.find((s) => s.name === name);
  if (!skill) {
    return {
      content: [{ type: "text", text: `Skill "${name}" not found. Use list_skills to browse.` }],
      isError: true,
    };
  }

  const related = skills
    .filter((s) => s.category === skill.category && s.name !== skill.name)
    .slice(0, limit)
    .map((s) => ({
      name: s.name,
      category: s.category,
      description: cleanDesc(s.description),
      url: skillUrl(s),
    }));

  return {
    content: [{
      type: "text",
      text: related.length
        ? JSON.stringify(related, null, 2)
        : `No other skills found in the "${skill.category}" category.`,
    }],
  };
}
