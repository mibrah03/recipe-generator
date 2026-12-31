import { useState, useEffect, useRef, useCallback } from "react";
import { CSS } from "./native/styles.js";
import { useStore } from "./native/store.js";
import { I, Photo, SkelCards, SkelRow, Meta } from "./native/ui.jsx";
import { RecipeSheet } from "./native/Recipe.jsx";
import { SearchScreen, CookScreen, SavedScreen, DishRow, FilterSheet, NO_FILTER } from "./native/Screens.jsx";
import { dishList, load, save, greeting, mealWord, todayKey, CUISINE_CHIPS, WORLD, dishPhoto } from "./native/lib.js";

const Brand = () => <div className="n-brand"><img src="/img/logo.webp" alt="" /><b>FOOD<br />CONTINENT</b></div>;

// ── Swipe to discover ───────────────────────────────────────────────────────
function SwipeDeck({ store, onClose, openRecipe, toast }) {
  const [f, setF] = useState({ ...NO_FILTER, cuisine: "" });
  const [showF, setShowF] = useState(false);
  const [deck, setDeck] = useState(null);
  const [err, setErr] = useState("");
  const [dx, setDx] = useState(0);
  const [fly, setFly] = useState(0);
  const start = useRef(null);
  const seen = useRef([]);

  const fetchDeck = async (filters = f) => {
    setErr(""); setDeck(null);
    try {
      const list = await dishList({ n: 8, cuisine: filters.cuisine, diet: filters.diet, maxTime: filters.time, difficulty: filters.difficulty, likes: store.topCuisines, avoid: [...store.skips, ...store.saved.map((s) => s.name), ...seen.current] });
      list.forEach((d) => seen.current.push(d.name));
      setDeck(list);
    } catch (e) { setErr(e.userMessage || "Something went wrong. Try again."); }
  };
  useEffect(() => { fetchDeck(); }, []);

  const top = deck && deck[0];
  const act = async (dir) => {
    if (!top || fly) return;
    setFly(dir);
    setTimeout(async () => {
      if (dir > 0) { const img = await dishPhoto(top.name); store.toggleSave({ ...top, image: img }); toast("Saved " + top.name); }
      else store.skip(top.name, top.cuisine);
      setDeck((d) => d.slice(1)); setDx(0); setFly(0);
    }, 220);
  };
  const down = (e) => { start.current = e.clientX; try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} };
  const move = (e) => { if (start.current != null) setDx(e.clientX - start.current); };
  const up = () => {
    if (start.current == null) return; start.current = null;
    if (dx > 100) act(1); else if (dx < -100) act(-1); else setDx(0);
  };
  const x = fly ? fly * 520 : dx;

  return (
    <div className="n-sheet" style={{ zIndex: 40 }}>
      <div className="n-top">
        <button className="n-ico" onClick={onClose} aria-label="Close"><I.back /></button>
        <b style={{ fontSize: 17 }}>Swipe to discover</b>
        <button className="n-ico" onClick={() => setShowF(true)} aria-label="Filters"><I.filter /></button>
      </div>
      <div className="n-scroll" style={{ paddingTop: 6 }}>
        <div className="n-chips" style={{ paddingTop: 0 }}>
          {["", ...CUISINE_CHIPS].map((c) => <button key={c || "any"} className={"n-chip sm" + (f.cuisine === c ? " on" : "")} onClick={() => { const nf = { ...f, cuisine: c }; setF(nf); fetchDeck(nf); }}>{c || "Any cuisine"}</button>)}
        </div>
        {err && <div className="n-err">{err}<button className="n-btn soft sm" style={{ marginTop: 10 }} onClick={() => fetchDeck()}>Try again</button></div>}
        {!deck && !err && <div className="n-skel" style={{ height: 430, margin: "14px 0", borderRadius: 26 }} />}
        {deck && deck.length === 0 && (
          <div className="n-empty"><b>That's the deck</b>Want more dishes?<button className="n-btn sm" style={{ marginTop: 14 }} onClick={() => fetchDeck()}>Deal more</button></div>
        )}
        {top && (
          <>
            <div className="n-deck">
              {deck[1] && <div className="n-swipe" style={{ transform: "scale(.95) translateY(12px)", opacity: .7 }} />}
              <div className="n-swipe" key={top.name}
                style={{ transform: `translateX(${x}px) rotate(${x / 22}deg)`, transition: start.current == null ? "transform .22s ease" : "none" }}
                onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
                <div className="n-stamp" style={{ right: 20, color: "#16a34a", borderColor: "#16a34a", opacity: Math.min(1, Math.max(0, x / 90)) }}>SAVE</div>
                <div className="n-stamp" style={{ left: 20, color: "#dc2626", borderColor: "#dc2626", transform: "rotate(12deg)", opacity: Math.min(1, Math.max(0, -x / 90)) }}>SKIP</div>
                <div className="n-im"><Photo name={top.name} emoji={top.emoji} /></div>
                <div className="n-tx">
                  <b style={{ fontSize: 22, letterSpacing: "-.4px", display: "block" }}>{top.name}</b>
                  <Meta d={{ time: top.time, difficulty: top.difficulty }} />
                  <p style={{ margin: "6px 0 0", color: "#5f564f", fontSize: 14.5, lineHeight: 1.4 }}>{top.description}</p>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="n-btn ghost sm" style={{ flex: 1 }} onClick={() => act(-1)}>Skip</button>
              <button className="n-btn soft sm" style={{ flex: 1 }} onClick={() => openRecipe(top)}>View recipe</button>
              <button className="n-btn sm" style={{ flex: 1 }} onClick={() => act(1)}><I.bookmark /> Save</button>
            </div>
            <div className="n-meta" style={{ textAlign: "center", marginTop: 12, fontWeight: 500 }}>Drag the card right to save, left to skip</div>
          </>
        )}
      </div>
      {showF && <FilterSheet f={f} setF={setF} onClose={() => { setShowF(false); fetchDeck(f); }} />}
    </div>
  );
}

// ── Discover ────────────────────────────────────────────────────────────────
function Discover({ store, openRecipe, goSearch, toast }) {
  const [cuisine, setCuisine] = useState("");
  const [dishes, setDishes] = useState(null);
  const [err, setErr] = useState("");
  const [swipe, setSwipe] = useState(false);
  const [q, setQ] = useState("");

  const fetchIt = useCallback(async (c) => {
    const key = "fcn_disc_" + todayKey() + "_" + (c || "all") + "_" + store.topCuisines.join("");
    const cached = load("fcn_disc", {});
    if (cached[key]) { setDishes(cached[key]); return; }
    setErr(""); setDishes(null);
    try {
      const list = await dishList({ n: 14, cuisine: c, meal: mealWord(), likes: c ? [] : store.topCuisines, avoid: store.skips });
      setDishes(list);
      const keep = {}; keep[key] = list; Object.keys(cached).filter((k) => k.startsWith("fcn_disc_" + todayKey())).slice(-4).forEach((k) => { keep[k] = cached[k]; });
      save("fcn_disc", keep);
    } catch (e) { setErr(e.userMessage || "Couldn't load ideas. Check your connection and try again."); }
  }, []);
  useEffect(() => { fetchIt(cuisine); }, [cuisine]);

  const day = dishes && dishes[0], tonight = dishes && dishes[1];
  const popular = dishes ? dishes.slice(2, 8) : [];
  const quick = dishes ? [...dishes.slice(8)].filter((d) => d.time <= 30).concat(dishes.slice(2).filter((d) => d.time <= 20)).filter((d, i, a) => a.findIndex((x) => x.name === d.name) === i).slice(0, 6) : [];
  const forYou = dishes ? dishes.filter((d) => d.forYou && d !== day && d !== tonight) : [];
  const surprise = () => { if (dishes && dishes.length) openRecipe(dishes[Math.floor(Math.random() * dishes.length)]); else goSearch(""); };

  const Card = ({ d }) => (
    <button className="n-card" onClick={() => openRecipe(d)}>
      <div className="n-im"><Photo name={d.name} emoji={d.emoji} /></div>
      <div className="n-tx"><b>{d.name}</b><Meta d={d} /></div>
    </button>
  );

  return (
    <div className="n-scroll">
      <div style={{ color: "#7a7068", fontSize: 15, fontWeight: 600, marginTop: 6 }}>{greeting()}</div>
      <h1 className="n-h1" style={{ marginTop: 2 }}>What sounds good {mealWord() === "dinner" ? "tonight" : "today"}?</h1>
      <form className="n-search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) { goSearch(q.trim()); setQ(""); } }}>
        <I.search /><input type="search" enterKeyHint="search" placeholder="Search any food or dish" value={q} maxLength={60} onChange={(e) => setQ(e.target.value)} />
      </form>
      <div className="n-chips">
        <button className={"n-chip" + (!cuisine ? " on" : "")} onClick={() => setCuisine("")}>For you</button>
        {CUISINE_CHIPS.map((c) => <button key={c} className={"n-chip" + (cuisine === c ? " on" : "")} onClick={() => setCuisine(c)}>{c}</button>)}
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
        <button className="n-btn soft sm" onClick={() => setSwipe(true)}>Swipe to discover</button>
        <button className="n-btn ghost sm" onClick={surprise}><I.dice /> Surprise me</button>
      </div>

      {err && <div className="n-err">{err}<button className="n-btn soft sm" style={{ marginTop: 10 }} onClick={() => fetchIt(cuisine)}>Try again</button></div>}
      {!dishes && !err && <><div className="n-skel" style={{ height: 210, margin: "18px 0 14px", borderRadius: 22 }} /><SkelCards /></>}

      {day && (
        <div style={{ marginTop: 18 }}>
          <button className="n-hero n-fade" onClick={() => openRecipe(day)}>
            <Photo name={day.name} emoji={day.emoji} />
            <span className="n-tag">Recipe of the day</span>
            <div className="n-cap"><b>{day.name}</b><span>{day.time} min · {day.difficulty}</span></div>
          </button>
        </div>
      )}
      {tonight && <>
        <div className="n-h2">{mealWord() === "dinner" ? "Tonight's pick" : mealWord() === "lunch" ? "Lunch pick" : "Breakfast pick"}</div>
        <DishRow d={tonight} onOpen={openRecipe} />
      </>}
      {forYou.length > 0 && <><div className="n-h2">Recommended for you</div><div className="n-hscroll">{forYou.map((d) => <Card key={d.name} d={d} />)}</div></>}
      {popular.length > 0 && <><div className="n-h2">Popular this week</div><div className="n-hscroll">{popular.map((d) => <Card key={d.name} d={d} />)}</div></>}
      {quick.length > 0 && <><div className="n-h2">Quick and easy</div><div className="n-hscroll">{quick.map((d) => <Card key={d.name} d={d} />)}</div></>}

      <div className="n-h2">Recipes from around the world</div>
      <div className="n-grid">
        {WORLD.map((w) => (
          <button key={w.c} className="n-row" style={{ margin: 0, padding: "14px 12px" }} onClick={() => goSearch(w.c)}>
            <span style={{ fontSize: 28 }}>{w.flag}</span><b style={{ fontSize: 15 }}>{w.c}</b>
          </button>
        ))}
      </div>
      {swipe && <SwipeDeck store={store} openRecipe={openRecipe} toast={toast} onClose={() => setSwipe(false)} />}
    </div>
  );
}

// ── Shell ───────────────────────────────────────────────────────────────────
export default function NativeApp() {
  const store = useStore();
  const [tab, setTab] = useState("discover");
  const [recipe, setRecipe] = useState(null);
  const [initialQ, setInitialQ] = useState(null);
  const [toastMsg, setToastMsg] = useState("");
  const tRef = useRef(null);
  const toast = useCallback((m) => { setToastMsg(m); clearTimeout(tRef.current); tRef.current = setTimeout(() => setToastMsg(""), 2200); }, []);
  const goSearch = (q) => { setTab("search"); setInitialQ(q || null); };

  useEffect(() => { document.documentElement.classList.add("fc-native"); document.title = "Food Continent"; }, []);

  const TABS = [["discover", "Discover", I.home], ["search", "Search", I.search], ["cook", "Cook", I.chef], ["saved", "Saved", I.bookmark]];
  return (
    <div className="n-app">
      <style>{CSS}</style>
      <div className="n-top"><Brand /></div>
      {/* Screens stay mounted so searches and pantry picks survive tab switches */}
      <div style={{ display: tab === "discover" ? "flex" : "none", flex: 1, minHeight: 0, flexDirection: "column" }}><Discover store={store} openRecipe={setRecipe} goSearch={goSearch} toast={toast} /></div>
      <div style={{ display: tab === "search" ? "flex" : "none", flex: 1, minHeight: 0, flexDirection: "column" }}><SearchScreen store={store} openRecipe={setRecipe} initial={initialQ} clearInitial={() => setInitialQ(null)} toast={toast} /></div>
      <div style={{ display: tab === "cook" ? "flex" : "none", flex: 1, minHeight: 0, flexDirection: "column" }}><CookScreen store={store} openRecipe={setRecipe} toast={toast} /></div>
      <div style={{ display: tab === "saved" ? "flex" : "none", flex: 1, minHeight: 0, flexDirection: "column" }}><SavedScreen store={store} openRecipe={setRecipe} goSearch={goSearch} toast={toast} /></div>
      <nav className="n-tabs" aria-label="Main">
        {TABS.map(([k, l, Ic]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)} aria-label={l}><Ic a={tab === k} />{l}</button>)}
      </nav>
      {recipe && <RecipeSheet key={recipe.name} stub={recipe} store={store} toast={toast} onClose={() => setRecipe(null)} />}
      {toastMsg && <div className="n-toast" role="status">{toastMsg}</div>}
    </div>
  );
}
