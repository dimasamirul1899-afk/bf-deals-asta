// Beacon — Black Friday deal finder. Renders the list and deal pages from
// data.js, keeps the filter state in the hash so any view can be linked.

import { deals } from "./data.js";
import { applyFilters, stateFromHash, hashForState, categoriesOf, storesOf } from "./filters.js";
import { listPage, dealPage, missingPage } from "./views.js";

const app = document.getElementById("app");

function render() {
  const hash = location.hash || "#/";
  if (hash.startsWith("#/deal/")) {
    const id = decodeURIComponent(hash.slice(7).split("?")[0]);
    const d = deals.find((x) => x.id === id);
    if (!d) {
      app.innerHTML = missingPage();
    } else {
      const siblings = d.group ? deals.filter((x) => x.group === d.group) : [];
      app.innerHTML = dealPage(d, siblings);
    }
  } else {
    const state = stateFromHash(hash);
    const shown = applyFilters(deals, state);
    app.innerHTML = listPage(deals, shown, state, categoriesOf(deals), storesOf(deals));
    wireToolbar(state);
  }
  document.title = hash.startsWith("#/deal/")
    ? (deals.find((x) => x.id === decodeURIComponent(hash.slice(7).split("?")[0]))?.title ?? "Beacon") + " — Beacon"
    : "Beacon — Black Friday deals, checked";
  document.documentElement.dataset.shotReady = "yes";
}

function wireToolbar(state) {
  const form = document.getElementById("toolbar");
  if (!form) return;
  form.addEventListener("input", () => {
    const fd = new FormData(form);
    const next = {
      q: (fd.get("q") ?? "").toString(),
      cat: (fd.get("cat") ?? "").toString(),
      store: (fd.get("store") ?? "").toString(),
      min: Number(fd.get("min") ?? 0) || 0,
      verdict: (fd.get("verdict") ?? "").toString(),
      sort: (fd.get("sort") ?? "discount").toString(),
    };
    location.hash = hashForState(next);
  });
  form.addEventListener("submit", (e) => e.preventDefault());
}

addEventListener("hashchange", render);
render();
