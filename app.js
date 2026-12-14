(() => {
 const records = window.DOOMSDAY_SIGNALS || [];
 const list = document.getElementById("signal-list");
 const search = document.getElementById("search");
 const empty = document.getElementById("empty");
 const count = document.getElementById("count");
 let filter = "all";
 const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
 function render(){
  const query = search.value.trim().toLowerCase();
  const shown = records.filter(item => (filter === "all" || item.type === filter) && [item.id,item.title,item.summary,item.source,item.note,item.typeLabel].join(" ").toLowerCase().includes(query));
  list.innerHTML = shown.map(item => `<article class="signal"><div class="signal-index">${escapeHTML(item.id)}</div><div class="signal-main"><div class="signal-meta"><span class="tag ${escapeHTML(item.type)}">${escapeHTML(item.typeLabel)}</span><span class="tag">${escapeHTML(item.dateLabel)}</span></div><h3>${escapeHTML(item.title)}</h3><p>${escapeHTML(item.summary)}</p><p class="source-note">${escapeHTML(item.source)} · ${escapeHTML(item.note)}</p></div><div class="signal-side"><time datetime="${escapeHTML(item.date)}">${escapeHTML(item.dateLabel)}</time><a href="${escapeHTML(item.url)}" target="_blank" rel="noopener noreferrer">Open source ↗</a></div></article>`).join("");
  empty.hidden = shown.length !== 0;
  count.textContent = String(shown.length).padStart(2,"0") + " / " + String(records.length).padStart(2,"0") + " RECORDS";
 }
 document.querySelectorAll("[data-filter]").forEach(button => button.addEventListener("click", () => {
  filter = button.dataset.filter;
  document.querySelectorAll("[data-filter]").forEach(el => el.classList.toggle("selected", el === button));
  render();
 }));
 search.addEventListener("input",render);
 render();
})();