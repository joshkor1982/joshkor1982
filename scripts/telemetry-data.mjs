// GitHub returns zero both when there is no restricted activity and when
// private counts are not shared or are unavailable to the token. Treat that
// ambiguity as unreported, never as proof that the owner did no private work.
export function privateActivity(value) {
  const count = Number.isSafeInteger(value) && value > 0 ? value : null;
  return { count, label: count === null ? "Not reported" : count.toLocaleString("en-US") };
}

export function activityTotals(snapshot) {
  const keys = ["reviewSubmissions", "reviewedPullRequests", "mergedPullRequests"];
  return Object.fromEntries(keys.map(key => {
    const publicCount = snapshot?.public?.[key];
    const privateCount = snapshot?.private?.[key];
    const valid = value => Number.isSafeInteger(value) && value >= 0;
    return [key, valid(publicCount) ? publicCount + (valid(privateCount) ? privateCount : 0) : null];
  }));
}
