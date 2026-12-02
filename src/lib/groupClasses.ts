export type ClassGroup = { name: string; classes: string[] };

/**
 * Arrange the classes that actually appear on spells into the configured
 * groups (one per book). Empty groups are dropped; classes that no group
 * claims end up in a trailing "Other" group.
 */
export function groupClasses(
  present: readonly string[],
  config: readonly ClassGroup[],
  otherName = "Other",
): ClassGroup[] {
  const remaining = new Set(present);
  const groups: ClassGroup[] = [];

  for (const { name, classes } of config) {
    const found = classes.filter((c) => remaining.delete(c)).sort((a, b) => a.localeCompare(b));
    if (found.length > 0) groups.push({ name, classes: found });
  }
  if (remaining.size > 0) {
    groups.push({ name: otherName, classes: [...remaining].sort((a, b) => a.localeCompare(b)) });
  }
  return groups;
}
