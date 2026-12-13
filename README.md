# Eternus Builds

A Deadlock stats site that shows what **Eternus-rank** players actually buy and play:

- **Tier list** (`/`): every hero's win rate, pick rate and KDA in Eternus matches over the last 30 days
- **Hero page** (`/hero/1`, etc.): the most-picked items, split into early, mid and late game, plus the most-used published builds

All data comes from the free public [Deadlock API](https://deadlock-api.com). The site refreshes it once an hour.

---

## 1. One-time setup (install the tools)

Open **PowerShell** and run:

```powershell
winget install OpenJS.NodeJS.LTS
```

```powershell
winget install Git.Git
```

Then **close and reopen PowerShell** (and VS Code or Claude, if they're open) so the new commands are found. Check that it worked:

```powershell
node -v
```

## 2. Run it on your computer

In PowerShell, go to this folder and install the packages. You only need to do this once:

```powershell
cd "$HOME\OneDrive\Documents\Deaqdlock app"
```

```powershell
npm install
```

Start the site:

```powershell
npm run dev
```

Open **http://localhost:3000** in your browser. Press `Ctrl + C` in PowerShell to stop it.

## 3. Put it online for your friends (free)

1. Create a free account at **https://github.com**, then create a **new empty repository** (for example `eternus-builds`).
2. Git is already set up in this folder with a first commit. Connect it to GitHub by running these commands, replacing `YOUR-NAME` with your GitHub username. A GitHub sign-in window will open the first time.

   ```powershell
   git remote add origin https://github.com/YOUR-NAME/eternus-builds.git
   git push -u origin main
   ```

   Optional: to keep your commits private, set the email to your GitHub no-reply address. You'll find it under GitHub → Settings → Emails.

   ```powershell
   git config user.email "YOUR-ID+YOUR-NAME@users.noreply.github.com"
   ```

   After making changes later, save them and push like this:

   ```powershell
   git add .
   git commit -m "Describe your change"
   git push
   ```

3. Go to **https://vercel.com**, sign up with your GitHub account, click **Add New → Project**, pick your repository and click **Deploy**. You don't need to change any settings.
4. After about a minute you get a link like `eternus-builds.vercel.app`. Send it to your friends.

Each time you `git push` new changes, Vercel updates the site automatically.

---

## Where things are

| File | What it does |
| --- | --- |
| `lib/api.ts` | Every call to the Deadlock API. |
| `lib/ranks.ts` | The ranks in the header switcher (Eternus = badges 110–116, Ascendant = 100–106). |
| `lib/stats.ts` | Math: win and pick rates, tier cutoffs (S ≥ 53% …), early/mid/late item grouping. |
| `app/page.tsx` | The tier list page. |
| `app/hero/[id]/page.tsx` | The hero page (items and builds). |
| `components/` | Reusable pieces: hero table, item icons, build cards. |

**Easy tweaks**
- **Add another rank to the switcher:** add a line to `RANKS` in `lib/ranks.ts` (for example `phantom: { label: "Phantom", min: 90, max: 96 }`).
- **Change tier cutoffs:** edit `tierFor` in `lib/stats.ts`.
- **Show more items per phase:** change `ITEMS_PER_PHASE` in `lib/stats.ts`.
- **Counter items:** use Eternus + Ascendant games (`HIGH_RANKS` in `lib/api.ts`). Change how many are shown (`COUNTERS_TO_SHOW`) or how many games an item needs (`COUNTER_MIN_MATCHES`) in `lib/stats.ts`.

Eternus is a small player pool, so less popular heroes may have only a few dozen matches. The site warns you when the data is thin.
