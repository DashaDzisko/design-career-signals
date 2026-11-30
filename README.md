# Design Career Signals

A small static site on the state of design hiring in the European Union. It reads public posting counts, and it keeps a short list of the reports those counts come from.

The page is a narrow grid of cards: how many ads are posted, which member states carry them, seniority, pay, remote and on-site, tools, and AI wording. Every figure links to the page it came from.

Source: [github.com/DashaDzisko/design-career-signals](https://github.com/DashaDzisko/design-career-signals).

## Run it locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:4317](http://127.0.0.1:4317).

To build the static site:

```bash
npm run build
```

The build checks `data/signals.json`, then writes the site to `out/`. Any static host can serve that folder. There are no environment variables.

## Update the data

All numbers, notes, and article links live in one file:

```text
data/signals.json
```

Edit that file, then check it:

```bash
npm run check
npm run check:links
npm run dev
```

`npm run check` confirms the file has the fields the site expects. `npm run check:links` requests every source URL and fails on a 404 or 410. A site that answers a bot with 403 is printed as a warning and does not fail the check.

A weekly refresh:

1. Open each source already in the file and copy the new figure, date, and wording.
2. Set `meta.lastUpdated` to `YYYY-MM-DD` and `meta.lastUpdatedLabel` to the same day, written like `30 Nov 2026`.
3. Add a card or a reading by copying an existing object of the same `type`. Keep `id` unique.
4. Drop any link that now 404s.
5. Run the two checks above and look at the page.
6. Commit `data/signals.json`. On Vercel, a push to the production branch deploys it.

### What a card can be

`region` is `market`, `countries`, `craft`, or `all`. The filters on the page use it. `all` stays visible on Market, Countries, and Craft.

| `type` | Use it for | Extra fields |
| --- | --- | --- |
| `intro` | The opening card | `sources` may be empty |
| `metric` | One big figure | `value`, optional `direction` (`up`, `down`, `flat`), optional `calculated` |
| `pair` | Two figures that must not be averaged | `left` and `right`, each with `value`, `label`, `note` |
| `bands` | A few comparable blocks | `items[]` with `label`, `value` (a positive number, used only for height), `display`, `tone` (`soft`, `mid`, `dark`) |
| `bars` | A skill or share list | `items[]` with `label`, `value` (a positive number, used only for length), `display` |
| `ruler` | A vertical tick scale | `items[]` with `value`, `display`, `label` |
| `list` | Named counts | `items[]` with `label`, `value` |
| `note` | A short reading in prose | `detail` |
| `quotes` | Lines from postings | `quotes[]` with `text`, `role`, `org` |
| `sample` | Ads you opened yourself | `rows[]` with `org`, `role`, `where`, `finding`, `tone` (`workflow`, `product`, `classic`), `url` |
| `reading` | An article or report | one `sources` entry; the card links there |

Every card except `intro` needs at least one `sources` entry: `name`, `url` (https), and `asOf`.

`detail` is the sentence under the title. `aside` is the smaller caveat under it.

### Rules for a number

- Copy the figure the source printed. Do not invent a total, a percentage, or a sample size.
- If you calculate a share from counts the source did print, set `"calculated": true` and write the division in `detail` (`229 of 4,024`).
- If you read ads yourself, say how many, which day, and link each posting. A handful of ads is a sample. It is not a market share.
- Keep each board separate. Get U Hired's European Union flow, Ashney's Europe page, and karriere.at do not count the same thing.
- The live boards move every day. A number in the file is the snapshot dated in `asOf`, not a promise about tomorrow.

## Deploy to Vercel

The project is a Next.js static export (`output: "export"` in `next.config.ts`). Vercel builds it with no extra settings.

1. Create a Vercel account at [vercel.com](https://vercel.com).
2. The project is already on GitHub: [DashaDzisko/design-career-signals](https://github.com/DashaDzisko/design-career-signals).
3. In Vercel, choose **Add New Project** and import `DashaDzisko/design-career-signals`. If the import list is empty, install the Vercel GitHub app and grant it that repository.
4. Framework preset: **Next.js**. Root directory: the repository root. No environment variables.
5. Deploy. The production branch is the branch you select, usually `main`.

After that, a push to the production branch rebuilds the site. Updating the board is a commit to `data/signals.json`.

### Deploy from your machine

```bash
npm install
npx vercel login
npx vercel
```

The first `vercel` command links the folder to a Vercel project and uploads a preview. `npx vercel --prod` publishes it. Still no environment variables.

### What you need before Vercel can connect

- A Vercel account, signed in as the owner.
- Access from that Vercel account to [DashaDzisko/design-career-signals](https://github.com/DashaDzisko/design-career-signals). The repository is public.
- Nothing else. There is no database, no API key, and no build secret.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Local site on port 4317 |
| `npm run check` | Validates `data/signals.json` |
| `npm run check:links` | Validates the file, then requests every source URL |
| `npm run build` | Validates the file and writes `out/` |
| `npm run lint` | ESLint |
