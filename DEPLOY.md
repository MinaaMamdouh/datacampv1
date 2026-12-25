# Deploying the DataCamp dashboard (Vercel + Neon Postgres)

The app is a Next.js 15 app. Locally it runs on SQLite (`prisma/dev.db`); on
Vercel it runs on Postgres, with certificate files in a private Vercel Blob
store instead of a folder on disk.

Everything below assumes the code is in a GitHub repository and you have a
Vercel account.

---

## 1. Environment variables

Set these in Vercel: Project → Settings → Environment Variables. Add them for
Production (and Preview if you want preview deploys to work).

| Variable | Required | What it is for |
| --- | --- | --- |
| `DATABASE_URL` | **yes** | The Postgres connection string from Neon. Used at build time to create the tables, and at runtime for every query. Use Neon's **direct** connection string, not the `-pooler` one, and keep `?sslmode=require`. |
| `ADMIN_EMAIL` | **yes** | The email of the first admin account. On the first start, if the database has no admin at all, the app creates this account as ADMIN + APPROVED, so there is somebody who can approve join requests. |
| `ADMIN_PASSWORD` | **yes** | That account's password. At least 8 characters. Set a real one now: there is no "change my password" screen in the app, and the app never overwrites an existing account, so this is the password you will sign in with. |
| `ADMIN_NAME` | optional | The display name for that admin. Defaults to `Admin`. |
| `BLOB_STORE_ID` + `VERCEL_OIDC_TOKEN` | for uploads | Added automatically when you connect a Vercel Blob store to the project (see step 4). `BLOB_READ_WRITE_TOKEN` works too, if you tick "add a read-write token" when connecting. Without one of these, certificate uploads fail on Vercel because its filesystem is read-only. |
| `RESET_LINK_MODE` | strongly recommended: `hidden` | With it unset, the "forgot password" page prints the reset link on screen instead of emailing it, which lets anybody reset anybody's password. Set it to `hidden` on a public deployment. |
| `DATACAMP_VERIFY_URL` | optional | Only when the real DataCamp certificate-check endpoint is known. Without it, uploads are queued for admin review, which is the intended behaviour for now. |
| `COOKIE_SECURE` | optional | Set to `1` only on a non-Vercel HTTPS host. On Vercel the session cookie is already `secure` in production. |
| `CERTIFICATE_DIR` / `UPLOAD_DIR` | local only | A folder for certificate files on a machine with a real disk. Ignored on Vercel when a Blob store is connected. |

`NODE_ENV`, `VERCEL` and `NEXT_RUNTIME` are set by the platform. Do not add them.

---

## 2. Postgres (Neon)

1. Create a project at neon.tech. Pick the region closest to where the Vercel
   functions will run.
2. In the project's **Connect** dialog, switch the connection string to
   **Direct connection** (not the pooled one) and copy it. It looks like
   `postgresql://user:password@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require`.
3. That whole string is `DATABASE_URL`.

You do not need to create any tables by hand: the build creates them.

---

## 3. First deploy, in order

1. Push the project to GitHub.
2. Vercel → **Add New… → Project** → import the repository.
   Framework preset: Next.js. Leave the root directory as it is.
3. Before clicking Deploy, open **Environment Variables** and add
   `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (and `ADMIN_NAME`,
   `RESET_LINK_MODE=hidden`).
4. Optional but needed before anyone uploads a certificate:
   Project → **Storage** → **Create** → **Blob**. Give it a name, choose the
   region, and choose **Private** access (this cannot be changed later). After
   the store is created, open its **Projects** tab → **Connect to Project** →
   pick this project and the environments. That is all: the app picks up
   `BLOB_STORE_ID` and authenticates through Vercel's OIDC token, so you do not
   have to copy a secret by hand.
5. **Deploy.**

What the build does (`npm run vercel-build`, which Vercel runs automatically
because that script exists):

```
node scripts/postgres-schema.mjs      # writes the Postgres schema from the SQLite one
prisma generate --schema ...          # Prisma client for Postgres
prisma db push --schema ...           # creates/updates the tables in Neon
node scripts/seed-tracks.mjs          # fills the track list (no-op once it is there)
node scripts/tips-audio-manifest.mjs  # list of tip recordings
next build
```

6. When the deploy is ready, open `https://<your-app>/login` and sign in with
   `ADMIN_EMAIL` and `ADMIN_PASSWORD`. You land on the admin dashboard.
   The first start created that account; you will see
   `[bootstrap] created the first admin …` in the function logs.
7. Send the cohort the `/join` link. Requests arrive under Admin → join
   requests, where you approve them.

---

## 3b. The track list (seeded by the build)

A fresh database has no tracks. The build fills them in: `node
scripts/seed-tracks.mjs` runs as part of `vercel-build`, right after the tables
are created, and adds the ten DataCamp tracks and their 97 courses from
`prisma/seed-data/courses.json`.

- It touches tracks and courses only. No members, no certificates, no posts, no
  points.
- It is idempotent: on later deploys it updates what is already there and
  creates nothing.
- If it cannot reach the database, or the roadmap file is missing, it fails and
  the deploy fails with it, rather than shipping an app with an empty track
  list.

You do not need to run anything by hand for a deploy. The command still works
standalone if you want to re-seed later, for example after editing
`courses.json` without a new deploy:

```
node scripts/seed-tracks.mjs
```

That reads `DATABASE_URL` from `.env`, so point it at the Neon connection string
for that run. It generates the Prisma client for whichever database the URL
points at, which means that after running it against Neon your local client is
the Postgres one until you run `npx prisma generate` again.

## 4. Things that fail quietly, and what to check

- **Build command overridden.** If the Vercel project has a custom Build
  Command of `next build`, the tables are never created and every page returns
  a 500 ("table does not exist"). Check that Settings → Build & Development
  Settings shows `npm run vercel-build`.
- **No `ADMIN_EMAIL` / `ADMIN_PASSWORD`.** The deploy succeeds and then nobody
  can sign in, so no join request can ever be approved. The log line says
  `[bootstrap] ADMIN_EMAIL / ADMIN_PASSWORD not set, nothing to do.`
- **No Blob store connected.** Pages work, but uploading a certificate fails
  with a storage error, and anything already uploaded to a local folder stays
  on that machine.
- **`RESET_LINK_MODE` left unset.** The reset link is shown on screen to
  whoever asks for it. On a public URL that is an account takeover.
- **The track list is empty.** That means the seeding step did not run or
  failed. It is part of the build, so check the deploy log for `seed-tracks`;
  the build is meant to fail rather than deploy without tracks.
- **Data does not travel.** A fresh Postgres database is empty: no members, no
  certificates, no posts. `prisma/dev.db` stays on your laptop. Do not run
  `npm run db:pg:seed` against production: it creates certificate rows that
  point at image files which only exist on your machine, so those downloads
  break. Create real accounts through `/join`.
- **Pooled Neon URL.** `prisma db push` at build time is more reliable over the
  direct connection. If you later switch `DATABASE_URL` to the pooled one for
  runtime, add `&pgbouncer=true&connection_limit=1` and keep a separate direct
  URL for the build.
- **Changing `ADMIN_PASSWORD` later does nothing.** The bootstrap only acts
  when the database has no admin at all; it never rewrites an existing
  account. Treat the first password as final.

---

## 5. Local development is unchanged

```
npm install
npm run setup     # prisma generate + db push + seed, on SQLite
npm run dev
```

The SQLite path needs no environment variables beyond the ones in `.env`.
