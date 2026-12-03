<p align="center">
  <img src="public/favicon.svg" width="84" height="84" alt="Runway Cash logo" />
</p>

<h1 align="center">Runway Cash 💸</h1>

<p align="center"><strong>Add your balance once. Watch it last.</strong></p>

Runway Cash is a client-side balance and expense tracker. You enter the money you have, say how many
days it needs to cover, and every expense you log updates a live countdown: what is left, what you
can safely spend today, when the balance runs out, and where the money is going.

There is **no sample data**. The app starts empty and stays empty until you add your own balance and
expenses. Everything is stored in your browser's `localStorage` — no accounts, no server, no bank
connection.

## Features

- **One-time balance setup** — enter the amount you actually have and the runway length (7–365 days).
  Later top-ups are recorded as income, so the ledger always reconciles.
- **Live runway math** — balance remaining, safe-to-spend per day, average daily burn, projected
  balance at the end of the runway and the projected date the money runs out.
- **Expense ledger** — add, edit and delete entries with category, date and note. Search, filter by
  category or type, and sort by newest or largest.
- **Graphs that respond instantly** — cumulative spend vs an even daily plan, projected trajectory,
  last 14 days of daily bars, category donut and a full category breakdown.
- **Financial health score** — four weighted checks (pace, daily allowance, buffer, consistency)
  with plain-language explanations and dynamic warnings.
- **"Can I afford it?" simulator** — test any amount before buying. See the verdict plus a
  before/after matrix for money left, safe daily spend, projected end and health score, then log it
  in one click.
- **apple.com-style layout** — a thin translucent global bar, a section tab bar under it, a
  centred hero, spec rows and pill buttons, in matching day and night themes.
- **Update balance any time** — correct the money you actually have from the top bar, the hero or
  Settings. The difference is saved as one adjustment entry, so totals always reconcile.
- **Saved in your browser** — every change is written to `localStorage` immediately. Close the tab and
  reopen and your balance, runway settings and every expense are exactly where you left them, with no
  sign-in. Settings shows the last save time, plus JSON backup, restore and reset.
- **Interactive and accessible** — keyboard shortcut `n` to add an expense, instant toasts, visible focus
  rings, comfortable touch targets and reduced-motion support.

## How the numbers work

```
Total funds      = starting balance + funds added later
Remaining        = total funds − expenses
Days left        = runway days − days elapsed (inclusive)
Safe per day     = remaining ÷ days left
Projected end    = remaining − (average daily spend × days left)
```

The "even plan" line in the chart is `total funds ÷ runway days`, so you can see immediately whether
you are spending faster or slower than the runway allows.

## Run locally

```bash
bun install      # or: npm install
bun run dev      # or: npm run dev
```

Open the printed localhost URL. Build for production with:

```bash
bun run build    # outputs to dist/
bun run preview  # serve the production build
```

## Android app

`public/runway-cash.apk` is Runway Cash as an Android app: a small native shell with the built
web app (and this same storage) bundled inside, so it works offline and keeps your data on the
phone. The site links to it from the bottom-left corner button.

```bash
# needs JDK 17+ and an Android SDK with platforms;android-34 + build-tools;34.0.0
JAVA_HOME=/path/to/jdk ANDROID_SDK_ROOT=/path/to/sdk ./android/build-apk.sh
```

Rebuild it whenever the web app changes; the script runs `bun run build`, copies `dist/` into the
APK and signs the result with `android/runway.keystore`, so a new APK installs over the old one.

## Deploy to GitHub Pages

1. Push this project to a GitHub repository (default branch `main`).
2. In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
3. The included workflow (`.github/workflows/deploy.yml`) builds and publishes on every push to
   `main`, and can also be run manually from the Actions tab.

`vite.config.js` uses `base: './'`, so the build works from a project subpath
(`https://<user>.github.io/<repo>/`) without extra configuration. The same `dist/` folder also drops
onto Netlify, Vercel or any static host.

## Project structure

```
runway-cash/
├── index.html                 # page shell, meta/OG tags, PWA links
├── vite.config.js             # base './', vendor chunk split
├── package.json / bun.lock
│
├── public/                    # copied to dist/ as-is (no build step)
│   ├── manifest.webmanifest   # installable app metadata
│   ├── sw.js                  # offline service worker
│   ├── icons/                 # 192 / 512 / maskable / apple-touch icons
│   ├── favicon.svg
│   ├── og.jpg                 # social preview image
│   ├── robots.txt · sitemap.xml
│   ├── tools.css              # styles for the standalone guide pages
│   ├── how-long-will-my-money-last.html
│   ├── safe-to-spend-calculator.html
│   └── privacy.html
│
├── android/                   # the Android app (thin native shell)
│   ├── build-apk.sh          # bundles dist/ and builds public/runway-cash.apk
│   ├── runway.keystore       # local signing key, so rebuilds install as updates
│   └── app/                  # manifest, theme, launcher icon, MainActivity.java
│
├── scripts/
│   └── make-icons.ps1         # regenerates the PNG app icons from the logo
│
└── src/
    ├── main.jsx               # React root + service worker registration
    ├── App.jsx                # shell, tabs, modals, keyboard shortcut
    ├── styles/index.css       # design tokens, layout, components, motion
    ├── pages/                 # one file per screen, plus the lazy loader map
    │   ├── loadPage.js        # page loaders used for code splitting
    │   ├── Onboarding.jsx     # first-run balance setup
    │   ├── Dashboard.jsx      # hero balance, metrics, charts, insights
    │   ├── Expenses.jsx       # searchable ledger
    │   ├── Analytics.jsx      # trajectory, bars, donut, reconciliation
    │   ├── Savings.jsx        # money set aside instead of spent
    │   ├── Simulator.jsx      # affordability check
    │   └── Settings.jsx       # balance, runway, theme, backup
    ├── components/
    │   ├── layout/            # GlobalNav, LocalNav, Footer, Intro
    │   ├── ui/                # Logo, Modal, ConfirmDialog, Toast
    │   ├── finance/           # ShareCard, TransactionModal/Row,
    │   │                      # BalanceModal, TrajectoryChart
    │   └── tour/              # guided Tour
    ├── context/
    │   ├── FinanceContext.jsx # state, persistence, actions, toasts
    │   ├── financeContextDef.js
    │   └── useFinance.js
    ├── data/
    │   ├── constants.js       # categories and presets (no sample data)
    │   └── navigation.js
    └── utils/
        ├── finance.js         # pure calculation engine and simulator
        ├── format.js          # currency and date helpers
        └── chartTheme.js
```

`dist/` is generated by the build and is not committed.

## Performance notes

- The dashboard is the only screen in the first bundle; the other five are separate chunks,
  prefetched when the browser is idle or as soon as you hover/focus their tab, so switching
  screens does not wait on the network.
- Charts, React and icons are split into their own long-lived vendor chunks.
- Saves are written to `localStorage` immediately; the “last saved” label updates at most every
  two seconds so a save does not trigger a second render of the app.
- The service worker keeps the shell and assets available offline after the first visit.

## License

MIT
