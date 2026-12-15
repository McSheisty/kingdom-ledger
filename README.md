# Kingdom Ledger

An independent trading companion for **Mount & Blade II: Bannerlord**. Pick a good, inspect towns on a stylized Calradia map, record prices you see in your campaign, compare a purchase town with a selling town, and estimate the gross difference for a quantity of goods.

## What it does

- Displays 21 towns and six trade goods on an interactive, schematic map.
- Marks relatively low purchase prices and high selling prices among **available observations** for the selected good.
- Shows source and observation date when one was provided on each town card.
- Calculates `(selling price − purchase price) × units` and explains when a required price is missing.
- Lists the six largest positive price differences among towns with data. Clicking a pair updates the map and comparison.
- Lets you add, edit, delete, search, export, and import personal observations. Supabase stores them when configured, with a browser copy for outages.
- Runs on desktop and mobile browsers; the map scrolls horizontally on narrow screens.

**Data honesty:** Built-in prices are invented examples for learning the interface. They are labeled “Illustrative sample,” have no observation dates, and can be turned off. They are not actual game prices. The map is original schematic artwork with approximate town positions. The app does not connect to Bannerlord, read save files, calculate safe/shortest routes, or know current market stock. Real prices change with supply and demand; see [TaleWorlds' development blog](https://www.taleworlds.com/en/Games/Bannerlord/Blog/107).

## Run locally

Install Node.js 20.9 or newer, then run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. For a production check, run `npm run typecheck`, `npm run build`, and `npm run start`.

## Connect Supabase

The app works locally without configuration, but its notes stay in that browser until Supabase is connected. For the MIS325 submission, set up Supabase because the app saves observations:

1. Create a Supabase project. In **Authentication → Sign In / Providers**, enable **Anonymous Sign-Ins**. The app creates a private anonymous session in each browser; it does not ask for an email or password.
2. In **SQL Editor**, open and run all of [`supabase/schema.sql`](supabase/schema.sql). It creates the observations table and row level security policies that limit each anonymous user to their own records.
3. In **Project Settings → API** (or **Connect**, if the interface has moved), copy the **Project URL** and **publishable key**. Copy `.env.example` to `.env.local`, fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and restart the dev server. Never use a secret or service role key in `NEXT_PUBLIC_` variables.
4. Open **My ledger** in the running app. It should say the notes are saved in Supabase. Add a price, reload, and confirm it remains. The app sends any existing browser notes to the database on its first successful connection.

An anonymous session belongs to that browser. Export a JSON backup to move notes to another browser or preserve them before clearing browser data. If Supabase is unavailable, the app shows a storage warning and keeps new or edited notes in its browser copy; reloading retries the connection. Delete requires a working cloud connection so a deleted record cannot reappear during recovery.

## Publish for MIS325

1. Push the committed project to a **public GitHub repository**. Commit `package-lock.json`, `.env.example`, and `supabase/schema.sql` with the source. The `.gitignore` excludes `.env.local`, `node_modules`, and `.next`.
2. Create and configure the Supabase project as described above.
3. On [Vercel](https://vercel.com/), choose **Add New → Project**, import the GitHub repository, keep the **Next.js** framework preset, and add both `NEXT_PUBLIC_` environment variables with the same values from `.env.local` **before deploying**. These browser variables are built into the site during deployment. Redeploy if you change them.
4. Open the Vercel URL in a fresh browser, check that **My ledger** says Supabase is connected, add a price, reload, and check that the entry remains. Confirm the footer reads **Made for MIS325**.
5. Put the public GitHub and Vercel production URLs in the Stage 2 form. No test email/password is needed because the app signs in anonymously.
6. Record a demo under five minutes. Suggested flow: choose a good; inspect a town and its source; choose an opportunity; adjust quantity; add a personal observation; show the changed result; edit the observation; reload; export a backup; turn off sample prices.

Keep the deployed app and its Supabase project accessible through grading. The course checklist specifically asks that a Supabase project remain active through December 22.

## Project sources and differentiation

- [BannerlordDB](https://bannerlorddb.com/) offers a broad encyclopedia, trade information, and interactive map.
- [Anton Hoyer's Bannerlord tools](https://antonhoyer.com/bannerlord/) discuss more advanced route planning and save based analysis.
- Kingdom Ledger uses an item-first workflow centered on *your* dated observations and a transparent gross-profit estimate. Sample data are explicitly fictional.

This is an independent class project and is not affiliated with TaleWorlds Entertainment. No image assets from the game or third-party maps are bundled.
