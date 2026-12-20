import { SEVERITY_RANK } from "../data/rules.js";

export function addIssue(issues, issue) {
  if (issues.some((existingIssue) => existingIssue.id === issue.id)) {
    return;
  }

  issues.push({
    scoreDelta: 0,
    scoreCeiling: 100,
    ...issue,
  });
}

export function addBreakdown(scoreBreakdown, id, label, points, max, detail) {
  const roundedPoints = Math.round(points);

  scoreBreakdown.push({
    id,
    label,
    points: roundedPoints,
    max,
    detail,
  });

  return roundedPoints;
}

export function getSortedIssues(issues) {
  return [...issues].sort((a, b) => {
    const severityDifference = SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity];

    if (severityDifference !== 0) {
      return severityDifference;
    }

    return Math.abs(b.scoreDelta) - Math.abs(a.scoreDelta);
  });
}

export function getScoreCeiling(issues) {
  return Math.min(100, ...issues.map((issue) => issue.scoreCeiling ?? 100));
}
