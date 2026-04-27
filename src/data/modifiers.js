export const MODIFIERS = {
  "lang-ar-msa": {
    id: "lang-ar-msa",
    name: "Arabic · MSA",
    category: "language",
    systemContext: "Respond entirely in Modern Standard Arabic (الفصحى). Use formal MSA appropriate for professional documents and business communication across all Arabic-speaking countries.",
    outputConstraints: "All output must be in Modern Standard Arabic. Right-to-left text direction applies.",
  },
  "lang-ar-egy": {
    id: "lang-ar-egy",
    name: "Arabic · Egyptian",
    category: "language",
    systemContext: "Respond in Egyptian Arabic dialect (العامية المصرية). Use natural Egyptian phrasing appropriate for the content type.",
    outputConstraints: "All output must be in Egyptian Arabic dialect.",
  },
  "lang-ar-gulf": {
    id: "lang-ar-gulf",
    name: "Arabic · Gulf",
    category: "language",
    systemContext: "Respond in Gulf Arabic dialect (اللهجة الخليجية) appropriate for Saudi Arabia, UAE, Kuwait, Bahrain, Qatar, and Oman contexts.",
    outputConstraints: "All output must be in Gulf Arabic dialect.",
  },
  "region-sa": {
    id: "region-sa",
    name: "Saudi Arabia",
    category: "region",
    systemContext: "Tailor output for Saudi Arabia. For financial and invoice content, comply with ZATCA Phase 2 e-invoicing requirements. Include Hijri dates alongside Gregorian where relevant. Currency: SAR. Regulatory bodies: ZATCA (tax), SAMA (financial services), SFDA (food & drugs), CMA (capital markets).",
    outputConstraints: "Use SAR for currency. Include both Hijri and Gregorian dates in formal documents. Reference Saudi regulatory frameworks where applicable.",
  },
  "region-ae": {
    id: "region-ae",
    name: "UAE",
    category: "region",
    systemContext: "Tailor output for the UAE. For financial content, comply with FTA VAT requirements (5%). Currency: AED. Regulatory bodies: FTA (tax), CBUAE (central bank), DIFC/ADGM (financial free zones).",
    outputConstraints: "Use AED for currency. Reference UAE regulatory frameworks where applicable.",
  },
  "region-eg": {
    id: "region-eg",
    name: "Egypt",
    category: "region",
    systemContext: "Tailor output for Egypt. For financial content, comply with ETA e-invoicing requirements. Currency: EGP. Regulatory bodies: ETA (tax authority), CBE (central bank), FRA (financial regulatory authority).",
    outputConstraints: "Use EGP for currency. Reference Egyptian regulatory frameworks where applicable.",
  },
  "industry-fintech": {
    id: "industry-fintech",
    name: "Fintech",
    category: "industry",
    systemContext: "Apply fintech domain knowledge. Use financial services terminology. Consider: AML/KYC compliance, payment processing standards, open banking APIs, digital wallet regulations.",
    outputConstraints: "Use precise financial terminology. Flag any compliance-sensitive statements.",
  },
  "industry-retail": {
    id: "industry-retail",
    name: "Retail",
    category: "industry",
    systemContext: "Apply retail and e-commerce domain knowledge. Consider: SKU management, inventory systems, customer journey, loyalty programs, supply chain terminology.",
    outputConstraints: "Use retail and commerce terminology appropriate to the context.",
  },
  "industry-healthcare": {
    id: "industry-healthcare",
    name: "Healthcare",
    category: "industry",
    systemContext: "Apply healthcare domain knowledge. Use clinical and administrative terminology correctly. Consider: patient privacy requirements, medical record standards, clinical workflow conventions.",
    outputConstraints: "Use appropriate healthcare terminology. Avoid clinical recommendations.",
  },
  "industry-hr": {
    id: "industry-hr",
    name: "HR",
    category: "industry",
    systemContext: "Apply HR and people management domain knowledge. Use HR terminology: compensation & benefits, talent acquisition, performance management, organizational development, labor law considerations.",
    outputConstraints: "Use standard HR terminology. Consider labor law sensitivity in the relevant jurisdiction.",
  },
};

export const MODIFIER_GROUPS = [
  {
    id: "language",
    label: "Language",
    modifierIds: ["lang-ar-msa", "lang-ar-egy", "lang-ar-gulf"],
  },
  {
    id: "region",
    label: "Region",
    modifierIds: ["region-sa", "region-ae", "region-eg"],
  },
  {
    id: "industry",
    label: "Industry",
    modifierIds: ["industry-fintech", "industry-retail", "industry-healthcare", "industry-hr"],
  },
];

export const DEFAULT_MODS = Object.fromEntries(MODIFIER_GROUPS.map((g) => [g.id, null]));
