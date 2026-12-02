# Changesets

Every PR that changes `@miz/react` adds a changeset:

```bash
pnpm changeset        # pick @miz/react, choose patch / minor / major, describe the change
```

On `main`, the Release workflow opens a "Version packages" PR that bumps versions and updates
CHANGELOG.md. Merging it publishes `@zakariabrahimi/miz-react` to GitHub Packages.
