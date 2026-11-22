import type {
  AISuggestion,
  Category,
  Priority,
  QuickReportDraft,
  SuggestedField,
} from "./types";
import { FLOORS } from "./constants";

// Rule-based simulated AI engine for Campus360
// In production this would call a trained ML model via API

const categoryKeywords: Record<Category, string[]> = {
  Electrical: [
    "light", "lights", "bulb", "bulb", "flicker", "flickering", "electric",
    "wiring", "wire", "socket", "outlet", "switch", "fan", "fan", "power",
    "voltage", "circuit", "breaker", "ac", "aircon", "air condition",
  ],
  Plumbing: [
    "leak", "leaking", "drain", "drain", "pipe", "pipes", "water", "tap",
    "faucet", "toilet", "sink", "plumb", "sewer", "clog", "clogged", "block",
  ],
  Cleaning: [
    "dirty", "mess", "clean", "cleaning", "dust", "dirt", "stain", "spill",
    "trash", "garbage", "floor", "carpet", "unclean",
  ],
  Furniture: [
    "bench", "chair", "table", "desk", "desk", "cabinet", "shelf", "stool",
    "sofa", "furniture", "broken", "leg", "seat", "wooden",
  ],
  "IT & Network": [
    "wifi", "wi-fi", "network", "internet", "wifi", "router", "laptop", "computer",
    "pc", "server", "wifi", "connection", "wifi", "wifi", "signal", "wifi",
  ],
  "Laboratory Equipment": [
    "lab", "laboratory", "experiment", "equipment", "microscope", "centrifuge",
    "pcr", "chemistry", "physics", "biology", "lab",
  ],
  "Classroom Equipment": [
    "projector", "projector", "classroom", "whiteboard", "blackboard", "tv",
    "display", "screen", "projector", "projector", "projector",
  ],
  Safety: [
    "safety", "hazard", "fire", "emergency", "danger", "risk", "injury",
    "accident", "electrical hazard", "fall", "fall", "secure", "secure",
  ],
  Other: [],
};

const priorityKeywords: Record<Priority, string[]> = {
  Critical: [
    "fire", "emergency", "danger", "safety", "hazard", "life", "threat",
    "immediate", "urgent", "critical", "evacuation", "electrical hazard",
  ],
  High: [
    "flicker", "flickering", "leak", "leaking", "broken", "not working",
    "not working", "failure", "failed", "down", "malfunction", "malfunction",
    "severe", "important", "essential",
  ],
  Medium: [
    "dirty", "mess", "slow", "intermittent", "occasional", "minor", "moderate",
    "issue", "problem", "concern",
  ],
  Low: [
    "cosmetic", "aesthetic", "nice to have", "optional", "minor", "small",
    "cleaning", "dust", "general",
  ],
};

export function generateAISuggestion(
  title: string,
  description: string,
  category?: Category
): AISuggestion {
  const text = `${title} ${description}`.toLowerCase();
  let bestCategory: Category = category || "Other";
  let bestScore = 0;

  for (const cat of Object.keys(categoryKeywords) as Category[]) {
    const keywords = categoryKeywords[cat];
    const score = keywords.reduce(
      (acc, kw) => acc + (text.includes(kw.toLowerCase()) ? 1 : 0),
      0
    );
    if (score > bestScore) {
      bestScore = score;
      bestCategory = cat;
    }
  }

  let bestPriority: Priority = "Medium";
  let bestPriorityScore = 0;
  for (const pri of Object.keys(priorityKeywords) as Priority[]) {
    const keywords = priorityKeywords[pri];
    const score = keywords.reduce(
      (acc, kw) => acc + (text.includes(kw.toLowerCase()) ? 1 : 0),
      0
    );
    if (score > bestPriorityScore) {
      bestPriorityScore = score;
      bestPriority = pri;
    }
  }

  const confidence = Math.min(98, Math.max(65, 70 + bestScore * 8 + bestPriorityScore * 5));

  const reasoning = `Based on keyword analysis of "${title}", the system identified this as a ${bestCategory.toLowerCase()} issue. The language suggests ${
    bestPriority === "Critical"
      ? "an urgent safety-critical situation requiring immediate attention."
      : bestPriority === "High"
      ? "a significant issue affecting facility usability."
      : bestPriority === "Medium"
      ? "a moderate issue that should be addressed soon."
      : "a minor issue that can be addressed during routine maintenance."
  }`;

  const recurringIssue = text.includes("again") || text.includes("still") || text.includes("again");

  return {
    category: bestCategory,
    priority: bestPriority,
    confidence: Math.round(confidence),
    reasoning,
    recurringIssue,
  };
}

function countMatches(text: string, keywords: string[]): number {
  return keywords.reduce(
    (total, keyword) => total + (text.includes(keyword.toLowerCase()) ? 1 : 0),
    0
  );
}

function tidyText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function makeField<T extends string>(
  userValue: T | "",
  aiValue: T | "",
  confidence: number,
  reason?: string,
  preferAi = false
): SuggestedField<T> {
  const useAi = preferAi && Boolean(aiValue);
  return {
    userValue,
    aiValue,
    value: useAi ? aiValue : userValue || aiValue,
    source: useAi ? "ai" : "user",
    confidence,
    reason,
  };
}

function buildDescription(
  rawReport: string,
  category: Category,
  photoAttached: boolean,
  building: string,
  floor: string
): string {
  const tidy = tidyText(rawReport);
  const location = [building, floor].filter(Boolean).join(" · ");
  const subject: Record<Category, string> = {
    Electrical: "An electrical issue was reported",
    Plumbing: "A water or plumbing issue was reported",
    Cleaning: "A cleaning issue was reported",
    Furniture: "A furniture issue was reported",
    "IT & Network": "An IT or network issue was reported",
    "Laboratory Equipment": "A laboratory equipment issue was reported",
    "Classroom Equipment": "A classroom equipment issue was reported",
    Safety: "A safety issue was reported",
    Other: "A campus issue was reported",
  };

  const opening = tidy
    ? `Reported: ${tidy}${/[.!?]$/.test(tidy) ? "" : "."}`
    : `${subject[category]}${location ? ` at ${location}` : ""}.`;
  const classification =
    category === "Other"
      ? "The category is unclear and needs staff review."
      : `Preliminary category: ${category}.`;
  const detail = tidy
    ? "This was submitted as a short note; staff can follow up for exact details if needed."
    : "No written details were provided.";
  const photo = photoAttached ? "A photo is attached for reference." : "";

  return [opening, classification, detail, photo].filter(Boolean).join(" ");
}

export function draftReport(input: {
  rawReport: string;
  building?: string;
  floor?: string;
  photoAttached?: boolean;
}): QuickReportDraft {
  const tidy = tidyText(input.rawReport);
  const text = tidy.toLowerCase();
  const suggestion = generateAISuggestion(tidy, "");
  const building = tidyText(input.building ?? "");
  const floor = input.floor && FLOORS.includes(input.floor) ? input.floor : "";
  const photoAttached = Boolean(input.photoAttached);

  const categoryScore = countMatches(text, categoryKeywords[suggestion.category] ?? []);
  const priorityScore = countMatches(text, priorityKeywords[suggestion.priority] ?? []);
  const urgentScore = countMatches(text, priorityKeywords.Critical);

  const category =
    suggestion.category === "Other" && categoryScore === 0 ? "Other" : suggestion.category;
  const categoryConfidence =
    category === "Other" ? 32 : Math.min(95, 58 + categoryScore * 16);

  let priority = suggestion.priority;
  let priorityConfidence = Math.min(95, 52 + priorityScore * 18);
  let priorityReason = suggestion.reasoning;

  if (urgentScore === 0 && priority === "High") {
    priority = "Medium";
    priorityConfidence = 68;
    priorityReason = "No urgent or safety wording detected, so this was kept at Medium priority.";
  }

  const cleanedTitle = tidy.replace(/[.!?]+$/, "");
  const title = cleanedTitle
    ? cleanedTitle.charAt(0).toUpperCase() + cleanedTitle.slice(1)
    : photoAttached
      ? "Issue reported with photo"
      : "Campus issue report";

  const description = buildDescription(tidy, category, photoAttached, building, floor);
  const descriptionConfidence = tidy ? 88 : 42;

  const needsTriage =
    !building ||
    !tidy ||
    category === "Other" ||
    categoryConfidence < 45 ||
    priorityConfidence < 45;

  return {
    rawReport: tidy,
    title: makeField(
      tidy as string,
      title,
      tidy ? 100 : 60,
      tidy ? "Cleaned from the note you typed." : "Generated from your photo/location.",
      Boolean(tidy)
    ),
    description: makeField(
      "",
      description,
      descriptionConfidence,
      tidy
        ? "Drafted from your note without adding details you did not give."
        : "Drafted from the signal you provided.",
      true
    ),
    category: makeField(
      "",
      category,
      categoryConfidence,
      category === "Other"
        ? "No clear keyword match — needs staff review."
        : `Matched keywords for ${category}.`,
      true
    ),
    priority: makeField("", priority, priorityConfidence, priorityReason, true),
    building: makeField(
      building as string,
      building as string,
      building ? 100 : 0,
      building ? "Selected by you." : "Not provided — staff will triage.",
      false
    ),
    floor: makeField(
      floor as string,
      floor as string,
      floor ? 100 : 0,
      floor ? "Selected by you." : "Optional — leave blank if unsure.",
      false
    ),
    room: makeField(
      "",
      "",
      0,
      "Optional — add only if you know the exact room.",
      false
    ),
    needsTriage,
  };
}

export function detectDuplicateComplaints(
  title: string,
  description: string,
  complaints: { id: string; title: string; description: string; category: Category; status: string }[]
): string | undefined {
  const text = `${title} ${description}`.toLowerCase();
  const similar = complaints.filter((c) => {
    if (c.status === "Resolved" || c.status === "Closed") return false;
    const cText = `${c.title} ${c.description}`.toLowerCase();
    const titleMatch = title.toLowerCase().includes(c.title.toLowerCase().slice(0, 10)) ||
      c.title.toLowerCase().includes(title.toLowerCase().slice(0, 10));
    const descMatch = text.includes(cText.slice(0, 30)) || cText.includes(text.slice(0, 30));
    return titleMatch || descMatch;
  });

  if (similar.length > 0) {
    return similar[0].id;
  }
  return undefined;
}

export function getMaintenanceInsights(
  complaints: { category: Category; status: string; priority: Priority; createdAt: string; updatedAt: string }[]
) {
  const categoryMap = new Map<string, number>();
  complaints.forEach((c) => {
    categoryMap.set(c.category, (categoryMap.get(c.category) || 0) + 1);
  });

  const topCategories = Array.from(categoryMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([category, count]) => ({ category, count }));

  const resolved = complaints.filter((c) => c.status === "Resolved" || c.status === "Closed");
  const avgResolutionHours = resolved.length > 0
    ? Math.round(
        resolved.reduce((acc, c) => {
          const created = new Date(c.createdAt).getTime();
          const updated = new Date(c.updatedAt).getTime();
          return acc + (updated - created) / (1000 * 60 * 60);
        }, 0) / resolved.length
      )
    : 0;

  const insights = [
    {
      type: "efficiency" as const,
      title: "Maintenance Efficiency",
      description: `The campus is resolving complaints at an average of ${Math.round(avgResolutionHours)} hours per issue.`,
    },
    {
      type: "pattern" as const,
      title: "Recurring Issues",
      description: topCategories.length > 0
        ? `The most frequent complaint categories are ${topCategories.map((t) => t.category).join(", ")}.`
        : "No recurring patterns detected.",
    },
    {
      type: "priority" as const,
      title: "Priority Distribution",
      description: complaints.filter((c) => c.priority === "Critical").length > 0
        ? "Critical issues require immediate escalation protocols."
        : "No critical issues currently active.",
    },
  ];

  return insights;
}
