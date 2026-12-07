// Read-only comparison: neither request writes to the dashboard's database.
import { pathToFileURL } from "node:url";

const query = `query ($from: DateTime!, $to: DateTime!, $login: String!) {
  viewer { login contributionsCollection(from: $from, to: $to) {
    contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
  } }
  user(login: $login) { login contributionsCollection(from: $from, to: $to) {
    contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
  } }
}`;

export function compareDays(authCalendar, limitedCalendar) {
  const flatten = (calendar) => new Map(calendar.weeks.flatMap((w) =>
    w.contributionDays.map((day) => [day.date, day.contributionCount])));
  const auth = flatten(authCalendar);
  const limited = flatten(limitedCalendar);
  const dates = [...new Set([...auth.keys(), ...limited.keys()])].sort();
  return dates.filter((date) => auth.get(date) !== limited.get(date)).map((date) => ({
    date,
    authenticated: auth.get(date) ?? null,
    limited: limited.get(date) ?? null,
  }));
}

export async function compare(login, userToken, limitedToken, now = new Date(), request = fetch) {
  if (!/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(login)) throw new Error("Invalid GitHub login.");
  if (!userToken || !limitedToken) throw new Error("Set both CONTRIBUTION_USER_TOKEN and CONTRIBUTION_LIMITED_TOKEN.");
  const from = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
  async function get(token) {
    const response = await request("https://api.github.com/graphql", {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ query, variables: { login, from: from.toISOString(), to: now.toISOString() } }),
    });
    if (!response.ok) throw new Error(`GitHub GraphQL request failed (HTTP ${response.status}).`);
    const data = await response.json();
    if (data.errors?.length || !data.data?.viewer || !data.data?.user) throw new Error("GitHub did not return both contribution calendars. Check token permissions and login.");
    return data.data;
  }
  const auth = await get(userToken);
  if (auth.viewer.login.toLowerCase() !== login.toLowerCase()) throw new Error("The user token must belong to the requested account.");
  const limited = await get(limitedToken);
  const authenticated = auth.viewer.contributionsCollection.contributionCalendar;
  const publicView = limited.user.contributionsCollection.contributionCalendar;
  return { login, from: from.toISOString(), to: now.toISOString(), authenticatedTotal: authenticated.totalContributions,
    limitedTotal: publicView.totalContributions, differingDays: compareDays(authenticated, publicView) };
}

async function main() {
  const login = process.argv[2];
  if (!login) throw new Error("Usage: node scripts/compare-contributions.mjs <github-login>");
  const result = await compare(login, process.env.CONTRIBUTION_USER_TOKEN, process.env.CONTRIBUTION_LIMITED_TOKEN);
  console.log(JSON.stringify(result, null, 2));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
