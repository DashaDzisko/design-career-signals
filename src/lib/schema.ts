import type {
  BandItem,
  BarItem,
  Card,
  ListItem,
  PairSide,
  QuoteItem,
  Region,
  RulerItem,
  SampleRow,
  SignalsFile,
  Source,
  Tone,
} from "./types";

const REGIONS = new Set<Region>(["all", "market", "countries", "craft"]);
const TONES = new Set<Tone>(["soft", "mid", "dark"]);
const SAMPLE_TONES = new Set(["workflow", "product", "classic"]);
const CARD_TYPES = new Set([
  "intro",
  "metric",
  "pair",
  "bands",
  "bars",
  "ruler",
  "list",
  "note",
  "quotes",
  "sample",
  "reading",
]);

function fail(path: string, message: string): never {
  throw new Error(`${path}: ${message}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringField(obj: Record<string, unknown>, key: string, path: string) {
  const value = obj[key];
  if (typeof value !== "string" || value.trim() === "") {
    fail(path, `${key} must be a non-empty string`);
  }
  return value;
}

function optionalString(obj: Record<string, unknown>, key: string, path: string) {
  if (obj[key] === undefined) return undefined;
  return stringField(obj, key, path);
}

function source(value: unknown, path: string): Source {
  if (!isRecord(value)) fail(path, "source must be an object");
  const url = stringField(value, "url", path);
  if (!/^https:\/\/\S+$/.test(url)) fail(path, "url must be an https URL");
  return {
    name: stringField(value, "name", path),
    url,
    asOf: stringField(value, "asOf", path),
  };
}

function sourcesOf(obj: Record<string, unknown>, path: string, required: boolean) {
  const value = obj.sources;
  if (!Array.isArray(value) || (required && value.length === 0)) {
    fail(path, "sources must be a non-empty array");
  }
  if (!Array.isArray(value)) fail(path, "sources must be an array");
  return value.map((item, index) => source(item, `${path}.sources[${index}]`));
}

function pairSide(value: unknown, path: string): PairSide {
  if (!isRecord(value)) fail(path, "pair side must be an object");
  return {
    value: stringField(value, "value", path),
    label: stringField(value, "label", path),
    note: stringField(value, "note", path),
  };
}

function bandItem(value: unknown, path: string): BandItem {
  if (!isRecord(value)) fail(path, "band must be an object");
  const tone = stringField(value, "tone", path);
  if (!TONES.has(tone as Tone)) fail(path, "tone must be soft, mid, or dark");
  const amount = value.value;
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    fail(path, "value must be a positive number");
  }
  return {
    label: stringField(value, "label", path),
    value: amount,
    display: stringField(value, "display", path),
    tone: tone as Tone,
  };
}

function barItem(value: unknown, path: string): BarItem {
  if (!isRecord(value)) fail(path, "bar must be an object");
  const amount = value.value;
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
    fail(path, "value must be a number");
  }
  return {
    label: stringField(value, "label", path),
    value: amount,
    display: stringField(value, "display", path),
  };
}

function listItem(value: unknown, path: string): ListItem {
  if (!isRecord(value)) fail(path, "list item must be an object");
  return {
    label: stringField(value, "label", path),
    value: stringField(value, "value", path),
  };
}

function rulerItem(value: unknown, path: string): RulerItem {
  if (!isRecord(value)) fail(path, "ruler item must be an object");
  const amount = value.value;
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
    fail(path, "value must be a number");
  }
  return {
    value: amount,
    display: stringField(value, "display", path),
    label: stringField(value, "label", path),
  };
}

function quoteItem(value: unknown, path: string): QuoteItem {
  if (!isRecord(value)) fail(path, "quote must be an object");
  return {
    text: stringField(value, "text", path),
    role: stringField(value, "role", path),
    org: stringField(value, "org", path),
  };
}

function sampleRow(value: unknown, path: string): SampleRow {
  if (!isRecord(value)) fail(path, "sample row must be an object");
  const tone = stringField(value, "tone", path);
  if (!SAMPLE_TONES.has(tone)) fail(path, "tone must be workflow, product, or classic");
  const url = stringField(value, "url", path);
  if (!/^https:\/\/\S+$/.test(url)) fail(path, "url must be an https URL");
  return {
    org: stringField(value, "org", path),
    role: stringField(value, "role", path),
    where: stringField(value, "where", path),
    finding: stringField(value, "finding", path),
    tone: tone as SampleRow["tone"],
    url,
  };
}

function card(value: unknown, path: string): Card {
  if (!isRecord(value)) fail(path, "card must be an object");
  const type = stringField(value, "type", path);
  if (!CARD_TYPES.has(type)) fail(path, `unknown card type ${type}`);
  const region = stringField(value, "region", path);
  if (!REGIONS.has(region as Region)) fail(path, "region is invalid");
  const base = {
    id: stringField(value, "id", path),
    region: region as Region,
    kicker: stringField(value, "kicker", path),
    title: stringField(value, "title", path),
    detail: optionalString(value, "detail", path),
    aside: optionalString(value, "aside", path),
    calculated: value.calculated === true,
    sources: sourcesOf(value, path, type !== "intro"),
  };

  if (type === "intro" || type === "note" || type === "reading") {
    return { ...base, type };
  }
  if (type === "metric") {
    const direction = value.direction;
    if (
      direction !== undefined &&
      direction !== "up" &&
      direction !== "down" &&
      direction !== "flat"
    ) {
      fail(path, "direction must be up, down, or flat");
    }
    return {
      ...base,
      type,
      value: stringField(value, "value", path),
      direction,
    };
  }
  if (type === "pair") {
    return {
      ...base,
      type,
      left: pairSide(value.left, `${path}.left`),
      right: pairSide(value.right, `${path}.right`),
    };
  }
  if (type === "bands") {
    if (!Array.isArray(value.items) || value.items.length < 2) {
      fail(path, "bands need at least two items");
    }
    return { ...base, type, items: value.items.map((item, i) => bandItem(item, `${path}.items[${i}]`)) };
  }
  if (type === "bars" || type === "ruler" || type === "list" || type === "quotes" || type === "sample") {
    if (!Array.isArray(value.items) && type !== "quotes" && type !== "sample") {
      fail(path, "items must be an array");
    }
  }
  if (type === "bars") {
    if (!Array.isArray(value.items) || value.items.length === 0) fail(path, "bars need items");
    return { ...base, type, items: value.items.map((item, i) => barItem(item, `${path}.items[${i}]`)) };
  }
  if (type === "ruler") {
    if (!Array.isArray(value.items) || value.items.length < 2) fail(path, "ruler needs items");
    return { ...base, type, items: value.items.map((item, i) => rulerItem(item, `${path}.items[${i}]`)) };
  }
  if (type === "list") {
    if (!Array.isArray(value.items) || value.items.length === 0) fail(path, "list needs items");
    return { ...base, type, items: value.items.map((item, i) => listItem(item, `${path}.items[${i}]`)) };
  }
  if (type === "quotes") {
    if (!Array.isArray(value.quotes) || value.quotes.length === 0) fail(path, "quotes need quotes");
    return { ...base, type, quotes: value.quotes.map((item, i) => quoteItem(item, `${path}.quotes[${i}]`)) };
  }
  if (!Array.isArray(value.rows) || value.rows.length === 0) fail(path, "sample needs rows");
  return { ...base, type: "sample", rows: value.rows.map((item, i) => sampleRow(item, `${path}.rows[${i}]`)) };
}

export function parseSignals(value: unknown): SignalsFile {
  if (!isRecord(value)) fail("signals", "root must be an object");
  if (!isRecord(value.meta)) fail("meta", "meta must be an object");
  const lastUpdated = stringField(value.meta, "lastUpdated", "meta");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(lastUpdated)) {
    fail("meta.lastUpdated", "use YYYY-MM-DD");
  }
  if (!Array.isArray(value.cards) || value.cards.length === 0) {
    fail("cards", "cards must be a non-empty array");
  }
  const cards = value.cards.map((item, index) => card(item, `cards[${index}]`));
  const ids = new Set<string>();
  for (const item of cards) {
    if (ids.has(item.id)) fail(item.id, "duplicate id");
    ids.add(item.id);
  }
  const readings = cards.filter((item) => item.type === "reading");
  if (readings.length === 0) fail("cards", "include at least one reading");
  return {
    meta: {
      name: stringField(value.meta, "name", "meta"),
      lastUpdated,
      lastUpdatedLabel: stringField(value.meta, "lastUpdatedLabel", "meta"),
      place: stringField(value.meta, "place", "meta"),
      description: stringField(value.meta, "description", "meta"),
    },
    cards,
  };
}

export function collectUrls(file: SignalsFile): string[] {
  const urls = new Set<string>();
  for (const item of file.cards) {
    for (const source of item.sources) urls.add(source.url);
    if (item.type === "sample") {
      for (const row of item.rows) urls.add(row.url);
    }
  }
  return [...urls];
}
