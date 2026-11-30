export type Region = "all" | "wording" | "titles" | "values" | "place";

export type Source = {
  name: string;
  url: string;
  asOf: string;
};

export type Tone = "soft" | "mid" | "dark";

export type BandItem = {
  label: string;
  value: number;
  display: string;
  tone: Tone;
};

export type BarItem = {
  label: string;
  value: number;
  display: string;
};

export type ListItem = {
  label: string;
  value: string;
};

export type RulerItem = {
  value: number;
  display: string;
  label: string;
};

export type QuoteItem = {
  text: string;
  role: string;
  org: string;
};

export type SampleTone = "workflow" | "product" | "classic";

export type SampleRow = {
  org: string;
  role: string;
  where: string;
  finding: string;
  tone: SampleTone;
  url: string;
};

export type PairSide = {
  value: string;
  label: string;
  note: string;
};

type CardBase = {
  id: string;
  region: Region;
  kicker: string;
  title: string;
  detail?: string;
  aside?: string;
  calculated?: boolean;
  sources: Source[];
};

export type IntroCard = CardBase & { type: "intro" };
export type MetricCard = CardBase & {
  type: "metric";
  value: string;
  direction?: "up" | "down" | "flat";
};
export type PairCard = CardBase & {
  type: "pair";
  left: PairSide;
  right: PairSide;
};
export type BandsCard = CardBase & { type: "bands"; items: BandItem[] };
export type BarsCard = CardBase & { type: "bars"; items: BarItem[] };
export type RulerCard = CardBase & { type: "ruler"; items: RulerItem[] };
export type ListCard = CardBase & { type: "list"; items: ListItem[] };
export type NoteCard = CardBase & { type: "note" };
export type QuotesCard = CardBase & { type: "quotes"; quotes: QuoteItem[] };
export type SampleCard = CardBase & { type: "sample"; rows: SampleRow[] };
export type ReadingCard = CardBase & { type: "reading" };

export type Card =
  | IntroCard
  | MetricCard
  | PairCard
  | BandsCard
  | BarsCard
  | RulerCard
  | ListCard
  | NoteCard
  | QuotesCard
  | SampleCard
  | ReadingCard;

export type SignalsFile = {
  meta: {
    name: string;
    lastUpdated: string;
    lastUpdatedLabel: string;
    place: string;
    description: string;
  };
  cards: Card[];
};
