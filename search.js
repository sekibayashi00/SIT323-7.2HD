// ----- Demo product data (replace with your real data or fetch from a JSON file) -----
const products = [
  { id: 101, name: "Classic Denim Jeans", price: 50.99, sizes: ["S","M","L"], colour: "Blue", material: "Denim", img: "denim.jpg", addedAt: "2025-08-01" },
  { id: 102, name: "Winter Puffer Jacket", price: 149.00, sizes: ["M","L","XL"], colour: "Black", material: "Down", img: "puffer.jpg", addedAt: "2025-08-20" },
  { id: 103, name: "Cotton Crew Tee", price: 19.95, sizes: ["S","M","L","XL"], colour: "White", material: "Cotton", img: "tee-white.jpg", addedAt: "2025-07-10" },
  { id: 104, name: "Oversized Hoodie", price: 79.00, sizes: ["M","L","XL"], colour: "Black", material: "Polyester", img: "hoodie-black.jpg", addedAt: "2025-06-15" },
  { id: 105, name: "Leather Belt", price: 39.00, sizes: ["S","M","L"], colour: "Brown", material: "Leather", img: "belt.jpg", addedAt: "2025-05-28" },
  { id: 106, name: "Relaxed Fit Chinos", price: 69.50, sizes: ["S","M","L","XL"], colour: "Blue", material: "Blend", img: "chinos.jpg", addedAt: "2025-08-30" },
  { id: 107, name: "Classic White Shirt", price: 59.00, sizes: ["S","M","L","XL"], colour: "White", material: "Cotton", img: "shirt-white.jpg", addedAt: "2025-07-28" },
  { id: 108, name: "Running Sneakers", price: 129.00, sizes: ["M","L"], colour: "Blue", material: "Polyester", img: "sneakers.jpg", addedAt: "2025-06-05" },
  { id: 109, name: "Quilted Vest", price: 89.00, sizes: ["S","M","L"], colour: "Black", material: "Polyester", img: "vest.jpg", addedAt: "2025-08-10" },
  { id: 110, name: "Ripped Denim Jacket", price: 119.00, sizes: ["S","M","L"], colour: "Blue", material: "Denim", img: "denim-jacket.jpg", addedAt: "2025-04-12" },
];

// ----- Elements -----
const els = {
  searchForm: document.getElementById("searchForm"),
  searchInput: document.getElementById("searchInput"),
  searchBtn: document.getElementById("searchBtn"),
  sortSelect: document.getElementById("sortSelect"),
  priceRange: document.getElementById("priceRange"),
  priceValue: document.getElementById("priceValue"),
  sizeGroup: document.getElementById("sizeGroup"),
  colour: document.getElementById("colour"),
  material: document.getElementById("material"),
  resultsHeading: document.getElementById("resultsHeading"),
  resultsCount: document.getElementById("resultsCount"),
  resultsGrid: document.getElementById("resultsGrid"),
  prevPage: document.getElementById("prevPage"),
  nextPage: document.getElementById("nextPage"),
};

// ----- State -----
const state = {
  query: "",
  priceMax: Math.ceil(Math.max(...products.map(p => p.price))),
  sizes: new Set(), // selected sizes
  colour: "",
  material: "",
  sort: "relevance",
  page: 1,
  perPage: 8,
};

// ----- Init -----
function init() {
  // set price slider bounds and label
  els.priceRange.max = String(state.priceMax);
  els.priceRange.value = String(state.priceMax);
  els.priceValue.textContent = state.priceMax.toFixed(0);

  // prefill query from URL (?q=...)
  const params = new URLSearchParams(location.search);
  if (params.has("q")) {
    state.query = params.get("q");
    els.searchInput.value = state.query;
  }

  // wire events
  els.searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    state.query = els.searchInput.value.trim();
    state.page = 1;
    render();
  });

  els.priceRange.addEventListener("input", () => {
    state.priceMax = Number(els.priceRange.value);
    els.priceValue.textContent = String(state.priceMax);
    state.page = 1;
    render();
  });

  els.sizeGroup.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-size]");
    if (!btn) return;
    const size = btn.getAttribute("data-size");
    if (state.sizes.has(size)) {
      state.sizes.delete(size);
      btn.classList.remove("btn-secondary");
      btn.classList.add("btn-outline-secondary");
      btn.setAttribute("aria-pressed", "false");
    } else {
      state.sizes.add(size);
      btn.classList.remove("btn-outline-secondary");
      btn.classList.add("btn-secondary");
      btn.setAttribute("aria-pressed", "true");
    }
    state.page = 1;
    render();
  });

  els.colour.addEventListener("change", () => {
    state.colour = els.colour.value;
    state.page = 1;
    render();
  });

  els.material.addEventListener("change", () => {
    state.material = els.material.value;
    state.page = 1;
    render();
  });

  els.sortSelect.addEventListener("change", () => {
    state.sort = els.sortSelect.value;
    state.page = 1;
    render();
  });

  els.prevPage.addEventListener("click", (e) => {
    e.preventDefault();
    if (state.page > 1) {
      state.page--;
      render();
    }
  });

  els.nextPage.addEventListener("click", (e) => {
    e.preventDefault();
    const { totalPages } = getFiltered();
    if (state.page < totalPages) {
      state.page++;
      render();
    }
  });

  render();
}

// ----- Filtering + sorting -----
function getFiltered() {
  const q = state.query.toLowerCase();

  let list = products.filter(p => {
    const matchesQuery =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.material.toLowerCase().includes(q) ||
      p.colour.toLowerCase().includes(q);

    const matchesPrice = p.price <= state.priceMax;
    const matchesSize = state.sizes.size === 0 || [...state.sizes].some(s => p.sizes.includes(s));
    const matchesColour = !state.colour || p.colour === state.colour;
    const matchesMaterial = !state.material || p.material === state.material;

    return matchesQuery && matchesPrice && matchesSize && matchesColour && matchesMaterial;
  });

  // crude relevance: items containing the exact query move up
  const score = (p) => {
    if (!q) return 0;
    let s = 0;
    if (p.name.toLowerCase().includes(q)) s += 2;
    if (p.material.toLowerCase().includes(q)) s += 1;
    if (p.colour.toLowerCase().includes(q)) s += 1;
    return s;
  };

  switch (state.sort) {
    case "priceAsc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "priceDesc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "newest":
      list.sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));
      break;
    default: // relevance
      list.sort((a, b) => score(b) - score(a));
  }

  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / state.perPage));
  const start = (state.page - 1) * state.perPage;
  const pageItems = list.slice(start, start + state.perPage);

  return { pageItems, total, totalPages };
}

// ----- Rendering -----
function render() {
  els.resultsHeading.textContent = `Results for “${state.query || "..."}”`;

  const { pageItems, total, totalPages } = getFiltered();
  els.resultsCount.textContent = `${total} ${total === 1 ? "result" : "results"}`;

  els.resultsGrid.innerHTML = pageItems.map(cardHTML).join("");

  // pagination buttons enable/disable
  els.prevPage.parentElement.classList.toggle("disabled", state.page <= 1);
  els.nextPage.parentElement.classList.toggle("disabled", state.page >= totalPages);

  // update URL (so refresh keeps the query)
  const params = new URLSearchParams(location.search);
  state.query ? params.set("q", state.query) : params.delete("q");
  history.replaceState(null, "", `${location.pathname}?${params.toString()}`);
}

function cardHTML(p) {
  const imgSrc = p.img || "placeholder.png";
  const price = `$${p.price.toFixed(2)}`;
  return `
    <div class="col">
      <div class="border rounded p-3 text-center h-100">
        <img src="${imgSrc}" alt="${p.name}" class="img-fluid mb-2" loading="lazy">
        <div class="fw-semibold">${p.name}</div>
        <div class="text-muted">${price}</div>
        <div class="small mt-1 text-muted">${p.colour} · ${p.material}</div>
        <div class="small">Sizes: ${p.sizes.join(", ")}</div>
        <button class="btn btn-sm btn-primary mt-2" type="button">Add to cart</button>
      </div>
    </div>`;
}

// Go!
document.addEventListener("DOMContentLoaded", init);
