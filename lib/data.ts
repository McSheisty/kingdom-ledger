export const GOODS = [
  { id: "hardwood", name: "Hardwood", kind: "Raw material", glyph: "✳" },
  { id: "grain", name: "Grain", kind: "Provision", glyph: "✦" },
  { id: "iron_ore", name: "Iron ore", kind: "Raw material", glyph: "◆" },
  { id: "salt", name: "Salt", kind: "Provision", glyph: "◈" },
  { id: "flax", name: "Flax", kind: "Raw material", glyph: "❋" },
  { id: "pottery", name: "Pottery", kind: "Crafted good", glyph: "◉" },
] as const;

export type GoodId = (typeof GOODS)[number]["id"];
export type Town = { id: string; name: string; region: string; x: number; y: number };

// Positions are an original, deliberately schematic illustration, not game coordinates.
export const TOWNS: Town[] = [
  { id: "jaculan", name: "Jaculan", region: "Vlandia", x: 15, y: 61 },
  { id: "pravend", name: "Pravend", region: "Vlandia", x: 20, y: 35 },
  { id: "sargot", name: "Sargot", region: "Vlandia", x: 24, y: 51 },
  { id: "dunglanys", name: "Dunglanys", region: "Battania", x: 34, y: 29 },
  { id: "marunath", name: "Marunath", region: "Battania", x: 39, y: 40 },
  { id: "seonon", name: "Seonon", region: "Battania", x: 32, y: 47 },
  { id: "varcheg", name: "Varcheg", region: "Sturgia", x: 36, y: 15 },
  { id: "omor", name: "Omor", region: "Sturgia", x: 49, y: 19 },
  { id: "balgard", name: "Balgard", region: "Sturgia", x: 65, y: 16 },
  { id: "epicrotea", name: "Epicrotea", region: "Empire", x: 54, y: 34 },
  { id: "jalmarys", name: "Jalmarys", region: "Empire", x: 48, y: 49 },
  { id: "lycaron", name: "Lycaron", region: "Empire", x: 67, y: 48 },
  { id: "zeonica", name: "Zeonica", region: "Empire", x: 52, y: 63 },
  { id: "onira", name: "Onira", region: "Empire", x: 69, y: 60 },
  { id: "tyal", name: "Tyal", region: "Sturgia", x: 80, y: 24 },
  { id: "makeb", name: "Makeb", region: "Khuzait", x: 83, y: 43 },
  { id: "chaikand", name: "Chaikand", region: "Khuzait", x: 88, y: 57 },
  { id: "quyaz", name: "Quyaz", region: "Aserai", x: 22, y: 77 },
  { id: "askar", name: "Askar", region: "Aserai", x: 36, y: 84 },
  { id: "sanala", name: "Sanala", region: "Aserai", x: 54, y: 83 },
  { id: "qasira", name: "Qasira", region: "Aserai", x: 73, y: 77 },
];

export type Observation = {
  id: string;
  townId: string;
  goodId: GoodId;
  buyPrice: number | null;
  sellPrice: number | null;
  observedAt: string | null;
  note: string;
  source: "sample" | "personal";
  updatedAt: string;
};

// Invented numbers for demonstrating the interface. They are NOT observed game prices.
const SAMPLE_PRICE_ROWS: Record<GoodId, [string, number, number][]> = {
  hardwood: [["seonon",24,19],["marunath",28,22],["dunglanys",30,24],["sargot",35,29],["zeonica",43,36],["epicrotea",39,33],["sanala",57,49],["onira",54,46],["makeb",62,53],["varcheg",31,25]],
  grain: [["askar",9,7],["sanala",12,10],["quyaz",17,14],["sargot",21,18],["dunglanys",24,20],["omor",23,19],["lycaron",19,16],["makeb",27,23]],
  iron_ore: [["epicrotea",34,28],["dunglanys",42,35],["seonon",44,37],["jalmarys",50,42],["lycaron",65,55],["omor",52,43],["pravend",70,58],["sanala",79,67]],
  salt: [["quyaz",20,16],["askar",23,18],["sanala",27,22],["sargot",46,38],["marunath",41,34],["omor",50,42],["makeb",49,40],["chaikand",53,44]],
  flax: [["pravend",18,15],["sargot",22,18],["jaculan",20,16],["marunath",27,22],["zeonica",38,31],["lycaron",42,35],["onira",43,36],["qasira",39,32]],
  pottery: [["zeonica",45,37],["lycaron",49,40],["jalmarys",52,43],["sanala",61,50],["sargot",73,61],["pravend",79,66],["omor",84,70],["chaikand",89,73]],
};

export const SAMPLE_OBSERVATIONS: Observation[] = GOODS.flatMap((good) =>
  SAMPLE_PRICE_ROWS[good.id].map(([townId, buyPrice, sellPrice]) => ({
    id: `sample-${good.id}-${townId}`, townId, goodId: good.id,
    buyPrice, sellPrice, observedAt: null, note: "Invented example for exploring the app",
    source: "sample" as const, updatedAt: "",
  }))
);

export const townById = (id: string) => TOWNS.find((town) => town.id === id);
export const formatDenars = (value: number) => `${new Intl.NumberFormat("en-US").format(value)} denars`;

function validDate(value: unknown): boolean {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function isValidRecord(input: unknown): input is Observation {
  if (!input || typeof input !== "object") return false;
  const r = input as Record<string, unknown>;
  const validPrice = (p: unknown) => p === null || (typeof p === "number" && Number.isInteger(p) && p >= 1 && p <= 1000000);
  return r.source === "personal" && typeof r.id === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(r.id) &&
    TOWNS.some((t) => t.id === r.townId) && GOODS.some((g) => g.id === r.goodId) &&
    validPrice(r.buyPrice) && validPrice(r.sellPrice) && (r.buyPrice !== null || r.sellPrice !== null) &&
    (r.observedAt === null || validDate(r.observedAt)) &&
    typeof r.note === "string" && r.note.length <= 300 && typeof r.updatedAt === "string" && !Number.isNaN(Date.parse(r.updatedAt));
}
