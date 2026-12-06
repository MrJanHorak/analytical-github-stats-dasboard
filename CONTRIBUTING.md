# Contributing to GitHub Repo Stats

Small fixes, documentation improvements, and reproducible bug reports are welcome. For a new feature or behavior change, open an issue before writing the patch so we can agree on scope.

## Report an issue

Check for an existing report. Describe what you expected, what happened, your environment, and the smallest way to reproduce the problem. Follow the project notes below and share only redacted logs or sample data. Report security issues privately as described in the [Security policy](SECURITY.md).

## Send a pull request

1. Follow the setup instructions in the README and branch from the default branch.
2. Keep the change focused. Explain why it is needed and link the relevant issue.
3. Run the relevant checks or manual reproduction. Say what passed and what you could not test. Add or update tests or documentation when they would help.
4. Identify any third-party code, data, or assets and their licenses. Submit only material you have permission to share. Do not include secrets or private information.

## Project-specific checks

Use built-in demo data and show the affected view or sync step. Include the deployment mode, GitHub scopes (names only), and sanitized HTTP status or workflow output. For sync changes, cover pagination, retries, or migrations as applicable. Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` for executable changes.

Keep the following out of public issues, PRs, and fixtures: access tokens, private repository names, production exports, and identifiable screenshots.
