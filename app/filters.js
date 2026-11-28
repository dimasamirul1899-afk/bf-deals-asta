// Filtering, sorting and derived numbers for Beacon's deals.
// Pure functions only: no DOM here, so the list page and the detail page
// share one definition of what "filtered" means.

export const VERDICTS = {
  "new-low": { label: "New low", hint: "Lowest price seen" },
  strong: { label: "Strong price", hint: "A real cut, near the low" },
  routine: { label: "Routine sale", hint: "A normal sale price" },
  inflated: { label: "Inflated", hint: "The old price was padded" },
};

export const SORTS = {
  discount: { label: "Biggest discount", key: "discount" },
  saving: { label: "Biggest saving ($)", key: "saving" },
  price: { label: "Lowest price", key: "price" },
  name: { label: "Name A–Z", key: "name" },
};

export function percentOff(d) {
  return Math.round((1 - d.price / d.was) * 100);
}

export function saving(d) {
  return Math.round((d.was - d.price) * 100) / 100;
}

export function categoriesOf(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function storesOf(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

/** Read the list state out of the hash: #/?q=&cat=&store=&min=&verdict=&sort= */
export function stateFromHash(hash) {
  const raw = hash.startsWith("#/?") ? hash.slice(3) : "";
  const p = new URLSearchParams(raw);
  return {
    q: p.get("q") ?? "",
    cat: p.get("cat") ?? "",
    store: p.get("store") ?? "",
    min: Number(p.get("min") ?? 0) || 0,
    verdict: p.get("verdict") ?? "",
    sort: SORTS[p.get("sort")] ? p.get("sort") : "discount",
  };
}

export function hashForState(s) {
  const p = new URLSearchParams();
  if (s.q) p.set("q", s.q);
  if (s.cat) p.set("cat", s.cat);
  if (s.store) p.set("store", s.store);
  if (s.min) p.set("min", String(s.min));
  if (s.verdict) p.set("verdict", s.verdict);
  if (s.sort && s.sort !== "discount") p.set("sort", s.sort);
  const qs = p.toString();
  return qs ? `#/?${qs}` : "#/";
}

export function applyFilters(deals, s) {
  const q = s.q.trim().toLowerCase();
  const kept = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    if (s.cat && d.category !== s.cat) return false;
    if (s.store && d.store !== s.store) return false;
    if (s.min && percentOff(d) < s.min) return false;
    if (s.verdict && d.verdict !== s.verdict) return false;
    return true;
  });
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a) || saving(b) - saving(a),
    saving: (a, b) => saving(b) - saving(a) || percentOff(b) - percentOff(a),
    price: (a, b) => a.price - b.price,
    name: (a, b) => a.title.localeCompare(b.title),
  }[s.sort];
  return [...kept].sort(by);
}
