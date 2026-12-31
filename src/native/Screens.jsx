import { useState, useEffect, useRef } from "react";
import { dishList, nearbyPlaces, signatureDishes, askClaude, getRecipe, scaleIngredient, load, save, PANTRY, DIETS, DAYS, CHALLENGE_CUISINES, weekNumber } from "./lib.js";
import { I, Photo, SkelRow, Meta } from "./ui.jsx";

export const DishRow = ({ d, onOpen, extra, right }) => (
  <button className="n-row n-fade" onClick={() => onOpen(d)}>
    <div className="n-th"><Photo name={d.name} src={d.image} emoji={d.emoji || "🍽️"} /></div>
    <div className="n-bd">
      <b>{d.name}</b>
      {d.description && <p>{d.description}</p>}
      <Meta d={d} />
      {extra}
    </div>
    {right}
  </button>
);

function FilterSheet({ f, setF, onClose }) {
  const T = [[0, "Any"], [15, "15 min"], [30, "30 min"], [45, "45 min"], [60, "1 hour"]];
  const D = [["", "Any"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]];
  return (
    <div className="n-modal" onClick={onClose}><div onClick={(e) => e.stopPropagation()}>
      <h3 style={{ margin: "0 0 14px", fontSize: 20, letterSpacing: "-.4px" }}>Filters</h3>
      <div className="n-meta" style={{ margin: "0 0 8px" }}>Cooking time (up to)</div>
      <div className="n-pantry">{T.map(([v, l]) => <button key={v} className={"n-chip" + (f.time === v ? " on" : "")} onClick={() => setF({ ...f, time: v })}>{l}</button>)}</div>
      <div className="n-meta" style={{ margin: "0 0 8px" }}>Dietary preference</div>
      <div className="n-pantry">{DIETS.map(([v, l]) => <button key={v} className={"n-chip" + (f.diet === v ? " on" : "")} onClick={() => setF({ ...f, diet: v })}>{l}</button>)}</div>
      <div className="n-meta" style={{ margin: "0 0 8px" }}>Difficulty</div>
      <div className="n-pantry">{D.map(([v, l]) => <button key={v} className={"n-chip" + (f.difficulty === v ? " on" : "")} onClick={() => setF({ ...f, difficulty: v })}>{l}</button>)}</div>
      <button className="n-btn" style={{ marginTop: 6 }} onClick={onClose}>Apply</button>
    </div></div>
  );
}
export const NO_FILTER = { time: 0, diet: "", difficulty: "" };
export { FilterSheet };

// ── SEARCH ──────────────────────────────────────────────────────────────────
const POPULAR = ["Ramen", "Tacos", "Pizza", "Biryani", "Sushi", "Burgers"];

export function SearchScreen({ store, openRecipe, initial, clearInitial, toast }) {
  const [q, setQ] = useState("");
  const [term, setTerm] = useState("");
  const [mode, setMode] = useState("cook");
  const [filters, setFilters] = useState(NO_FILTER);
  const [showF, setShowF] = useState(false);
  const [dishes, setDishes] = useState(null);
  const [places, setPlaces] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [recents, setRecents] = useState(() => load("fcn_searches", []));
  const reqId = useRef(0);

  const runCook = async (t, f = filters) => {
    const id = ++reqId.current; setBusy(true); setErr(""); setDishes(null);
    try {
      const list = await dishList({ n: 8, craving: t, diet: f.diet, maxTime: f.time, difficulty: f.difficulty });
      if (id === reqId.current) setDishes(list);
    } catch (e) { if (id === reqId.current) setErr(e.userMessage || "Something went wrong. Try again."); }
    if (id === reqId.current) setBusy(false);
  };
  const runNear = async (t) => {
    const id = ++reqId.current; setBusy(true); setErr(""); setPlaces(null);
    try {
      const { places: p } = await nearbyPlaces(t);
      if (id !== reqId.current) return;
      if (!p.length) { setPlaces([]); setBusy(false); return; }
      let menus = []; try { menus = await signatureDishes(t, p.slice(0, 3).map((x) => x.name)); } catch {}
      if (id === reqId.current) setPlaces(p.map((x, i) => ({ ...x, menu: menus[i] || [] })));
    } catch (e) {
      if (id === reqId.current) setErr(e && e.code === 1 ? "Allow location access in Settings to find places near you." : e.userMessage || "Couldn't get your location. Check that location is on and try again.");
    }
    if (id === reqId.current) setBusy(false);
  };
  const go = (text, m = mode) => {
    const t = (typeof text === "string" ? text : q).trim().slice(0, 60);
    if (!t) return;
    setQ(t); setTerm(t); setDishes(null); setPlaces(null);
    const r = [t, ...recents.filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 8); setRecents(r); save("fcn_searches", r);
    if (m === "cook") runCook(t); else runNear(t);
    if (document.activeElement) document.activeElement.blur();
  };
  useEffect(() => { if (initial) { const m = initial.mode || "cook"; setMode(m); go(initial.q ?? initial, m); clearInitial(); } }, [initial]);
  const switchMode = (m) => {
    setMode(m);
    if (!term) return;
    if (m === "cook" && !dishes && !busy) runCook(term);
    if (m === "near" && !places && !busy) runNear(term);
  };
  const applyFilters = (f) => { setFilters(f); };

  return (
    <div className="n-scroll">
      <h1 className="n-h1" style={{ marginTop: 8 }}>Search</h1>
      <form className="n-search" onSubmit={(e) => { e.preventDefault(); go(); }}>
        <I.search />
        <input type="search" enterKeyHint="search" placeholder="Search any food or dish" value={q} maxLength={60} onChange={(e) => setQ(e.target.value)} />
        {q && <button type="submit" className="n-go">Go</button>}
      </form>

      {!term && (
        <div className="n-fade">
          <div className="n-h2">Popular searches</div>
          <div className="n-pantry">{POPULAR.map((p) => <button key={p} className="n-chip" onClick={() => go(p)}>{p}</button>)}</div>
          {recents.length > 0 && <>
            <div className="n-h2">Recent <button onClick={() => { setRecents([]); save("fcn_searches", []); }}>Clear</button></div>
            <div className="n-pantry">{recents.map((p) => <button key={p} className="n-chip" onClick={() => go(p)}>{p}</button>)}</div>
          </>}
        </div>
      )}

      {term && (
        <>
          <div className="n-seg" style={{ marginTop: 14 }}>
            <button className={mode === "cook" ? "on" : ""} onClick={() => switchMode("cook")}>Cook at home</button>
            <button className={mode === "near" ? "on" : ""} onClick={() => switchMode("near")}>Find nearby</button>
          </div>
          {err && <div className="n-err">{err}</div>}

          {mode === "cook" && (
            <>
              <div className="n-h2" style={{ marginTop: 18 }}>Cook "{term}" at home
                <button onClick={() => setShowF(true)} style={{ display: "flex", alignItems: "center", gap: 5 }}><I.filter /> Filters{(filters.time || filters.diet || filters.difficulty) ? " •" : ""}</button></div>
              {busy && !dishes && <SkelRow n={4} />}
              {dishes && dishes.length === 0 && <div className="n-empty"><b>No dishes found</b>Try a different search or loosen the filters.</div>}
              {dishes && dishes.map((d, i) => <DishRow key={d.name + i} d={d} onOpen={openRecipe} />)}
              {err && <button className="n-btn soft sm" onClick={() => runCook(term)}>Try again</button>}
            </>
          )}

          {mode === "near" && (
            <>
              <div className="n-h2" style={{ marginTop: 18 }}>Where to get "{term}"</div>
              {busy && !places && <SkelRow n={3} />}
              {places && places.length === 0 && !err && (
                <div className="n-empty"><b>No places found nearby</b>We only show real places. Try a broader search, or open Google Maps.
                  <a className="n-btn soft sm" style={{ marginTop: 14, textDecoration: "none" }} href={`https://www.google.com/maps/search/${encodeURIComponent(term + " restaurant")}`} target="_blank" rel="noopener noreferrer"><I.pin /> Search in Maps</a></div>
              )}
              {places && places.map((p, i) => <Restaurant key={p.name + i} p={p} term={term} openRecipe={openRecipe} />)}
              {err && <button className="n-btn soft sm" onClick={() => runNear(term)}>Try again</button>}
            </>
          )}
        </>
      )}
      {showF && <FilterSheet f={filters} setF={applyFilters} onClose={() => { setShowF(false); if (term && mode === "cook") runCook(term, filters); }} />}
    </div>
  );
}

function Restaurant({ p, term, openRecipe }) {
  const dish = (p.menu && p.menu[0]) || term;
  return (
    <div className="n-rest n-fade">
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <h3><a href={p.mapsUri} target="_blank" rel="noopener noreferrer" style={{ color: "inherit", textDecoration: "none" }}>{p.name}</a></h3>
        {p.price && <span className="n-pill">{p.price}</span>}
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center", margin: "8px 0", flexWrap: "wrap" }}>
        {p.rating && <span className="n-meta" style={{ margin: 0 }}>★ {p.rating}</span>}
        {p.isOpen === true && <span className="n-pill g">Open now</span>}
        {p.isOpen === false && <span className="n-pill r">Closed</span>}
      </div>
      {p.address && <div className="n-meta" style={{ margin: "0 0 10px", fontWeight: 500 }}>{p.address}</div>}
      {p.menu && p.menu.length > 0 && <>
        <div className="n-meta" style={{ margin: "4px 0 8px", textTransform: "uppercase", letterSpacing: ".6px", fontSize: 11.5 }}>Dishes to try</div>
        <div className="n-pantry" style={{ margin: "0 0 12px" }}>{p.menu.map((m) => <button key={m} className="n-chip sm" onClick={() => openRecipe({ name: m, cuisine: "" })}>{m}</button>)}</div>
      </>}
      <div className="n-meta" style={{ margin: "0 0 8px", textTransform: "uppercase", letterSpacing: ".6px", fontSize: 11.5 }}>Order online</div>
      <div className="n-del">
        <a href={`https://www.ubereats.com/search?q=${encodeURIComponent(dish + " " + p.name)}`} target="_blank" rel="noopener noreferrer" aria-label="Order on Uber Eats"><img src="/img/ubereats.webp" alt="Uber Eats" /></a>
        <a href={`https://www.doordash.com/search/store/${encodeURIComponent(p.name)}/`} target="_blank" rel="noopener noreferrer" aria-label="Order on DoorDash"><img src="/img/doordash.webp" alt="DoorDash" /></a>
        <a href={`https://www.grubhub.com/search?queryText=${encodeURIComponent(p.name)}`} target="_blank" rel="noopener noreferrer" aria-label="Order on Grubhub"><img src="/img/grubhub.webp" alt="Grubhub" /></a>
      </div>
      <a className="n-btn soft sm" style={{ marginTop: 10, textDecoration: "none" }} href={p.mapsUri} target="_blank" rel="noopener noreferrer"><I.pin /> Open in Maps</a>
    </div>
  );
}

// ── COOK (Smart Pantry) ─────────────────────────────────────────────────────
export function CookScreen({ store, openRecipe, toast }) {
  const [sel, setSel] = useState(() => load("fcn_pantry", []));
  const [custom, setCustom] = useState("");
  const filters = NO_FILTER;
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const all = [...PANTRY, ...sel.filter((s) => !PANTRY.includes(s))];
  const tog = (x) => { const n = sel.includes(x) ? sel.filter((y) => y !== x) : [...sel, x]; setSel(n); save("fcn_pantry", n); };
  const add = () => {
    const parts = custom.split(/[,;]+/).map((s) => s.trim()).filter(Boolean).map((s) => s[0].toUpperCase() + s.slice(1));
    if (!parts.length) return;
    const n = [...sel, ...parts.filter((p) => !sel.some((s) => s.toLowerCase() === p.toLowerCase()))].slice(0, 20);
    setSel(n); save("fcn_pantry", n); setCustom("");
  };
  const find = async () => {
    if (!sel.length) { setErr("Pick at least one ingredient."); return; }
    setErr(""); setBusy(true); setRes(null);
    try { setRes(await dishList({ n: 6, items: sel, diet: filters.diet, maxTime: filters.time, difficulty: filters.difficulty })); }
    catch (e) { setErr(e.userMessage || "Something went wrong. Try again."); }
    setBusy(false);
  };
  return (
    <div className="n-scroll">
      <h1 className="n-h1" style={{ marginTop: 8 }}>What's in your kitchen?</h1>
      <p className="n-sub">Find recipes using what you have</p>
      <div className="n-pantry" style={{ marginTop: 18 }}>{all.map((x) => <button key={x} className={"n-chip big" + (sel.includes(x) ? " on ck" : "")} onClick={() => tog(x)}>{x}</button>)}</div>
      <form className="n-search" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <I.plus />
        <input placeholder="Add an ingredient" value={custom} maxLength={40} enterKeyHint="done" onChange={(e) => setCustom(e.target.value)} />
        {custom && <button type="submit" className="n-go">Add</button>}
      </form>
      <button className="n-btn" style={{ marginTop: 16 }} onClick={find} disabled={busy}>{busy ? "Finding…" : "Find recipes"}</button>
      {err && <div className="n-err">{err}</div>}
      {busy && <div style={{ marginTop: 18 }}><SkelRow n={3} /></div>}
      {res && (
        <>
          <div className="n-h2">Ideas for you</div>
          {res.length === 0 && <div className="n-empty"><b>No matches</b>Try adding another ingredient.</div>}
          {res.map((d, i) => (
            <div key={d.name + i} role="button" tabIndex={0} className="n-idea n-fade" onClick={() => openRecipe(d)}>
              <div className="n-ip"><Photo name={d.name} emoji={d.emoji} /></div>
              <div className="n-ib">
                <b>{d.name}</b>
                <div className="n-meta"><I.clock /> {d.time} min <span style={{ marginLeft: 12 }}><I.bars /> {d.difficulty}</span></div>
                <div style={{ marginTop: 6 }}>
                  {d.missing && d.missing.length > 0
                    ? <><span className="n-pill r">Missing: {d.missing.slice(0, 3).join(", ")}</span>
                      <span role="button" className="n-pill" style={{ marginLeft: 6 }} onClick={(e) => { e.stopPropagation(); const n = store.addGrocery(d.missing); toast(n ? n + " added to grocery list" : "Already on your list"); }}>+ List</span></>
                    : <span className="n-pill g">You have everything</span>}
                </div>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}

// ── SAVED ───────────────────────────────────────────────────────────────────
const dk = (d) => d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();

export function SavedScreen({ store, openRecipe, goSearch, toast, seg: segP, setSeg: setSegP }) {
  const [segL, setSegL] = useState("book");
  const seg = segP || segL, setSeg = setSegP || setSegL;
  const [filter, setFilter] = useState("all");
  const titles = { plan: "Meal plan", groc: "Shopping list", me: "My cooking journey" };
  return (
    <div className="n-scroll">
      {seg !== "book" && <button className="n-backrow" onClick={() => setSeg("book")}><I.back /> Cookbook</button>}
      <h1 className="n-h1" style={{ marginTop: seg === "book" ? 8 : 2 }}>{seg === "book" ? "Your cookbook" : titles[seg]}</h1>
      {seg === "book" && <Book store={store} filter={filter} setFilter={setFilter} openRecipe={openRecipe} goSearch={goSearch} toast={toast} setSeg={setSeg} />}
      {seg === "plan" && <Plan store={store} openRecipe={openRecipe} toast={toast} setSeg={setSeg} />}
      {seg === "groc" && <Grocery store={store} toast={toast} />}
      {seg === "me" && <Journey store={store} goSearch={goSearch} />}
    </div>
  );
}

function Book({ store, filter, setFilter, openRecipe, goSearch, toast, setSeg }) {
  const cols = Object.keys(store.collections);
  const [newName, setNewName] = useState("");
  const [adding, setAdding] = useState(false);
  let list = [];
  if (filter === "all") { const seen = new Set(); list = [...store.saved, ...store.made].filter((d) => !seen.has(d.name) && seen.add(d.name)); }
  else if (filter === "fav") list = store.saved;
  else if (filter === "made") list = store.made;
  else if (filter === "recent") list = store.recent;
  else list = (store.collections[filter] || []).map((n) => store.saved.find((s) => s.name === n)).filter(Boolean);
  const empty = {
    all: ["Nothing here yet", "Tap the bookmark on any recipe to keep it here."],
    fav: ["No favorites yet", "Tap the bookmark on any recipe to keep it here."],
    made: ["Nothing cooked yet", "Finish Cook Mode and tap “I made this”."],
    recent: ["No recent recipes", "Recipes you open will show up here."],
  };
  const days = Array.from({ length: 5 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() + k); return d; });
  const left = store.grocery.filter((g) => !g.done).length;
  return (
    <>
      <div className="n-chips" style={{ paddingTop: 0 }}>
        {[["all", "All"], ["fav", "Favorites"], ["made", "Made it"], ["recent", "Recent"]].map(([k, l]) => <button key={k} className={"n-chip" + (filter === k ? " on" : "")} onClick={() => setFilter(k)}>{l}</button>)}
        {cols.map((c) => <button key={c} className={"n-chip" + (filter === c ? " on" : "")} onClick={() => setFilter(c)}>{c}</button>)}
        <button className="n-chip" onClick={() => setAdding(true)}>+ New</button>
      </div>
      {adding && (
        <form className="n-search" style={{ marginTop: 10 }} onSubmit={(e) => { e.preventDefault(); const n = newName.trim(); if (n) { store.newCollection(n); setFilter(n); toast("Collection created"); } setNewName(""); setAdding(false); }}>
          <input autoFocus placeholder="Collection name" value={newName} maxLength={30} onChange={(e) => setNewName(e.target.value)} />
          <button className="n-go" type="submit">Create</button>
        </form>
      )}
      <div className="n-week">
        <button className="n-wh" onClick={() => setSeg("plan")}><b>This week</b><span>Meal plan ›</span></button>
        <div className="n-wd">
          {days.map((d, k) => {
            const p = store.plan[dk(d)];
            return (
              <button key={k} onClick={() => (p ? openRecipe(p) : setSeg("plan"))} aria-label={p ? p.name : "Plan a meal"}>
                <span>{DAYS[(d.getDay() + 6) % 7]}</span>
                <i>{p ? <Photo name={p.name} src={p.image} /> : <I.plus />}</i>
              </button>
            );
          })}
        </div>
      </div>
      {cols.includes(filter) && <div style={{ textAlign: "right", margin: "6px 0 0" }}><button className="n-chip sm" style={{ border: "none", background: "none", color: "#b91c1c" }} onClick={() => { store.deleteCollection(filter); setFilter("all"); }}>Delete collection</button></div>}
      <div style={{ marginTop: 8 }}>
        {list.length === 0 && (
          <div className="n-empty"><b>{(empty[filter] || ["Empty collection", "Open a recipe and tap Collection to add it here."])[0]}</b>{(empty[filter] || ["", "Open a recipe and tap Collection to add it here."])[1]}
            <button className="n-btn soft sm" style={{ marginTop: 14 }} onClick={() => goSearch("")}>Find something to cook</button></div>
        )}
        {list.map((d, i) => (
          <div key={d.name + i} role="button" tabIndex={0} className="n-lr" onClick={() => openRecipe(d)}>
            <div className="n-th"><Photo name={d.name} src={d.image} emoji={d.emoji || "🍽️"} /></div>
            <div className="n-bd"><b>{d.name}</b>{d.time ? <div className="n-meta"><I.clock /> {d.time} min</div> : null}</div>
            <span role="button" tabIndex={0} aria-label={store.isSaved(d.name) ? "Remove from cookbook" : "Save"} className="n-bm" onClick={(e) => { e.stopPropagation(); store.saveDish(d); }}><I.bookmark a={store.isSaved(d.name)} /></span>
          </div>
        ))}
      </div>
      <button className="n-btn ghost" style={{ marginTop: 14 }} onClick={() => setSeg("groc")}><I.cart /> Shopping list{left > 0 && <span className="n-dot">{left}</span>}</button>
    </>
  );
}

function Plan({ store, openRecipe, toast, setSeg }) {
  const [pick, setPick] = useState(null);
  const [busy, setBusy] = useState(false);
  const days = Array.from({ length: 7 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() + k); return d; });
  const planned = days.map((d) => store.plan[dk(d)]).filter(Boolean);
  const makeList = async () => {
    setBusy(true); let n = 0, fail = 0;
    for (const p of planned) {
      try { const r = await getRecipe(p.name, p.cuisine); n += store.addGrocery(r.ingredients || []); } catch { fail++; }
    }
    setBusy(false);
    toast(fail ? "Added " + n + " items (" + fail + " recipes failed)" : n + " items added to grocery list");
    if (!fail) setSeg("groc");
  };
  return (
    <div style={{ marginTop: 14 }}>
      {days.map((d, k) => {
        const p = store.plan[dk(d)];
        return (
          <div key={k} className="n-row" style={{ cursor: "default" }}>
            <div style={{ width: 52, textAlign: "center", flexShrink: 0 }}><div className="n-meta" style={{ margin: 0 }}>{k === 0 ? "Today" : DAYS[(d.getDay() + 6) % 7]}</div><b style={{ fontSize: 22 }}>{d.getDate()}</b></div>
            {p ? (
              <button style={{ flex: 1, display: "flex", gap: 10, alignItems: "center", background: "none", border: "none", textAlign: "left", padding: 0, minWidth: 0 }} onClick={() => openRecipe(p)}>
                <div className="n-th" style={{ width: 52, height: 52, borderRadius: 11 }}><Photo name={p.name} src={p.image} /></div>
                <b style={{ fontSize: 15, flex: 1 }}>{p.name}</b>
              </button>
            ) : <button className="n-chip sm" style={{ flex: 1, textAlign: "left", color: "#8d827a" }} onClick={() => setPick(dk(d))}>+ Add a meal</button>}
            {p && <button className="n-ico" style={{ width: 34, height: 34 }} aria-label="Remove" onClick={() => store.setPlanDay(dk(d), null)}><I.close /></button>}
          </div>
        );
      })}
      <button className="n-btn" style={{ marginTop: 8 }} disabled={!planned.length || busy} onClick={makeList}><I.cart /> {busy ? "Building list…" : "Make grocery list"}</button>
      {pick && (
        <div className="n-modal" onClick={() => setPick(null)}><div onClick={(e) => e.stopPropagation()}>
          <h3 style={{ margin: "0 0 12px", fontSize: 20, letterSpacing: "-.4px" }}>Pick a saved recipe</h3>
          {store.saved.length === 0 && <div className="n-empty"><b>Nothing saved yet</b>Save a recipe first, then plan it.</div>}
          {store.saved.map((s) => <DishRow key={s.name} d={s} onOpen={() => { store.setPlanDay(pick, s); setPick(null); }} />)}
        </div></div>
      )}
    </div>
  );
}

function Grocery({ store, toast }) {
  const [t, setT] = useState("");
  const left = store.grocery.filter((g) => !g.done);
  const share = async () => {
    const text = "🛒 Grocery list\n\n" + left.map((g) => "• " + g.text).join("\n");
    try { if (navigator.share) await navigator.share({ title: "Grocery list", text }); else { await navigator.clipboard.writeText(text); toast("List copied"); } } catch {}
  };
  return (
    <div style={{ marginTop: 14 }}>
      <form className="n-search" onSubmit={(e) => { e.preventDefault(); if (t.trim()) { store.addGrocery([t]); setT(""); } }}>
        <I.plus /><input placeholder="Add an item" value={t} maxLength={80} enterKeyHint="done" onChange={(e) => setT(e.target.value)} />{t && <button className="n-go" type="submit">Add</button>}
      </form>
      <div style={{ marginTop: 14 }}>
        {store.grocery.length === 0 && <div className="n-empty"><b>Your list is empty</b>Add missing ingredients from a recipe, or build a list from your meal plan.</div>}
        {store.grocery.map((g, i) => (
          <div key={i} className={"n-glist" + (g.done ? " on" : "")}>
            <button className="n-ing on" style={{ all: "unset", cursor: "pointer" }} onClick={() => store.toggleGrocery(i)} aria-label="Toggle item">
              <span className="n-ck" style={{ display: "flex", width: 24, height: 24, borderRadius: "50%", border: "2px solid " + (g.done ? "#FF6A00" : "#d9cfc6"), background: g.done ? "#FF6A00" : "#fff", color: "#fff", alignItems: "center", justifyContent: "center" }}>{g.done && <I.check />}</span>
            </button>
            <span className="n-t" onClick={() => store.toggleGrocery(i)}>{g.text}</span>
            <button className="n-ico" style={{ width: 32, height: 32, background: "none" }} onClick={() => store.removeGrocery(i)} aria-label="Remove item"><I.trash /></button>
          </div>
        ))}
      </div>
      {store.grocery.length > 0 && (
        <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
          <button className="n-btn soft sm" onClick={share} disabled={!left.length}><I.share /> Share</button>
          <button className="n-btn ghost sm" onClick={store.clearDone} disabled={left.length === store.grocery.length}>Clear checked</button>
        </div>
      )}
    </div>
  );
}

const BADGES = [
  { e: "🍳", t: "First cook", d: "Cook your first recipe", ok: (s) => s.cooked >= 1 },
  { e: "🔪", t: "Home chef", d: "Cook 5 recipes", ok: (s) => s.cooked >= 5 },
  { e: "👨‍🍳", t: "Sous chef", d: "Cook 10 recipes", ok: (s) => s.cooked >= 10 },
  { e: "🧭", t: "Explorer", d: "Cook from 3 cuisines", ok: (s) => s.cuisines >= 3 },
  { e: "🌍", t: "Globe trotter", d: "Cook from 10 cuisines", ok: (s) => s.cuisines >= 10 },
];
function Journey({ store, goSearch }) {
  const cuisinesSet = [...new Set(store.made.map((m) => (m.cuisine || "").trim()).filter(Boolean))];
  const s = { cooked: store.made.length, cuisines: cuisinesSet.length };
  const wk = weekNumber();
  const target = CHALLENGE_CUISINES[wk % CHALLENGE_CUISINES.length];
  const weekAgo = Date.now() - 7 * 864e5;
  const done = store.made.some((m) => (m.cuisine || "").toLowerCase().includes(target.toLowerCase()) && m.at > weekAgo);
  return (
    <div style={{ marginTop: 16 }}>
      <div className="n-grid" style={{ marginBottom: 12 }}>
        <div className="n-badge" style={{ display: "block", margin: 0 }}><b style={{ fontSize: 30 }}>{s.cooked}</b><div className="n-meta" style={{ margin: 0 }}>Recipes cooked</div></div>
        <div className="n-badge" style={{ display: "block", margin: 0 }}><b style={{ fontSize: 30 }}>{s.cuisines}</b><div className="n-meta" style={{ margin: 0 }}>Cuisines explored</div></div>
      </div>
      <div className="n-badge" style={{ display: "block", background: "#FFF3E8", border: "none" }}>
        <div className="n-meta" style={{ margin: 0, color: "#E85D00", textTransform: "uppercase", letterSpacing: ".6px", fontSize: 11.5 }}>This week's challenge</div>
        <b style={{ fontSize: 19, letterSpacing: "-.3px", display: "block", margin: "6px 0 4px" }}>Cook something {target}</b>
        <div className="n-meta" style={{ margin: 0 }}>{done ? "Done. Nice work!" : "Pick any recipe and finish Cook Mode."}</div>
        <div className="n-bar2"><i style={{ width: done ? "100%" : "0%" }} /></div>
        {!done && <button className="n-btn sm" style={{ marginTop: 12 }} onClick={() => goSearch(target)}>Find a {target} recipe</button>}
      </div>
      <div className="n-h2">Milestones</div>
      {BADGES.map((b) => { const ok = b.ok(s); return <div key={b.t} className={"n-badge" + (ok ? "" : " off")}><div className="n-be">{b.e}</div><div><b>{b.t}</b><div className="n-meta" style={{ margin: 0 }}>{ok ? "Unlocked" : b.d}</div></div></div>; })}
      {cuisinesSet.length > 0 && <><div className="n-h2">Cuisines you've cooked</div><div className="n-pantry">{cuisinesSet.map((c) => <span key={c} className="n-chip on" style={{ cursor: "default" }}>{c}</span>)}</div></>}
    </div>
  );
}
