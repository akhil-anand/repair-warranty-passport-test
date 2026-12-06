import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { join, resolve } from "node:path";

export type Repair = { id: string; date: string; title: string; details: string; public: boolean };
export type Product = { id: string; name: string; brand: string; model: string; serial: string; purchased: string; expires: string; repairs: Repair[] };
export type Document = { id: string; product: string; name: string; kind: "manual" | "receipt"; content: string };
type Store = { products: Product[]; documents: Document[] };

export const demo: Product = {
  id: "sample", name: "Barista Express", brand: "Breville", model: "BES870XL", serial: "",
  purchased: "2026-04-12", expires: "2028-04-12",
  repairs: [{ id: "service", date: "2026-10-16", title: "Steam wand serviced", details: "Replaced the seal and cleaned the steam tip. Pressure tested after service.", public: true }],
};

export function readStore(): Store {
  const path = join(resolve(/* turbopackIgnore: true */ process.env.PASSPORT_DATA_DIR || ".passport-data"), "store.json");
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : { products: [], documents: [] };
}

export function updateStore(change: (store: Store) => void) {
  const directory = resolve(/* turbopackIgnore: true */ process.env.PASSPORT_DATA_DIR || ".passport-data");
  const store = readStore();
  change(store);
  mkdirSync(directory, { recursive: true });
  const temporary = join(directory, randomUUID() + ".tmp");
  writeFileSync(temporary, JSON.stringify(store), { mode: 0o600 });
  renameSync(temporary, join(directory, "store.json"));
}

export function formatDate(date: string) {
  return date ? new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(date)) : "Unspecified";
}

export function warranty(product: Product) {
  if (!product.expires) return "No warranty recorded";
  return product.expires >= new Date().toISOString().slice(0, 10) ? "Under warranty" : "Warranty expired";
}

export const demoManual = {
  name: "Breville Barista Express instruction manual (PDF)",
  href: "https://www.breville.com/content/dam/breville/us/assets/miscellaneous/instruction-manual/espresso/BES870-instruction-manual.pdf",
};
