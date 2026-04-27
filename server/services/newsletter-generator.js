import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const MENA_SCENARIOS = {
  general: [
    "A supplier sent an invoice with missing fields required for ZATCA Phase 2 compliance",
    "A client asked for a status report in both Arabic and English before end of day",
    "A new hire needs an offer letter compliant with Saudi labor law by tomorrow",
    "A WhatsApp voice note from a client needs to be turned into formal meeting minutes",
    "A procurement team needs to compare three vendor proposals quickly",
  ],
  fintech: [
    "A payment reconciliation report is overdue and the data is in three different formats",
    "A KYC document checklist needs to be adapted for UAE FTA requirements",
    "A CFO needs a cash flow summary from raw bank statement exports",
    "An AML flag was raised and a narrative explanation is needed for the compliance team",
    "A fintech startup needs investor-ready unit economics from raw transaction data",
  ],
  retail: [
    "A seasonal promotion needs copy in Gulf Arabic for WhatsApp broadcast",
    "A supplier negotiation email needs to be firm but preserve the relationship",
    "A product return policy needs to comply with Saudi consumer protection rules",
    "End-of-day POS data needs to become a daily performance summary",
    "A new SKU launch needs an Arabic product description for the e-commerce store",
  ],
  healthcare: [
    "A patient discharge summary needs to be translated from English to Arabic MSA",
    "A clinic needs to draft appointment reminder messages compliant with PDPL",
    "A medical equipment tender response needs to meet SFDA documentation standards",
    "A doctor's handwritten notes need to be structured into an EHR-ready format",
    "A health insurance pre-authorization request needs to be drafted urgently",
  ],
  legal: [
    "A contract clause needs to be reviewed against Saudi Commercial Companies Law",
    "A client needs an NDA adapted for DIFC jurisdiction in English and Arabic",
    "A real estate MOU needs to comply with the new Saudi Real Estate Regulation",
    "A legal opinion memo needs to be summarized for a non-lawyer board member",
    "A dispute letter needs to reference the correct articles of Saudi Civil Procedure Law",
  ],
  logistics: [
    "A cross-border shipment to KSA needs a customs declaration checklist",
    "A warehouse incident report needs to be formatted for insurance purposes",
    "A fleet maintenance log needs to become a cost-per-kilometer analysis",
    "A client SLA breach needs a formal written explanation with a remediation plan",
    "A driver briefing needs to be translated to Bengali and Urdu for the team",
  ],
};

function pickScenario(industry) {
  const pool = MENA_SCENARIOS[industry] || MENA_SCENARIOS.general;
  return pool[Math.floor(Math.random() * pool.length)];
}

export async function generateIssue({ skillName, skillDescription, modifierName, modifierDescription, industry = "general" }) {
  const scenario = pickScenario(industry);
  const industryLabel = industry === "general" ? "MENA business operators" : `${industry} professionals in MENA`;

  const prompt = `You are writing a weekly newsletter issue for ${industryLabel} who use Claude to solve day-to-day business problems.

Skill being showcased: "${skillName}"
Skill description: ${skillDescription}
${modifierName ? `Modifier applied: "${modifierName}" — ${modifierDescription}` : ""}
This week's real scenario: "${scenario}"

Write a complete newsletter issue in valid JSON with EXACTLY these keys:
{
  "subject": "email subject line, max 60 chars, specific not generic",
  "hook": "2-3 sentences about the real problem this week. Specific. Not fluffy.",
  "skill_demo_input": "the exact user input that would be pasted into the skill (realistic, detailed, MENA-specific)",
  "skill_demo_output": "realistic sample output Claude would return — include Arabic where relevant for bilingual scenarios, format as the user would actually see it",
  "annotation": "2-3 sentences explaining what makes this output good, what to watch for, or what to tweak",
  "side_note": "one short tip or warning — 2 lines max, personality not filler",
  "cta_text": "one action sentence ending in 'on the site' or 'this week'"
}

Rules:
- Be concrete, not abstract. Show real input, real output.
- The scenario must feel like something that happened last Tuesday, not a textbook example.
- If the modifier is Arabic, include Arabic text in skill_demo_output.
- Return ONLY the JSON object, no markdown, no explanation.`;

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 2048,
    system: "You are a precise newsletter writer. You return only valid JSON, no commentary.",
    messages: [{ role: "user", content: prompt }],
  });

  const raw = message.content[0].text.trim();
  const jsonStart = raw.indexOf("{");
  const jsonEnd = raw.lastIndexOf("}");
  const parsed = JSON.parse(raw.slice(jsonStart, jsonEnd + 1));

  return { ...parsed, scenario, industry, skillName, modifierName };
}
