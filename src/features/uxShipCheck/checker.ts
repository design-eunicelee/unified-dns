import type { UxRiskLevel } from "../../domain/project.ts";

/** Canonical contract audited from the local Design Ship Checker source. */
/** Canonical standalone package version: design-ship-checker/package.json. */
export const UX_SHIP_CHECKER_VERSION = "design-ship-checker-v0.1.0";

export type ShipCheckAnswers = {
  goal: "yes" | "mostly" | "partly" | "no";
  friction: 1 | 2 | 3 | 4;
  heur: 1 | 2 | 3 | 4;
  fidelity: 1 | 2 | 3 | 4;
  scale: 1 | 2 | 3 | 4;
  likelihood: 1 | 2 | 3 | 4;
  evidence: "tested" | "reviewed" | "assumed";
  gate: "none" | "soft" | "hard";
};

export type ShipCheckAnswerKey = keyof ShipCheckAnswers;
export type ShipCheckAnswersDraft = Partial<ShipCheckAnswers>;

export interface ShipCheckQuestion<
  K extends ShipCheckAnswerKey = ShipCheckAnswerKey,
> {
  key: K;
  label: string;
  question: string;
  detail?: string;
  options: ReadonlyArray<{ label: string; value: ShipCheckAnswers[K] }>;
}

export const shipCheckQuestions: ReadonlyArray<ShipCheckQuestion> = [
  {
    key: "goal",
    label: "The goal",
    question:
      "Does this project achieve the main business or user goal it was built to solve?",
    options: [
      { label: "Yes — it clearly achieves the goal", value: "yes" },
      {
        label: "Mostly — it achieves the goal, with small gaps",
        value: "mostly",
      },
      {
        label:
          "Partly — it addresses the goal but leaves important parts unsolved",
        value: "partly",
      },
      { label: "No — it ships, but the main goal is not met", value: "no" },
    ],
  },
  {
    key: "friction",
    label: "The main path",
    question:
      "On the main path to that goal, how much friction do users experience?",
    options: [
      { label: "None — the path is clear and quick", value: 1 },
      { label: "A little — a few awkward steps", value: 2 },
      {
        label: "Noticeable — extra steps, confusion, or repeated work",
        value: 3,
      },
      { label: "Heavy — users get stuck, give up, or need help", value: 4 },
    ],
  },
  {
    key: "heur",
    label: "Usability principles",
    question: "Do any features break well-established usability principles?",
    detail:
      "Rate the worst problem, not the count. Judged against Nielsen's 10 usability heuristics.",
    options: [
      { label: "No — features follow familiar, expected patterns", value: 1 },
      {
        label: "Minor — a few small problems, on features few people use",
        value: 2,
      },
      {
        label:
          "Moderate — at least one feature clearly breaks a principle on a path people use",
        value: 3,
      },
      {
        label:
          "Severe — a main feature breaks a principle in a way that blocks or misleads users",
        value: 4,
      },
    ],
  },
  {
    key: "fidelity",
    label: "Design fidelity",
    question: "How closely does the built product match the approved design?",
    detail:
      "Covers spacing, use of the style system, and whether the build drifted from the design.",
    options: [
      { label: "On spec — matches the design and the style system", value: 1 },
      {
        label:
          "Minor drift — small spacing or style differences, still on-brand",
        value: 2,
      },
      {
        label:
          "Visible drift — wrong components or uneven spacing, looks unpolished where customers see it",
        value: 3,
      },
      {
        label:
          "Major drift — the build clearly does not match the design; off-brand or broken on the main experience",
        value: 4,
      },
    ],
  },
  {
    key: "scale",
    label: "How many",
    question: "How many customers are affected by these problems?",
    options: [
      { label: "A few — a small or rare group", value: 1 },
      { label: "Some — one known group of customers", value: 2 },
      { label: "Many — a large part of the customer base", value: 3 },
      { label: "Almost all — nearly every customer", value: 4 },
    ],
  },
  {
    key: "likelihood",
    label: "How often",
    question: "How often do these problems happen in normal use?",
    options: [
      { label: "Rarely — only in unusual situations", value: 1 },
      { label: "Sometimes — in certain situations", value: 2 },
      { label: "Often — during regular use", value: 3 },
      { label: "Always — every time, unavoidable", value: 4 },
    ],
  },
  {
    key: "evidence",
    label: "The evidence",
    question: "How much of this is tested, and how much is assumed?",
    options: [
      { label: "Tested — strong evidence from real users", value: "tested" },
      {
        label: "Reviewed — checked internally, reasonable confidence",
        value: "reviewed",
      },
      { label: "Assumed — we did not have time to check", value: "assumed" },
    ],
  },
  {
    key: "gate",
    label: "Firm limits",
    question:
      "Does any feature cross a firm limit — accessibility, legal, or data safety?",
    options: [
      { label: "No — no firm limits are involved", value: "none" },
      { label: "Possibly — this needs a second look", value: "soft" },
      {
        label: "Yes — a known accessibility, legal, or data-safety failure",
        value: "hard",
      },
    ],
  },
];

const bands: UxRiskLevel[] = ["none", "low", "medium", "high", "critical"];
const riskLabels: Record<UxRiskLevel, string> = {
  none: "Low usability risk",
  low: "Low usability risk",
  medium: "Moderate risk",
  high: "High risk",
  critical: "Critical",
};
const frictionLabels = [
  "",
  "no friction on the main path",
  "minor friction on the main path",
  "noticeable friction on the main path",
  "heavy friction on the main path",
];
const heuristicLabels = [
  "",
  "no usability-principle issues",
  "a small usability-principle issue",
  "a clear usability-principle break",
  "a serious usability-principle break",
];
const fidelityLabels = [
  "",
  "an on-spec build",
  "minor visual drift from the design",
  "visible visual drift from the design",
  "major visual drift from the design",
];
const scaleLabels = [
  "",
  "a few customers",
  "some customers",
  "many customers",
  "almost all customers",
];
const likelihoodLabels = ["", "rarely", "sometimes", "often", "every time"];

function atLeast(current: UxRiskLevel, minimum: UxRiskLevel) {
  return bands[Math.max(bands.indexOf(current), bands.indexOf(minimum))];
}
function riskForScore(score: number): UxRiskLevel {
  return score <= 4
    ? "none"
    : score <= 8
      ? "medium"
      : score <= 12
        ? "high"
        : "critical";
}

export interface ShipCheckResult {
  score: number;
  riskLevel: UxRiskLevel;
  riskLabel: string;
  why: string;
}

export function calculateShipCheck(answers: ShipCheckAnswers): ShipCheckResult {
  const severity = Math.max(answers.friction, answers.heur, answers.fidelity);
  const score = severity * ((answers.scale + answers.likelihood) / 2);
  let riskLevel = riskForScore(score);
  // The standalone checker has four bands (green, yellow, orange, red).
  // Hub's `low` is retained for imported history, so it is intentionally
  // skipped here: green→yellow maps none→medium.
  if (answers.evidence === "assumed")
    riskLevel =
      riskLevel === "none"
        ? "medium"
        : riskLevel === "medium"
          ? "high"
          : "critical";
  if (answers.goal === "partly") riskLevel = atLeast(riskLevel, "medium");
  if (answers.goal === "no") riskLevel = atLeast(riskLevel, "high");
  if (answers.gate === "soft") riskLevel = atLeast(riskLevel, "medium");
  if (answers.gate === "hard") riskLevel = atLeast(riskLevel, "high");
  const worst = [
    { value: answers.friction, labels: frictionLabels },
    { value: answers.heur, labels: heuristicLabels },
    { value: answers.fidelity, labels: fidelityLabels },
  ]
    .filter((item) => item.value === severity)
    .map((item) => item.labels[item.value]);
  const why =
    severity <= 1
      ? "No significant usability problems were flagged."
      : `The main risk is ${worst[0]}${worst.length > 1 ? ` (alongside ${worst.slice(1).join(" and ")})` : ""}. It affects ${scaleLabels[answers.scale]} and happens ${likelihoodLabels[answers.likelihood]}.`;
  const additions = [
    answers.goal === "no"
      ? "The project does not meet its main goal, which holds the rating at orange or worse — usability is secondary if the goal is missed."
      : answers.goal === "partly"
        ? "The project only partly meets its main goal, which holds the rating at yellow or worse."
        : "",
    answers.evidence === "assumed"
      ? "Because this is largely assumed rather than tested, the rating is raised one level."
      : "",
    answers.gate === "hard"
      ? "A known accessibility, legal, or data-safety failure holds the rating at orange, no matter how few customers are affected."
      : answers.gate === "soft"
        ? "A possible accessibility, legal, or data concern holds the rating at yellow until it is checked."
        : "",
  ].filter(Boolean);
  return {
    score,
    riskLevel,
    riskLabel: riskLabels[riskLevel],
    why: [why, ...additions].join(" "),
  };
}

export function isCompleteShipCheck(
  answers: ShipCheckAnswersDraft,
): answers is ShipCheckAnswers {
  return shipCheckQuestions.every(
    (question) => answers[question.key] !== undefined,
  );
}
