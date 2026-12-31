// Minimal robots.txt support: the group for our user-agent token (or "*"), Allow/Disallow with longest match,
// "*" and "$" wildcards, and Crawl-delay.
export function parseRobots(text, agentToken) {
  const groups = [];
  let current = null;
  let lastWasAgent = false;
  for (const rawLine of String(text || "").split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const idx = line.indexOf(":");
    if (idx < 0) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const value = line.slice(idx + 1).trim();
    if (key === "user-agent") {
      if (!lastWasAgent || !current) { current = { agents: [], rules: [], delay: 0 }; groups.push(current); }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;
    if (!current) continue;
    if (key === "allow" || key === "disallow") current.rules.push({ allow: key === "allow", path: value });
    else if (key === "crawl-delay") current.delay = Math.min(10, Math.max(0, Number(value) || 0));
  }
  const token = agentToken.toLowerCase();
  const group = groups.find((g) => g.agents.some((a) => a !== "*" && token.includes(a))) || groups.find((g) => g.agents.includes("*"));
  return { rules: group ? group.rules.filter((r) => r.path || !r.allow) : [], delay: group?.delay || 0 };
}

function toRegex(pattern) {
  const anchored = pattern.endsWith("$");
  const body = (anchored ? pattern.slice(0, -1) : pattern).replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp("^" + body + (anchored ? "$" : ""));
}

export function robotsAllows(robots, pathWithQuery) {
  let best = null;
  for (const r of robots.rules) {
    if (!r.path) continue; // "Disallow:" with nothing means allow all
    if (toRegex(r.path).test(pathWithQuery) && (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow))) best = r;
  }
  return !best || best.allow;
}
