# @miz/react

Mizaniya Pay React components for the partner dashboard. Private package on GitHub Packages.

```jsonc
// package.json
"dependencies": { "@miz/react": "npm:@zakariabrahimi/miz-react@^0.2.0" }
```

```ini
# .npmrc (project)               # ~/.npmrc (each developer / CI): //npm.pkg.github.com/:_authToken=<token with read:packages>
@zakariabrahimi:registry=https://npm.pkg.github.com
```

```tsx
import '@miz/react/styles.css';
import { Button, DataTable, Toaster, notify } from '@miz/react';
// <html data-miz-theme="partner" dir="ltr">
```

Docs and live examples (web and mobile): https://miz-registry.vercel.app/docs/partner
