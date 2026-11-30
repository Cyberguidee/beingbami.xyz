# beingbami.xyz

Monorepo-style workspace containing two separate static sites.

## Sites

| Site | Directory | Domain | Purpose |
| --- | --- | --- | --- |
| Main portfolio | `/` (root) | `beingbami.xyz` | Portfolio, work, about, testimonials, contact |
| Playground | `/pg` | `pg.beingbami.xyz` | Gallery of random projects and experiments |

## Main site (`/`)

```text
/
  index.html
  about/index.html
  contact/index.html
  testimonials/index.html
  work/
    index.html
    <slug>/index.html
  src/
    main.js
    styles.css
  public/
  package.json
  vite.config.js
  vercel.json
```

### Dev

```bash
npm install
npm run dev      # http://localhost:5175
npm run build
```

## Playground (`/pg`)

See [`pg/README.md`](./pg/README.md).

```bash
cd pg
npm install
npm run dev      # http://localhost:5176
npm run build
```

## Deployment

- **beingbami.xyz**: Vercel project with root directory `/`.
- **pg.beingbami.xyz**: Separate Vercel project with root directory `pg`.
