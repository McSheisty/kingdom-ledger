"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownLeft, ArrowRight, ArrowUpRight, BookOpen, ChevronDown,
  CircleHelp, Compass, Download, Info, MapPin, Plus,
  Search, SlidersHorizontal, Sparkles, Trash2, Upload, X,
} from "lucide-react";
import {
  GOODS, GoodId, Observation, SAMPLE_OBSERVATIONS, TOWNS,
  formatDenars, isValidRecord, townById,
} from "@/lib/data";
import { cloudClient, connectCloud, toCloudRow } from "@/lib/cloud";

const RECORDS_KEY = "kingdom-ledger-observations-v1";
const SAMPLES_KEY = "kingdom-ledger-show-samples-v1";
const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

type Dialog = "records" | "editor" | "about" | null;
type Tone = "buy" | "sell" | "both" | "unknown" | "recorded";
type StorageStatus = "local" | "connecting" | "cloud" | "error";

function MapArtwork({ buyTownId, sellTownId }: { buyTownId: string; sellTownId: string }) {
  const buy = townById(buyTownId);
  const sell = townById(sellTownId);
  return (
    <svg className="map-art" viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <radialGradient id="sea"><stop stopColor="#344e52"/><stop offset="1" stopColor="#1a333a"/></radialGradient>
        <linearGradient id="mainland" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#798071"/><stop offset=".54" stopColor="#777e6d"/><stop offset="1" stopColor="#9b8b6c"/></linearGradient>
        <linearGradient id="desert" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#b3a17a"/><stop offset="1" stopColor="#c7a974"/></linearGradient>
        <pattern id="grain" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M0 44 44 0M-12 12 12 -12" stroke="#fff" strokeOpacity=".04" strokeWidth="1"/></pattern>
        <pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0V100" fill="none" stroke="#fff" strokeOpacity=".065"/></pattern>
        <filter id="shadow"><feDropShadow dx="0" dy="9" stdDeviation="13" floodColor="#0b1c1d" floodOpacity=".38"/></filter>
      </defs>
      <rect width="1000" height="620" fill="url(#sea)"/>
      <rect width="1000" height="620" fill="url(#grid)"/>
      <path d="M63 37 136 25 180 53 249 39 294 57 351 42 417 51 474 24 553 32 613 22 672 38 752 33 815 55 889 40 946 73 963 119 938 156 956 211 931 255 964 324 941 366 956 416 911 470 849 463 818 497 757 474 716 498 664 478 610 516 559 511 518 527 469 491 427 493 387 472 331 495 285 473 244 507 186 493 132 468 99 422 56 407 47 355 74 306 45 265 65 224 49 181 65 145 49 91Z" fill="url(#mainland)" stroke="#d3be94" strokeOpacity=".65" strokeWidth="3" filter="url(#shadow)"/>
      <path d="M71 454 146 486 194 508 246 499 310 512 355 496 419 510 479 501 525 528 580 515 627 523 678 507 735 518 787 499 835 503 876 478 924 497 940 541 891 566 819 566 764 581 698 562 654 581 591 565 530 590 455 572 391 591 326 566 264 575 205 557 149 566 99 539 61 509Z" fill="url(#desert)" stroke="#d4bd90" strokeOpacity=".65" strokeWidth="3" filter="url(#shadow)"/>
      <path d="M82 64 235 55 310 101 313 183 247 203 141 174 69 184Z" fill="#b4a77e" opacity=".15"/>
      <path d="M280 137 395 104 493 155 448 283 330 315 277 227Z" fill="#365c46" opacity=".19"/>
      <path d="M507 260 710 224 805 292 811 423 710 473 529 438 463 337Z" fill="#c5b19a" opacity=".12"/>
      <path d="M809 158 918 143 949 236 912 404 835 455 766 366Z" fill="#ad905e" opacity=".15"/>
      <path d="M178 473c26-37 66-24 80-60 15-38 59-24 76-54m90-95c15-28 49-41 74-69m81 301c42-37 90-48 118-90" fill="none" stroke="#253d3a" strokeOpacity=".35" strokeWidth="6"/>
      <path d="M155 433c34-24 83-22 113-53 44-45 90-23 119-76 33-58 91-47 118-78M622 423c41-17 75-47 110-44 42 4 65-41 103-57" fill="none" stroke="#e7ddbe" strokeOpacity=".27" strokeWidth="1.5" strokeDasharray="3 7"/>
      <path d="M109 295q70-14 119 24t94 8m44-63q62-36 101-13t73 4m64-94q73 36 124 6t101-3M225 450q53-35 110-24t80-24m158-73q88-24 131 26t94 20" fill="none" stroke="#e5d4aa" strokeOpacity=".16" strokeWidth="2"/>
      <g fill="none" stroke="#263c39" strokeOpacity=".37" strokeWidth="2">
        <path d="m271 139 19-23 21 26 15-20 19 18m-104 93 22-27 20 28 15-20 19 20m154-148 23-30 20 29 17-24 25 23m113-30 21-27 20 24 15-21 19 19m-238 263 15-20 18 17 18-22 17 20m160 58 19-27 20 23 20-20 16 19"/>
      </g>
      <g className="region-labels" fill="#233c38" fontFamily="Georgia,serif" fontSize="15" fontWeight="700" letterSpacing="4" opacity=".48">
        <text x="112" y="276">VLANDIA</text><text x="298" y="221">BATTANIA</text>
        <text x="516" y="111">STURGIA</text><text x="552" y="402">THE EMPIRE</text>
        <text x="835" y="297">KHUZAIT</text><text x="432" y="545">ASERAI</text>
      </g>
      <g fill="#d1d6ca" fontFamily="Georgia,serif" fontStyle="italic" fontSize="17" letterSpacing="3" opacity=".39"><text x="365" y="460">Perassic Sea</text><text x="52" y="595">Western Sea</text></g>
      <rect width="1000" height="620" fill="url(#grain)"/>
      {buy && sell && buy.id !== sell.id && <g>
        <line x1={buy.x * 10} y1={buy.y * 6.2} x2={sell.x * 10} y2={sell.y * 6.2} stroke="#182a2b" strokeOpacity=".42" strokeWidth="7"/>
        <line x1={buy.x * 10} y1={buy.y * 6.2} x2={sell.x * 10} y2={sell.y * 6.2} stroke="#f9dfaa" strokeWidth="2.5" strokeDasharray="7 7"/>
      </g>}
      <path d="M938 50v56m-28-28h56m-28-20 7 20-7 20-7-20Z" fill="none" stroke="#efe5c5" strokeWidth="1.5" opacity=".55"/>
      <text x="938" y="35" fill="#efe5c5" fontFamily="Georgia,serif" textAnchor="middle" fontSize="16" opacity=".7">N</text>
    </svg>
  );
}

export default function Home() {
  const [goodId, setGoodId] = useState<GoodId>("hardwood");
  const [selectedTownId, setSelectedTownId] = useState("seonon");
  const [buyTownId, setBuyTownId] = useState("seonon");
  const [sellTownId, setSellTownId] = useState("sanala");
  const [quantity, setQuantity] = useState("30");
  const [records, setRecords] = useState<Observation[]>([]);
  const [showSamples, setShowSamples] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const [storageStatus, setStorageStatus] = useState<StorageStatus>(cloudClient ? "connecting" : "local");
  const [saving, setSaving] = useState(false);
  const cloudUserId = useRef<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTown, setFormTown] = useState("seonon");
  const [formGood, setFormGood] = useState<GoodId>("hardwood");
  const [formBuy, setFormBuy] = useState("");
  const [formSell, setFormSell] = useState("");
  const [formDate, setFormDate] = useState("");
  const [formNote, setFormNote] = useState("");
  const [formError, setFormError] = useState("");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");
  const importInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let savedRecords: Observation[] = [];
    let cancelled = false;
    try {
      const saved = JSON.parse(localStorage.getItem(RECORDS_KEY) || "[]");
      if (Array.isArray(saved)) savedRecords = saved.filter(isValidRecord).slice(0, 2000);
      setRecords(savedRecords);
      setShowSamples(localStorage.getItem(SAMPLES_KEY) !== "false");
    } catch { /* Fresh ledger if browser storage cannot be read. */ }
    setHydrated(true);
    if (cloudClient) {
      connectCloud(savedRecords).then((result) => {
        if (cancelled || !result) return;
        cloudUserId.current = result.userId;
        setRecords(result.records);
        setStorageStatus("cloud");
      }).catch(() => {
        if (cancelled) return;
        setStorageStatus("error");
        setToast("Cloud storage is unavailable. Your existing notes are still in this browser.");
      });
    }
    return () => { cancelled = true; };
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(RECORDS_KEY, JSON.stringify(records)); }
    catch { setToast("Your browser could not save this change. Export a backup before leaving."); }
  }, [records, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(SAMPLES_KEY, String(showSamples)); } catch { /* Appearance can still change in this tab. */ }
  }, [showSamples, hydrated]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    if (!dialog) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setDialog(null); };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKeyDown); document.body.style.overflow = ""; };
  }, [dialog]);

  const active = useMemo(() => {
    const map = new Map<string, Observation>();
    if (showSamples) SAMPLE_OBSERVATIONS.forEach((o) => map.set(`${o.goodId}:${o.townId}`, o));
    const effectiveDate = (o: Observation) => o.observedAt || o.updatedAt.slice(0, 10);
    const sorted = [...records].sort((a, b) => effectiveDate(a).localeCompare(effectiveDate(b)) || a.updatedAt.localeCompare(b.updatedAt));
    sorted.forEach((o) => map.set(`${o.goodId}:${o.townId}`, o));
    return map;
  }, [records, showSamples]);
  const observations = useMemo(() => TOWNS.map((town) => active.get(`${goodId}:${town.id}`)).filter((o): o is Observation => Boolean(o)), [active, goodId]);
  const buyLeaders = useMemo(() => observations.filter((o) => o.buyPrice !== null)
    .sort((a, b) => (a.buyPrice || 0) - (b.buyPrice || 0))
    .slice(0, Math.max(1, Math.ceil(observations.length / 3))).map((o) => o.townId), [observations]);
  const sellLeaders = useMemo(() => observations.filter((o) => o.sellPrice !== null)
    .sort((a, b) => (b.sellPrice || 0) - (a.sellPrice || 0))
    .slice(0, Math.max(1, Math.ceil(observations.length / 3))).map((o) => o.townId), [observations]);
  const opportunities = useMemo(() => observations.flatMap((buy) => observations
    .filter((sell) => sell.townId !== buy.townId && buy.buyPrice !== null && sell.sellPrice !== null && sell.sellPrice > buy.buyPrice)
    .map((sell) => ({ buy, sell, spread: sell.sellPrice! - buy.buyPrice! })))
    .sort((a, b) => b.spread - a.spread || a.buy.townId.localeCompare(b.buy.townId)).slice(0, 6), [observations]);

  const selectedTown = townById(selectedTownId)!;
  const selectedObservation = active.get(`${goodId}:${selectedTownId}`);
  const buying = active.get(`${goodId}:${buyTownId}`);
  const selling = active.get(`${goodId}:${sellTownId}`);
  const qty = Number(quantity);
  const quantityValid = Number.isInteger(qty) && qty > 0 && qty <= 100000;
  const canCompare = buyTownId !== sellTownId && quantityValid && buying?.buyPrice != null && selling?.sellPrice != null;
  const spread = canCompare ? selling.sellPrice! - buying.buyPrice! : null;
  const profit = spread === null ? null : spread * qty;
  const good = GOODS.find((g) => g.id === goodId)!;

  function toneFor(townId: string): Tone {
    const o = active.get(`${goodId}:${townId}`);
    if (!o) return "unknown";
    const buy = buyLeaders.includes(townId) && o.buyPrice !== null;
    const sell = sellLeaders.includes(townId) && o.sellPrice !== null;
    return buy && sell ? "both" : buy ? "buy" : sell ? "sell" : "recorded";
  }

  function openEditor(record?: Observation, townId = selectedTownId, selectedGood = goodId) {
    setEditingId(record?.id || null);
    setFormTown(record?.townId || townId);
    setFormGood(record?.goodId || selectedGood);
    setFormBuy(record?.buyPrice?.toString() || "");
    setFormSell(record?.sellPrice?.toString() || "");
    setFormDate(record ? record.observedAt || "" : today());
    setFormNote(record?.note || "");
    setFormError("");
    setDialog("editor");
  }
  async function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsePrice = (raw: string) => raw.trim() === "" ? null : Number(raw);
    const buyPrice = parsePrice(formBuy);
    const sellPrice = parsePrice(formSell);
    const valid = (value: number | null) => value === null || (Number.isInteger(value) && value > 0 && value <= 1000000);
    if ((buyPrice === null && sellPrice === null) || !valid(buyPrice) || !valid(sellPrice)) {
      setFormError("Enter at least one whole-number price between 1 and 1,000,000."); return;
    }
    if (formDate && (Number.isNaN(Date.parse(formDate)) || formDate > today())) {
      setFormError("Choose an observation date that is not in the future, or leave it blank."); return;
    }
    const updated: Observation = { id: editingId || crypto.randomUUID(), townId: formTown, goodId: formGood,
      buyPrice, sellPrice, observedAt: formDate || null, note: formNote.trim(), source: "personal", updatedAt: new Date().toISOString() };
    if (!isValidRecord(updated)) { setFormError("Check the town, good, and note, then try again."); return; }
    if (!editingId && records.length >= 2000) { setFormError("Your ledger is full. Export a backup and remove an old note before adding another."); return; }
    if (cloudClient && cloudUserId.current) {
      setSaving(true);
      const { error } = await cloudClient.from("trade_observations").upsert(toCloudRow(updated, cloudUserId.current), { onConflict: "id" });
      setSaving(false);
      if (error) {
        cloudUserId.current = null;
        setStorageStatus("error");
        setToast("Saved in this browser; cloud sync failed. Reload to retry.");
      }
    }
    setRecords((previous) => editingId ? previous.map((o) => o.id === editingId ? updated : o) : [...previous, updated]);
    setSelectedTownId(formTown);
    setGoodId(formGood);
    setDialog(null);
    if (cloudUserId.current || !cloudClient) setToast(editingId ? "Observation updated." : "Observation added to your ledger.");
  }
  async function deleteRecord(id: string) {
    if (storageStatus === "connecting") { setToast("Wait for cloud storage to connect before deleting."); return; }
    if (cloudClient && !cloudUserId.current) { setToast("Cloud storage is unavailable. Reload to reconnect before deleting."); return; }
    if (!window.confirm("Delete this observation from your ledger?")) return;
    if (cloudClient && cloudUserId.current) {
      const { error } = await cloudClient.from("trade_observations").delete().eq("id", id).eq("owner_id", cloudUserId.current);
      if (error) { setToast("Cloud deletion failed. Try again when connected."); return; }
    }
    setRecords((previous) => previous.filter((o) => o.id !== id));
    setToast("Observation deleted.");
  }
  function exportRecords() {
    const contents = JSON.stringify({ app: "Kingdom Ledger", version: 1, exportedAt: new Date().toISOString(), observations: records }, null, 2);
    const url = URL.createObjectURL(new Blob([contents], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = `kingdom-ledger-${today()}.json`; anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setToast("Ledger backup downloaded.");
  }
  async function importRecords(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (storageStatus === "connecting") { setToast("Wait for cloud storage to connect before importing."); return; }
    if (file.size > 2_000_000) { setToast("Choose a backup smaller than 2 MB."); return; }
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed?.app !== "Kingdom Ledger" || parsed?.version !== 1 || !Array.isArray(parsed.observations) ||
          parsed.observations.length > 2000 || !parsed.observations.every(isValidRecord)) throw Error("Invalid backup");
      const merged = new Map(records.map((o) => [o.id, o]));
      const changed: Observation[] = [];
      parsed.observations.forEach((o: Observation) => {
        const existing = merged.get(o.id);
        if (!existing || o.updatedAt > existing.updatedAt) { merged.set(o.id, o); changed.push(o); }
      });
      if (merged.size > 2000) { setToast("This import would exceed the 2,000-observation limit."); return; }
      if (cloudClient && cloudUserId.current && changed.length) {
        const { error } = await cloudClient.from("trade_observations")
          .upsert(changed.map((o) => toCloudRow(o, cloudUserId.current!)), { onConflict: "id" });
        if (error) {
          cloudUserId.current = null;
          setStorageStatus("error");
          setToast("Imported to this browser; cloud sync failed. Reload to retry.");
        }
      }
      setRecords([...merged.values()]);
      if (cloudUserId.current || !cloudClient) setToast(`Imported ${parsed.observations.length} observation${parsed.observations.length === 1 ? "" : "s"}.`);
    } catch { setToast("That file is not a valid Kingdom Ledger backup."); }
  }
  function selectOpportunity(buy: Observation, sell: Observation) {
    setBuyTownId(buy.townId);
    setSellTownId(sell.townId);
    setSelectedTownId(buy.townId);
    document.getElementById("compare")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  return (
    <div className="site-wrap">
      <div className="topline"><span>✦ &nbsp; THE CALRADIAN TRADE DESK</span><span>AN INDEPENDENT PLAYER COMPANION &nbsp; ✦</span></div>
      <header className="header container">
        <a className="brand" href="#top" aria-label="Kingdom Ledger home"><span className="brand-mark">✦</span><span className="brand-words"><strong>KINGDOM <em>LEDGER</em></strong><small>YOUR MERCHANT&apos;S FIELD GUIDE</small></span></a>
        <nav className="header-actions" aria-label="Main navigation">
          <button type="button" className="nav-link about-link" onClick={() => setDialog("about")}><CircleHelp size={16}/> How it works</button>
          <button type="button" className="nav-link" onClick={() => { setSearch(""); setDialog("records"); }}><BookOpen size={17}/> My ledger <span className="nav-count">{records.length}</span></button>
          <button type="button" className="primary-button header-add" onClick={() => openEditor()}><Plus size={17}/> Add a price</button>
        </nav>
      </header>

      <main id="top" className="container">
        <section className="hero">
          <div className="hero-copy"><p className="eyebrow"><span className="eyebrow-line"/> THE MERCHANT&apos;S ADVANTAGE</p>
            <h1>Know the market.<br/><i>Own the journey.</i></h1>
            <p className="hero-subtitle">Choose a good, compare towns, and plan your next trade across Calradia. Your observations turn scattered prices into a clearer path forward.</p>
            <div className="hero-meta"><span><span className="meta-dot"/> {TOWNS.length} towns on the map</span><span className="meta-divider"/><span>Prices change in game. Always verify before trading.</span></div>
          </div>
          <div className="hero-seal" aria-hidden="true"><div className="seal-ring"><span className="seal-n">N</span><span className="seal-e">E</span><span className="seal-s">S</span><span className="seal-w">W</span><span className="seal-star">✦</span></div><span className="seal-caption">TRADE WITH INTENT</span></div>
        </section>

        <section className="desk" aria-label="Trade map and planner">
          <div className="desk-heading"><div><p className="eyebrow muted">01 / EXPLORE THE MARKET</p><h2>The trade map <span className="heading-rule"/></h2></div><div className="sample-control"><div><strong>Illustrative prices</strong><small>Invented examples for exploring the app</small></div><button type="button" className={`switch ${showSamples ? "switch--on" : ""}`} aria-label="Show illustrative sample prices" aria-pressed={showSamples} onClick={() => setShowSamples((v) => !v)}><span/></button></div></div>

          <div className="desk-grid">
            <aside className="goods-panel panel"><div className="panel-overline"><SlidersHorizontal size={14}/> YOUR CARGO</div><h3>What are you trading?</h3><p className="panel-help">Select a good to see what your recorded markets reveal.</p>
              <div className="goods-list" role="group" aria-label="Trade goods">
                {GOODS.map((item) => <button key={item.id} type="button" className={`good-item ${goodId === item.id ? "good-item--active" : ""}`} aria-pressed={goodId === item.id} onClick={() => setGoodId(item.id)}><span className="good-glyph">{item.glyph}</span><span className="good-text"><strong>{item.name}</strong><small>{item.kind}</small></span><ArrowRight size={15}/></button>)}
              </div>
              <div className="goods-note"><Info size={16}/><p>Colors compare the <strong>available observations</strong> for this good. They are leads to check, not live quotes.</p></div>
            </aside>

            <section className="map-panel panel" aria-label="Interactive map of Calradia"><div className="map-toolbar"><div><span className="map-live-dot"/><span>CALRADIA · FIELD MAP</span></div><span>{good.name.toUpperCase()} <span className="toolbar-divider">/</span> {observations.length} MARKETS WITH PRICES</span></div>
              <div className="map-scroll"><div className="map-surface"><MapArtwork buyTownId={buyTownId} sellTownId={sellTownId}/>
                {TOWNS.map((town) => { const tone = toneFor(town.id); return <button type="button" key={town.id} className={`town-marker town-marker--${tone} ${selectedTownId === town.id ? "town-marker--selected" : ""} ${buyTownId === town.id || sellTownId === town.id ? "town-marker--route" : ""}`} style={{ left: `${town.x}%`, top: `${town.y}%` }} aria-label={`${town.name}, ${tone === "unknown" ? "no price recorded" : tone === "buy" ? "lower buy price" : tone === "sell" ? "higher sell price" : tone === "both" ? "lower buy and higher sell prices" : "price recorded"}`} aria-pressed={selectedTownId === town.id} title={`${town.name} · ${tone === "unknown" ? "No price recorded" : tone === "buy" ? "Lower buy price" : tone === "sell" ? "Higher sell price" : tone === "both" ? "Lower buy & higher sell prices" : "Price recorded"}`} onClick={() => setSelectedTownId(town.id)}><span className="marker-pin"><span/></span><span className="marker-label">{town.name}</span></button>; })}
                <div className="map-frame top-left"/><div className="map-frame top-right"/><div className="map-frame bottom-left"/><div className="map-frame bottom-right"/>
              </div></div>
              <div className="map-legend"><div className="legend-items"><span><i className="legend-dot legend-dot--buy"/> Lower buy</span><span><i className="legend-dot legend-dot--sell"/> Higher sell</span><span><i className="legend-dot legend-dot--both"/> Both</span><span><i className="legend-dot legend-dot--unknown"/> No data / other</span></div><span className="map-caption">Stylized map · approximate town positions <span className="map-swipe">· Swipe sideways to explore</span></span></div>
            </section>

            <aside className="details-column">
              <section className="town-card panel"><div className="card-heading"><span className="panel-overline"><MapPin size={14}/> SELECTED TOWN</span><span className="region-chip">{selectedTown.region}</span></div><h3>{selectedTown.name}</h3><p className="town-good">{good.glyph} &nbsp; {good.name} market</p>
                <div className="price-pair"><div><span className="price-caption"><ArrowDownLeft size={15}/> YOU BUY FOR</span><strong>{selectedObservation?.buyPrice == null ? "—" : selectedObservation.buyPrice.toLocaleString()}</strong><small>denars / unit</small></div><div><span className="price-caption"><ArrowUpRight size={15}/> YOU SELL FOR</span><strong>{selectedObservation?.sellPrice == null ? "—" : selectedObservation.sellPrice.toLocaleString()}</strong><small>denars / unit</small></div></div>
                <div className="source-line">{selectedObservation ? <><span className={`source-dot ${selectedObservation.source === "personal" ? "source-dot--personal" : ""}`}/>{selectedObservation.source === "sample" ? "Illustrative sample · no observation date" : `Your observation · ${selectedObservation.observedAt || "date not recorded"}`}</> : <><span className="source-dot source-dot--empty"/> No prices recorded for this good</>}</div>
                {selectedObservation?.source === "personal" && selectedObservation.note && <p className="town-note">“{selectedObservation.note}”</p>}
                <div className="town-actions"><button type="button" onClick={() => { setBuyTownId(selectedTown.id); setToast(`${selectedTown.name} selected as purchase town.`); }}>Set as buy</button><button type="button" onClick={() => { setSellTownId(selectedTown.id); setToast(`${selectedTown.name} selected as sale town.`); }}>Set as sell</button></div>
                <button type="button" className="text-action" onClick={() => openEditor(undefined, selectedTown.id)}><Plus size={15}/> {selectedObservation?.source === "personal" ? "Record a newer price" : "Record your own price"}</button>
              </section>
              <section id="compare" className="compare-card panel"><div className="panel-overline"><Compass size={14}/> ROUTE ESTIMATOR</div><h3>Compare a trade</h3><div className="field-grid"><label>BUY IN <span className="select-wrap"><select value={buyTownId} onChange={(e) => setBuyTownId(e.target.value)}>{TOWNS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select><ChevronDown size={14}/></span></label><label>SELL IN <span className="select-wrap"><select value={sellTownId} onChange={(e) => setSellTownId(e.target.value)}>{TOWNS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select><ChevronDown size={14}/></span></label></div>
                <label className="quantity-label">UNITS TO TRADE <input type="number" inputMode="numeric" min="1" max="100000" step="1" value={quantity} onChange={(e) => setQuantity(e.target.value)}/></label>
                <div className={`estimate ${profit === null ? "estimate--empty" : profit < 0 ? "estimate--negative" : ""}`}><span>ESTIMATED GROSS {profit !== null && profit < 0 ? "LOSS" : "PROFIT"}</span><strong>{profit === null ? "—" : `${profit < 0 ? "−" : "+"}${Math.abs(profit).toLocaleString()}`}</strong><small>{profit === null ? !quantityValid ? "Enter a whole number of units (1–100,000)." : buyTownId === sellTownId ? "Choose two different towns." : !buying?.buyPrice && !selling?.sellPrice ? "Add a buy price and a sell price to compare." : !buying?.buyPrice ? `Add a buy price in ${townById(buyTownId)?.name}.` : `Add a sell price in ${townById(sellTownId)?.name}.` : `${buying!.buyPrice} buy → ${selling!.sellPrice} sell · ${spread! >= 0 ? "+" : ""}${spread} per unit`}</small></div>
                <p className="estimate-footnote">{canCompare ? `Uses ${buying!.source === "sample" ? "an illustrative sample" : `your ${buying!.observedAt || "undated"} observation`} in ${townById(buyTownId)?.name} and ${selling!.source === "sample" ? "an illustrative sample" : `your ${selling!.observedAt || "undated"} observation`} in ${townById(sellTownId)?.name}. ` : ""}Excludes travel costs, stock changes and price movement.</p>
              </section>
            </aside>
          </div>
        </section>

        <section className="opportunities"><div className="opportunities-heading"><div><p className="eyebrow muted">02 / SPOT THE POSSIBILITY</p><h2>Promising comparisons</h2><p>Price differences across recorded towns for <strong>{good.name.toLowerCase()}</strong>. Choose a pair to inspect it on the map.</p></div><span className="results-count">{opportunities.length ? `${opportunities.length} TOP PAIRS` : "NO PAIRS YET"}</span></div>
          {opportunities.length ? <div className="opportunity-grid">{opportunities.map(({ buy, sell, spread }, index) => <button type="button" className="opportunity" key={`${buy.townId}-${sell.townId}`} onClick={() => selectOpportunity(buy, sell)}><span className="opportunity-rank">{String(index + 1).padStart(2, "0")}</span><span className="opportunity-route"><strong>{townById(buy.townId)?.name} <ArrowRight size={15}/> {townById(sell.townId)?.name}</strong><small>Buy {buy.buyPrice} · Sell {sell.sellPrice} · {buy.source === "sample" || sell.source === "sample" ? "includes sample" : "your observations"}</small></span><span className="opportunity-profit"><strong>+{formatDenars(spread * (quantityValid ? qty : 1)).replace(" denars", "")}</strong><small>for {quantityValid ? qty : 1} unit{(quantityValid ? qty : 1) === 1 ? "" : "s"}</small></span><ArrowRight className="opportunity-arrow" size={17}/></button>)}</div> : <div className="empty-opportunities"><Sparkles size={23}/><strong>No comparable trades yet.</strong><p>Add a purchase price in one town and a higher selling price in another, or turn on illustrative prices.</p><button type="button" className="outline-button" onClick={() => openEditor()}><Plus size={15}/> Add a price</button></div>}
          <p className="opportunities-disclaimer"><Info size={15}/> Comparisons use available observations, including illustrative examples when enabled. These are gross estimates, not recommended routes or guaranteed game prices.</p>
        </section>
      </main>

      <footer className="footer"><div className="container footer-inner"><span className="footer-brand">✦ &nbsp; KINGDOM LEDGER</span><span>For the curious merchants of Calradia.</span><span>Made for MIS325</span></div></footer>

      {toast && <div role="status" className="toast"><Info size={16}/>{toast}<button type="button" aria-label="Dismiss notice" onClick={() => setToast("")}><X size={14}/></button></div>}
      {dialog && <div className="dialog-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setDialog(null); }}><section role="dialog" aria-modal="true" aria-label={dialog === "editor" ? editingId ? "Edit observation" : "Add observation" : dialog === "records" ? "My ledger" : "How Kingdom Ledger works"} className={`dialog dialog--${dialog}`}><div className="dialog-top"><div><span className="panel-overline">{dialog === "editor" ? "YOUR MARKET NOTES" : dialog === "records" ? "YOUR SAVED OBSERVATIONS" : "THE FIELD GUIDE"}</span><h2>{dialog === "editor" ? editingId ? "Edit an observation" : "Record a market price" : dialog === "records" ? "My ledger" : "How it works"}</h2></div><button type="button" className="icon-button" aria-label="Close dialog" onClick={() => setDialog(null)}><X size={20}/></button></div>
        {dialog === "editor" && <form className="record-form" onSubmit={saveRecord}><p>Enter the price you saw in game. Buy is what you pay; sell is what a town pays you. One price is enough to save a note.</p><div className="form-two"><label>TOWN <span className="select-wrap"><select value={formTown} onChange={(e) => setFormTown(e.target.value)}>{TOWNS.map((t) => <option value={t.id} key={t.id}>{t.name} · {t.region}</option>)}</select><ChevronDown size={15}/></span></label><label>TRADE GOOD <span className="select-wrap"><select value={formGood} onChange={(e) => setFormGood(e.target.value as GoodId)}>{GOODS.map((g) => <option value={g.id} key={g.id}>{g.name}</option>)}</select><ChevronDown size={15}/></span></label></div><div className="form-two"><label>BUY PRICE · DENARS<input type="number" min="1" max="1000000" step="1" placeholder="What you pay" value={formBuy} onChange={(e) => setFormBuy(e.target.value)}/></label><label>SELL PRICE · DENARS<input type="number" min="1" max="1000000" step="1" placeholder="What you receive" value={formSell} onChange={(e) => setFormSell(e.target.value)}/></label></div><label>DATE OBSERVED (OPTIONAL)<input type="date" max={today()} value={formDate} onChange={(e) => setFormDate(e.target.value)}/></label><label>OPTIONAL NOTE<textarea rows={3} maxLength={300} placeholder="Market stock, nearby conflict, or anything to remember…" value={formNote} onChange={(e) => setFormNote(e.target.value)}/></label>{formError && <p className="form-error" role="alert">{formError}</p>}<div className="form-actions"><button type="button" className="outline-button" onClick={() => setDialog(null)}>Cancel</button><button type="submit" className="primary-button" disabled={saving || storageStatus === "connecting"}>{saving ? "Saving…" : storageStatus === "connecting" ? "Connecting…" : editingId ? "Save changes" : "Add to my ledger"} <ArrowRight size={16}/></button></div></form>}
        {dialog === "records" && <div className="records-body"><p className="records-intro">{storageStatus === "cloud" ? "Your notes are saved in Supabase for this browser’s anonymous account. Export a backup to move devices." : storageStatus === "connecting" ? "Connecting to Supabase. Your browser still has a local copy of your notes." : storageStatus === "error" ? "Cloud storage is unavailable. Your notes are in this browser; reload to retry syncing." : "Your observations stay in this browser. Export a backup to move them to another device or keep a copy."}</p><div className="records-tools"><label className="search-box"><Search size={17}/><input aria-label="Search observations" placeholder="Search town or good…" value={search} onChange={(e) => setSearch(e.target.value)}/></label><button type="button" className="outline-button" onClick={exportRecords} disabled={!records.length}><Download size={16}/> Export</button><button type="button" className="outline-button" onClick={() => importInput.current?.click()}><Upload size={16}/> Import</button><input ref={importInput} className="sr-only" type="file" accept=".json,application/json" onChange={importRecords}/></div><div className="records-list">{records.filter((o) => `${townById(o.townId)?.name} ${GOODS.find((g) => g.id === o.goodId)?.name}`.toLowerCase().includes(search.toLowerCase())).sort((a, b) => (b.observedAt || "").localeCompare(a.observedAt || "") || b.updatedAt.localeCompare(a.updatedAt)).map((o) => <div className="record-row" key={o.id}><span className="record-icon">{GOODS.find((g) => g.id === o.goodId)?.glyph}</span><div className="record-main"><strong>{townById(o.townId)?.name} <span>· {GOODS.find((g) => g.id === o.goodId)?.name}</span></strong><small>{o.observedAt || "Undated"} · Buy {o.buyPrice ?? "—"} / Sell {o.sellPrice ?? "—"} denars</small>{o.note && <p>{o.note}</p>}</div><button type="button" className="record-edit" onClick={() => openEditor(o)}>Edit</button><button type="button" className="record-delete" aria-label={`Delete ${townById(o.townId)?.name} ${o.goodId} observation`} onClick={() => deleteRecord(o.id)}><Trash2 size={16}/></button></div>)}{!records.length && <div className="records-empty"><BookOpen size={28}/><strong>Your ledger is waiting.</strong><span>Record a price you find in game to start building your own map.</span></div>}{records.length > 0 && !records.some((o) => `${townById(o.townId)?.name} ${GOODS.find((g) => g.id === o.goodId)?.name}`.toLowerCase().includes(search.toLowerCase())) && <div className="records-empty"><Search size={23}/><strong>No matching observations.</strong><span>Try a different town or good.</span></div>}</div><div className="records-bottom"><span>{records.length} saved observation{records.length === 1 ? "" : "s"}</span><button type="button" className="primary-button" onClick={() => openEditor()}><Plus size={16}/> Add a price</button></div></div>}
        {dialog === "about" && <div className="about-body"><p>Kingdom Ledger helps you compare prices you have recorded for a merchant campaign in <em>Mount &amp; Blade II: Bannerlord</em>.</p><ol><li><strong>Choose a good.</strong> The map marks the lowest available buy prices and highest available sell prices among towns with data.</li><li><strong>Inspect a town.</strong> Click its marker to see prices and whether they are your own observation or an invented sample.</li><li><strong>Compare two towns.</strong> Set a purchase town, selling town, and quantity to estimate gross profit or loss.</li><li><strong>Build your ledger.</strong> Add, edit, delete, export, or import observations. Your most recent entry for a town and good replaces its sample on the map.</li></ol><div className="about-callout"><Info size={19}/><p>Sample prices are fictional teaching examples, not observed prices or live market information. Town positions are approximate. Game prices respond to supply and demand, so verify prices before traveling or trading.</p></div><p className="about-small">{storageStatus === "cloud" ? "Your notes are saved in Supabase under an anonymous browser session. Export a backup before clearing browser data or switching devices; a new browser cannot access that session." : "Your notes are stored in this browser while cloud storage is not connected. Export a backup before clearing browser data."} This independent fan project is not affiliated with TaleWorlds Entertainment.</p><a className="source-link" href="https://www.taleworlds.com/en/Games/Bannerlord/Blog/107" target="_blank" rel="noreferrer">Read TaleWorlds on the trading economy <ArrowUpRight size={14}/></a></div>}
      </section></div>}
    </div>
  );
}
