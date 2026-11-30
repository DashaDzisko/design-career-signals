import raw from "../../data/signals.json";
import { parseSignals } from "./schema";

export const signals = parseSignals(raw);
