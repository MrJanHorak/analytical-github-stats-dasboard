# Comparing contribution calendars

This diagnostic makes two read-only GitHub GraphQL requests for the current UTC calendar year. It does not use or update the dashboard database. The first request uses `viewer`, matching the dashboard's contribution query; the second uses `user(login: ...)` with a separate token. Both requests use the same time range. It reports totals and individual dates that differ; a missing day is shown as null, not zero.

GitHub GraphQL requires authentication even for public data. Use a user token for the account being checked and a separate, least-privileged token that cannot access that user's private repositories or organizations. A token for the same account, or an installation token with private access, is not a public-only comparison. GitHub may include aggregate private counts when the user has chosen to share those counts. The second response depends on the token's actual permissions; this diagnostic does not establish that it has only public access.

With Node.js installed, set these variables in your local shell. Do not put tokens in the command line, repository, issues, or public CI logs. Output includes private activity totals and should be treated as sensitive.

```powershell
$env:CONTRIBUTION_USER_TOKEN = Read-Host "Account token"
$env:CONTRIBUTION_LIMITED_TOKEN = Read-Host "Separate limited-access token"
node scripts/compare-contributions.mjs MrJanHorak
Remove-Item Env:CONTRIBUTION_USER_TOKEN, Env:CONTRIBUTION_LIMITED_TOKEN
```

For macOS/Linux, set the two environment variables securely in the shell, run the same `node` command, then unset them. Never use your dashboard's `AUTH_SECRET` as a GitHub token. The user token must authenticate as the requested account. The comparison does not refresh tokens, and API totals can change while the two requests run.

Run its offline tests with `node --test scripts/compare-contributions.test.mjs`.
