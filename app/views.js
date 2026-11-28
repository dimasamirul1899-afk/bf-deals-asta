// HTML for Beacon's pages, built from the deal data. Every value is
// escaped before it goes into the page, so a deal's text can never break
// the markup.

import { VERDICTS, SORTS, percentOff, saving } from "./filters.js";

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const when = (iso) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" }) + " UTC";

function verdictPill(d) {
  const v = VERDICTS[d.verdict];
  return `<span class="verdict verdict-${escape(d.verdict)}" title="${escape(v.hint)}">${escape(v.label)}</span>`;
}

function card(d) {
  return `<article class="card">
  <div class="card-top">
    <span class="cat">${escape(d.category)}</span>
    <span class="off">−${percentOff(d)}%</span>
  </div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="store">${escape(d.store)}</p>
  <p class="price"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="save">save ${usd(saving(d))}</span></p>
  ${verdictPill(d)}
  <p class="checked">Checked ${when(d.checked)}</p>
  <p class="actions"><a class="btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a></p>
</article>`;
}

export function toolbar(deals, state, cats, stores) {
  const opt = (value, current, label) => `<option value="${escape(value)}"${value === current ? " selected" : ""}>${escape(label)}</option>`;
  return `<form class="toolbar" id="toolbar">
  <label class="search">Search <input type="search" name="q" value="${escape(state.q)}" placeholder="AirPods, TV, Dyson…" autocomplete="off"></label>
  <label>Category <select name="cat">
    ${opt("", state.cat, "All categories")}
    ${cats.map((c) => opt(c, state.cat, c)).join("")}
  </select></label>
  <label>Store <select name="store">
    ${opt("", state.store, "All stores")}
    ${stores.map((s) => opt(s, state.store, s)).join("")}
  </select></label>
  <label>Discount <select name="min">
    ${opt("0", String(state.min), "Any discount")}
    ${opt("20", String(state.min), "20% off or more")}
    ${opt("30", String(state.min), "30% off or more")}
    ${opt("40", String(state.min), "40% off or more")}
    ${opt("50", String(state.min), "50% off or more")}
  </select></label>
  <label>Verdict <select name="verdict">
    ${opt("", state.verdict, "Any verdict")}
    ${Object.entries(VERDICTS).map(([k, v]) => opt(k, state.verdict, v.label)).join("")}
  </select></label>
  <label>Sort <select name="sort">
    ${Object.entries(SORTS).map(([k, v]) => opt(k, state.sort, v.label)).join("")}
  </select></label>
</form>`;
}

export function listPage(deals, shown, state, cats, stores) {
  const newLows = deals.filter((d) => d.verdict === "new-low").length;
  return `<section class="intro">
  <h1>Black Friday deals, checked tonight</h1>
  <p>${deals.length} deals at ${stores.length} stores, each price read at the store or in the source named on the deal. ${newLows} are new lows.</p>
</section>
${toolbar(deals, state, cats, stores)}
<p class="count"><strong>${shown.length}</strong> of ${deals.length} deals</p>
${shown.length === 0 ? '<p class="empty">No deal matches. Loosen a filter.</p>' : `<div class="grid">${shown.map(card).join("")}</div>`}`;
}

export function dealPage(d, siblings) {
  const v = VERDICTS[d.verdict];
  const compare =
    siblings.length > 0
      ? `<section class="compare"><h2>Same product at other stores</h2>
<table><thead><tr><th>Store</th><th>Price</th><th>Usually</th><th>Off</th><th></th></tr></thead><tbody>
${siblings
  .map(
    (s) => `<tr${s.id === d.id ? ' class="here"' : ""}><td>${escape(s.store)}</td><td><strong>${usd(s.price)}</strong></td><td><s>${usd(s.was)}</s></td><td>−${percentOff(s)}%</td><td>${s.id === d.id ? "this deal" : `<a href="#/deal/${encodeURIComponent(s.id)}">View</a>`}</td></tr>`,
  )
  .join("")}
</tbody></table></section>`
      : "";
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="cat">${escape(d.category)}</span><span class="off">−${percentOff(d)}%</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="store">${escape(d.store)}</p>
  <p class="price big"><strong>${usd(d.price)}</strong> <s>${usd(d.was)}</s> <span class="save">save ${usd(saving(d))}</span></p>
  ${verdictPill(d)}
  <p class="evidence"><strong>Why ${escape(v.label.toLowerCase())}:</strong> ${escape(d.evidence)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Checked</dt><dd>${when(d.checked)}</dd>
    <dt>Price read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="btn big" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a></p>
</article>
${compare}`;
}

export function missingPage() {
  return `<h1>Not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
