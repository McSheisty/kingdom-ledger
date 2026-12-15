import { createClient } from "@supabase/supabase-js";
import { Observation, isValidRecord } from "@/lib/data";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// This client only uses the public key. Ownership is enforced by the SQL RLS policies.
export const cloudClient = url && key ? createClient(url, key, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
}) : null;

type CloudRow = {
  id: string;
  owner_id: string;
  town_id: string;
  good_id: string;
  buy_price: number | null;
  sell_price: number | null;
  observed_at: string | null;
  note: string;
  updated_at: string;
};

export function toCloudRow(record: Observation, ownerId: string): CloudRow {
  return {
    id: record.id, owner_id: ownerId, town_id: record.townId,
    good_id: record.goodId, buy_price: record.buyPrice, sell_price: record.sellPrice,
    observed_at: record.observedAt, note: record.note, updated_at: record.updatedAt,
  };
}

function fromCloudRow(row: CloudRow): Observation | null {
  const record = {
    id: row.id, townId: row.town_id, goodId: row.good_id,
    buyPrice: row.buy_price, sellPrice: row.sell_price, observedAt: row.observed_at,
    note: row.note, updatedAt: row.updated_at, source: "personal",
  };
  return isValidRecord(record) ? record : null;
}

// Migrate existing browser notes on first connection; preserve the newest edit of
// each ID when a browser cache and its anonymous user's cloud records both exist.
export async function connectCloud(localRecords: Observation[]) {
  if (!cloudClient) return null;
  const { data: sessionResult, error: sessionError } = await cloudClient.auth.getSession();
  if (sessionError) throw sessionError;
  let user = sessionResult.session?.user;
  if (!user) {
    const { data, error } = await cloudClient.auth.signInAnonymously();
    if (error || !data.user) throw error || new Error("Anonymous sign-in failed");
    user = data.user;
  }
  const rows: CloudRow[] = [];
  // Supabase projects commonly cap each response at 1,000 rows.
  for (let start = 0; start < 2000; start += 1000) {
    const { data, error: readError } = await cloudClient.from("trade_observations")
      .select("id,owner_id,town_id,good_id,buy_price,sell_price,observed_at,note,updated_at")
      .eq("owner_id", user.id).order("id").range(start, start + 999);
    if (readError) throw readError;
    rows.push(...((data || []) as CloudRow[]));
    if (!data || data.length < 1000) break;
  }
  const remoteRecords = rows.map((row) => fromCloudRow(row))
    .filter((record): record is Observation => record !== null);
  const merged = new Map(remoteRecords.map((record) => [record.id, record]));
  const toUpload: Observation[] = [];
  for (const local of localRecords) {
    const remote = merged.get(local.id);
    if (!remote || local.updatedAt > remote.updatedAt) {
      merged.set(local.id, local);
      toUpload.push(local);
    }
  }
  if (toUpload.length) {
    const { error: writeError } = await cloudClient.from("trade_observations")
      .upsert(toUpload.map((record) => toCloudRow(record, user.id)), { onConflict: "id" });
    if (writeError) throw writeError;
  }
  return { userId: user.id, records: [...merged.values()].slice(0, 2000) };
}
