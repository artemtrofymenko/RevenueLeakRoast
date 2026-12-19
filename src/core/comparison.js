function uniqueIssues(source, other) {
  const known = new Set(other.map(issue => issue.id));
  return source.filter(issue => !known.has(issue.id));
}

export function compareAnalyses(before, after) {
  const original = new Map(before.scoreBreakdown.map(row => [row.id, row]));
  const revised = new Map(after.scoreBreakdown.map(row => [row.id, row]));

  // A penalty may appear in only one version. A missing row contributes zero.
  const ids = new Set([...original.keys(), ...revised.keys()]);
  const rows = Array.from(ids, id => {
    const oldRow = original.get(id);
    const newRow = revised.get(id);
    const { label, max } = newRow ?? oldRow;
    const from = oldRow?.points ?? 0;
    const to = newRow?.points ?? 0;
    return { id, label, max, before: from, after: to, delta: to - from };
  });

  return {
    before: before.score,
    after: after.score,
    delta: after.score - before.score,
    rows,
    resolved: uniqueIssues(before.issues, after.issues),
    added: uniqueIssues(after.issues, before.issues),
  };
}

function scoreLine({ label, before, after, max, delta }) {
  const unit = max > 0 ? `/${max}` : "";
  const change = delta > 0 ? `+${delta}` : String(delta);
  return `${label}: ${before}${unit} → ${after}${unit} (${change})`;
}

// Only rubric labels, points and issue dimensions belong in a shared comparison.
// Evidence, copy excerpts and free-form details can contain private text.
function dimensions(issues) {
  const names = new Set(issues.map(issue => issue.dimension));
  return [...names].join(", ") || "None";
}

export function formatComparison(diff) {
  return [
    "Before / After",
    scoreLine({ ...diff, label: "Score", max: 100 }),
    "",
    ...diff.rows.map(scoreLine),
    "",
    `Resolved issues (${diff.resolved.length}): ${dimensions(diff.resolved)}`,
    `New issues (${diff.added.length}): ${dimensions(diff.added)}`,
  ].join("\n");
}
