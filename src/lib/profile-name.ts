export function splitDisplayName(value: string | null | undefined) {
  if (!value) return { rollNumber: undefined as string | undefined, name: undefined as string | undefined };

  const trimmed = value.trim();
  const match = trimmed.match(/^([A-Za-z0-9]{6,20})\s+(.+)$/);

  if (!match) {
    return { rollNumber: undefined, name: trimmed };
  }

  return {
    rollNumber: match[1].toUpperCase(),
    name: match[2].trim(),
  };
}

export function initialsFromName(name?: string | null, fallback = "U") {
  if (!name) return fallback;
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
