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

The app works locally without configuration, but its notes stay in that browser until Supabase is connected. To enable database-backed notes:

1. Create a Supabase project. In **Authentication → Sign In / Providers**, enable **Anonymous Sign-Ins**. The app creates a private anonymous session in each browser; it does not ask for an email or password.
2. In **SQL Editor**, open and run all of [`supabase/schema.sql`](supabase/schema.sql). It creates the observations table and row level security policies that limit each anonymous user to their own records.
3. In **Project Settings → API** (or **Connect**, if the interface has moved), copy the **Project URL** and **publishable key**. Copy `.env.example` to `.env.local`, fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and restart the dev server. Never use a secret or service role key in `NEXT_PUBLIC_` variables.
4. Open **My ledger** in the running app. It should say the notes are saved in Supabase. Add a price, reload, and confirm it remains. The app sends any existing browser notes to the database on its first successful connection.

An anonymous session belongs to that browser. Export a JSON backup to move notes to another browser or preserve them before clearing browser data. If Supabase is unavailable, the app shows a storage warning and keeps new or edited notes in its browser copy; reloading retries the connection. Delete requires a working cloud connection so a deleted record cannot reappear during recovery.

## Deploy

1. Configure the Supabase project as described above.
2. Push the source to a GitHub repository. Keep `.env.local`, `node_modules`, and `.next` out of the repository; the included `.gitignore` excludes them.
3. On [Vercel](https://vercel.com/), import the GitHub repository with the **Next.js** framework preset. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` with your project values **before deploying**. These public variables are built into the site during deployment, so redeploy if they change.
4. Open the deployed site in a fresh browser. **My ledger** should say Supabase is connected. Add a price, reload, and confirm it remains.

No email/password test account is needed: the app creates an anonymous session for each browser.

## Related tools and design

- [BannerlordDB](https://bannerlorddb.com/) offers a broad encyclopedia, trade information, and interactive map.
- [Anton Hoyer's Bannerlord tools](https://antonhoyer.com/bannerlord/) discuss more advanced route planning and save based analysis.
- Kingdom Ledger uses an item-first workflow centered on *your* observations and a transparent gross-profit estimate. Sample data are explicitly fictional.

This is an independent fan project and is not affiliated with TaleWorlds Entertainment. No image assets from the game or third-party maps are bundled.
