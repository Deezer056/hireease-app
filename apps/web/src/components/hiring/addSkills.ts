const MAX_SKILLS = 30;
const MAX_LENGTH = 40;

/** Adds typed skills, skipping any already there whatever their capitals. */
export function addSkills(current: string[], typed: string): { skills: string[]; error?: string } {
  const added = typed
    .split(",")
    .map((skill) => skill.trim().replace(/\s+/g, " "))
    .filter(Boolean);
  if (added.length === 0) return { skills: current, error: "Type a skill first." };
  if (added.some((skill) => skill.length > MAX_LENGTH)) {
    return { skills: current, error: `Keep each skill under ${MAX_LENGTH + 1} characters.` };
  }

  const seen = new Set(current.map((skill) => skill.toLowerCase()));
  const fresh = added.filter((skill) => {
    const key = skill.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (fresh.length === 0) return { skills: current, error: "That skill is already in your list." };
  if (current.length + fresh.length > MAX_SKILLS) {
    return { skills: current, error: `You can list up to ${MAX_SKILLS} skills.` };
  }
  return { skills: [...current, ...fresh] };
}
