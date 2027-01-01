/** Up to two letters for someone without a photo. Safe with one name, extra spaces and any script. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const used = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts;
  const letters = used.map((part) => {
    const [first] = new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(part ?? "");
    return first?.segment.toLocaleUpperCase() ?? "";
  });
  return letters.join("") || "?";
}
