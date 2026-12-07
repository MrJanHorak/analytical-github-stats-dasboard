import test from "node:test";
import assert from "node:assert/strict";
import { compare, compareDays } from "./compare-contributions.mjs";

const calendar = (days) => ({ totalContributions: days.reduce((sum, d) => sum + d.contributionCount, 0), weeks: [{ contributionDays: days }] });
const day = (date, contributionCount) => ({ date, contributionCount });

test("compares exact days and distinguishes absent dates from zero", () => {
  assert.deepEqual(compareDays(calendar([day("2026-01-01", 2), day("2026-01-02", 0)]), calendar([day("2026-01-01", 3)])),
    [{ date: "2026-01-01", authenticated: 2, limited: 3 }, { date: "2026-01-02", authenticated: 0, limited: null }]);
});
test("uses one date range, checks viewer identity, and compares only the requested user's public view", async () => {
  const calls = [];
  const response = (viewer, userCount) => ({ ok: true, json: async () => ({ data: {
    viewer: { login: viewer, contributionsCollection: { contributionCalendar: calendar([day("2026-01-01", 4)]) } },
    user: { login: "jan", contributionsCollection: { contributionCalendar: calendar([day("2026-01-01", userCount)]) } },
  } }) });
  const result = await compare("jan", "auth", "limited", new Date("2026-01-02T12:00:00Z"), async (_url, init) => {
    calls.push(init);
    return calls.length === 1 ? response("jan", 4) : response("other", 2);
  });
  assert.equal(result.authenticatedTotal, 4);
  assert.equal(result.limitedTotal, 2);
  assert.equal(result.differingDays.length, 1);
  assert.deepEqual(JSON.parse(calls[0].body).variables, JSON.parse(calls[1].body).variables);
  assert.match(calls[0].headers.authorization, /auth$/);
  await assert.rejects(() => compare("jan", "auth", "limited", new Date("2026-01-02T12:00:00Z"), async () => response("wrong", 1)), /must belong/);
});
test("fails safely when GitHub refuses a request", async () => {
  await assert.rejects(() => compare("jan", "secret", "limited", new Date("2026-01-02T12:00:00Z"), async () => ({ok:false,status:401})), /HTTP 401/);
});
