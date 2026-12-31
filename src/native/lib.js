// Shared helpers for the Food Continent app screens (storage, API, photos).
export const IS_APP = (() => {
  try {
    if (/FoodContinentApp/.test(navigator.userAgent)) return true;
    const q = new URLSearchParams(window.location.search);
    if (q.get("app") === "1") { sessionStorage.setItem("fc_app", "1"); return true; }
    if (q.get("app") === "0") { sessionStorage.removeItem("fc_app"); return false; }
    return sessionStorage.getItem("fc_app") === "1";
  } catch { return false; }
})();

export const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
export const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// ── Claude (through the existing /api/claude) ───────────────────────────────
export async function askClaude(prompt, maxTokens = 1200, skipCache = false) {
  const res = await fetch("/api/claude", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, maxTokens, skipCache }),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 429) { const e = new Error("rate_limit"); e.userMessage = data.message || "Daily limit reached. Please try again tomorrow."; throw e; }
  if (!res.ok) throw new Error(data.error || "API error");
  const t = (data.text || "").trim();
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  return JSON.parse(a >= 0 && b > a ? t.slice(a, b + 1) : t);
}

// ── Photos ──────────────────────────────────────────────────────────────────
const imgCache = {};
async function pexels(query, suffix = " food dish") {
  const key = import.meta.env.VITE_PEXELS_KEY;
  if (!key) return null;
  try {
    const r = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(query + suffix)}&per_page=1&orientation=landscape`, { headers: { Authorization: key } });
    if (r.ok) { const d = await r.json(); return d.photos?.[0]?.src?.large || null; }
  } catch {}
  return null;
}
async function wiki(query) {
  try {
    const r = await fetch("https://en.wikipedia.org/w/api.php?action=query&titles=" + encodeURIComponent(query) + "&prop=pageimages&pithumbsize=800&format=json&origin=*");
    const pages = (await r.json()).query?.pages;
    if (pages) { const p = Object.values(pages)[0]; if (p?.thumbnail?.source) return p.thumbnail.source; }
  } catch {}
  return null;
}
export async function dishPhoto(name) {
  if (name in imgCache) return imgCache[name];
  const stored = load("fcn_img", {});
  if (stored[name]) { imgCache[name] = stored[name]; return stored[name]; }
  const url = (await pexels(name)) || (await wiki(name));
  imgCache[name] = url;
  if (url) { stored[name] = url; const keys = Object.keys(stored); if (keys.length > 150) delete stored[keys[0]]; save("fcn_img", stored); }
  return url;
}

export async function stepPhoto(title, dish) {
  const k = "s:" + dish + ":" + title;
  if (k in imgCache) return imgCache[k];
  const stored = load("fcn_img", {});
  if (stored[k]) { imgCache[k] = stored[k]; return stored[k]; }
  const url = await pexels(title, " cooking food");
  imgCache[k] = url;
  if (url) { stored[k] = url; const keys = Object.keys(stored); if (keys.length > 150) delete stored[keys[0]]; save("fcn_img", stored); }
  return url;
}

// "400 g ramen noodles" -> amount on the right, name on the left
export function splitIng(str) {
  const m = String(str).match(/^((?:\d+\s+\d\/\d|\d+\/\d+|\d+(?:\.\d+)?|[\u00bc\u00bd\u00be])(?:\s*-\s*\d+(?:\.\d+)?)?(?:\s*(?:g|kg|ml|l|tsp|tbsp|cups?|oz|lb|lbs|cloves?|stalks?|slices?|pieces?|cans?|pinch(?:es)?|bunch(?:es)?|sprigs?|fl oz)\b)?)\s+(?:of\s+)?(.+)$/i);
  return m ? { amt: m[1], name: m[2] } : { amt: "", name: String(str) };
}

// ── Recipes ─────────────────────────────────────────────────────────────────
export const RECIPE_SCHEMA = `{"name":"Recipe Name","description":"One sentence","time":30,"difficulty":"Easy","servings":4,"ingredients":["item with qty"],"steps":["Full instruction for step 1"],"stepTitles":["Short step title"],"stepTimes":[0,300,0],"tip":"Chef tip","calories":450,"protein":28,"carbs":35,"fat":18}`;

export async function getRecipe(name, cuisine, hint = {}) {
  const cache = load("fcn_recipes", {});
  if (cache[name]) return cache[name];
  const parsed = await askClaude(
    `Generate a full authentic recipe for "${name}"${cuisine ? ` (${cuisine} cuisine)` : ""}. stepTitles holds a short 2 to 4 word title for each step (for example "Sauté the mushrooms") and steps holds the full instruction; both must have one value per step. stepTimes holds the seconds of any waiting or cooking time in each step (0 if none) and must have one value per step. Respond ONLY with JSON: ${RECIPE_SCHEMA}`,
    1600
  );
  const r = { ...parsed, cuisine: cuisine || hint.cuisine || "" };
  if (!Array.isArray(r.stepTimes)) r.stepTimes = [];
  cache[name] = r;
  const keys = Object.keys(cache); if (keys.length > 40) delete cache[keys[0]];
  save("fcn_recipes", cache);
  return r;
}

// Scale quantities like "2 cups rice" to a new serving count.
export function scaleIngredient(ing, ratio) {
  if (!ratio || ratio === 1) return ing;
  return ing.replace(/(\d+\s+\d\/\d|\d+\/\d+|\d+(\.\d+)?)/g, (m) => {
    let n;
    if (/^\d+\s+\d\/\d$/.test(m)) { const [w, f] = m.split(/\s+/); const [a, b] = f.split("/"); n = parseFloat(w) + a / b; }
    else if (/\//.test(m)) { const [a, b] = m.split("/"); n = a / b; }
    else n = parseFloat(m);
    const s = n * ratio;
    return Number.isInteger(s) ? String(s) : String(Math.round(s * 10) / 10);
  });
}

export const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? "Late night snack?" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};
export const mealWord = () => { const h = new Date().getHours(); return h < 11 ? "breakfast" : h < 16 ? "lunch" : "dinner"; };
export const todayKey = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
export const weekNumber = () => { const d = new Date(); const s = new Date(d.getFullYear(), 0, 1); return Math.floor((d - s) / 604800000); };

export const CUISINE_CHIPS = ["Italian", "Asian", "Mexican", "Indian", "Thai", "Chinese", "Japanese", "Korean", "Greek", "Lebanese", "Ethiopian", "French", "Peruvian"];
export const WORLD = [
  { c: "Italian", flag: "🇮🇹" }, { c: "Japanese", flag: "🇯🇵" }, { c: "Mexican", flag: "🇲🇽" },
  { c: "Indian", flag: "🇮🇳" }, { c: "Thai", flag: "🇹🇭" }, { c: "Moroccan", flag: "🇲🇦" },
  { c: "Korean", flag: "🇰🇷" }, { c: "Greek", flag: "🇬🇷" }, { c: "Peruvian", flag: "🇵🇪" },
  { c: "Lebanese", flag: "🇱🇧" }, { c: "Ethiopian", flag: "🇪🇹" }, { c: "Vietnamese", flag: "🇻🇳" },
];
export const CHALLENGE_CUISINES = ["Thai", "Moroccan", "Korean", "Peruvian", "Lebanese", "Indian", "Greek", "Ethiopian", "Vietnamese", "Mexican", "Japanese", "Turkish"];
export const PANTRY = ["Chicken", "Rice", "Eggs", "Garlic", "Tomato", "Spinach"];
export const PANTRY_OLD = ["Chicken", "Eggs", "Rice", "Pasta", "Potatoes", "Tomatoes", "Onions", "Garlic", "Beef", "Cheese", "Beans", "Spinach", "Bread", "Fish"];
export const DIETS = [["", "Any"], ["vegetarian", "Vegetarian"], ["vegan", "Vegan"], ["gluten-free", "Gluten-free"], ["dairy-free", "Dairy-free"], ["high protein", "High protein"]];
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// ── Dish lists (one cheap call returns many cards) ──────────────────────────
export async function dishList({ n = 8, cuisine = "", craving = "", items = [], diet = "", maxTime = 0, difficulty = "", likes = [], avoid = [], meal = "" } = {}) {
  const bits = [];
  if (items.length) bits.push(`Suggest ${n} different home-cooked dishes that use mostly these ingredients: ${items.join(", ")}.`);
  else if (craving) bits.push(`Suggest ${n} different dishes featuring or centered on "${craving}", from different cuisines if that makes sense.`);
  else bits.push(`Suggest ${n} varied, popular home-cooked dishes${meal ? " for " + meal : ""}${cuisine ? "" : " from many different world cuisines"}.`);
  if (cuisine) bits.push(`All dishes must be authentic ${cuisine} dishes.`);
  if (diet) bits.push(`Every dish must be ${diet}.`);
  if (maxTime) bits.push(`Every dish must take ${maxTime} minutes or less.`);
  if (difficulty) bits.push(`Every dish must be ${difficulty} difficulty.`);
  if (likes.length) bits.push(`The user enjoys ${likes.join(", ")} food, so include a few of those and mark them "forYou":true.`);
  if (avoid.length) bits.push(`Do not suggest: ${avoid.slice(0, 20).join(", ")}.`);
  const extra = items.length ? `,"have":["ingredients from the list used"],"missing":["up to 4 other ingredients needed"]` : "";
  const d = await askClaude(
    `${bits.join(" ")} Respond ONLY with JSON: {"dishes":[{"name":"Dish Name","description":"One enticing sentence","time":25,"difficulty":"Easy","cuisine":"Italian","emoji":"🍝"${extra}}]}`,
    items.length ? 1700 : 1500
  );
  return (d.dishes || []).filter((x) => x && x.name).slice(0, n);
}

// ── Nearby restaurants (real places only) ───────────────────────────────────
export function getPosition() {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error("no_geo"));
    navigator.geolocation.getCurrentPosition(res, rej, { timeout: 12000, maximumAge: 120000 });
  });
}
export async function nearbyPlaces(term) {
  const pos = await getPosition();
  const lat = pos.coords.latitude, lng = pos.coords.longitude;
  const r = await fetch("/api/places", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lat, lng, cuisine: term || "" }) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.places?.length) return { lat, lng, places: [] };
  const price = { PRICE_LEVEL_INEXPENSIVE: "$", PRICE_LEVEL_MODERATE: "$$", PRICE_LEVEL_EXPENSIVE: "$$$", PRICE_LEVEL_VERY_EXPENSIVE: "$$$$" };
  const places = d.places.slice(0, 5).map((p) => ({ name: p.name, address: p.address || "", rating: p.rating || null, price: price[p.priceLevel] || "", isOpen: p.isOpen ?? null, mapsUri: p.mapsUri || (p.placeId ? `https://www.google.com/maps/place/?q=place_id:${p.placeId}` : `https://www.google.com/maps/search/${encodeURIComponent(p.name)}`) }));
  return { lat, lng, places };
}
export async function signatureDishes(term, names) {
  const d = await askClaude(`These are real ${term || "local"} restaurants: ${names.join(", ")}. For each, name 4 dishes worth trying that fit "${term || "their cuisine"}". Respond ONLY with JSON: {"restaurants":[{"name":"Exact name","menu":["Dish 1","Dish 2","Dish 3","Dish 4"]}]}`, 600);
  const m = {}; (d.restaurants || []).forEach((x) => { m[x.name] = x.menu || []; });
  return names.map((n, i) => m[n] || (d.restaurants?.[i]?.menu) || []);
}
