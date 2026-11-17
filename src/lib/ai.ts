import type { AISuggestion, Category, Priority } from "./types";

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
