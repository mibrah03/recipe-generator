import { useState, useEffect, useRef, useCallback } from "react";
import { CSS } from "./native/styles.js";
import { useStore } from "./native/store.js";
import { I, Photo, SkelCards, SkelRow, Meta } from "./native/ui.jsx";
import { RecipeSheet } from "./native/Recipe.jsx";
import { SearchScreen, CookScreen, SavedScreen, DishRow, FilterSheet, NO_FILTER } from "./native/Screens.jsx";
import { dishList, load, save, mealWord, todayKey, WORLD } from "./native/lib.js";

const Brand = () => <div className="n-brand"><img src="/img/logo.webp" alt="" /><b>FOOD<br />CONTINENT</b></div>;
const Bm = ({ on, onClick, light }) => <span role="button" tabIndex={0} aria-label={on ? "Remove from cookbook" : "Save"} className={"n-bm" + (light ? " light" : "") + (on ? " on" : "")} onClick={(e) => { e.stopPropagation(); onClick(); }}><I.bookmark a={on} /></span>;

// ── For you (swipe deck) ────────────────────────────────────────────────────
function ForYou({ store, openRecipe, toast, onHome }) {
  const [f, setF] = useState({ ...NO_FILTER });
  const [showF, setShowF] = useState(false);
  const [deck, setDeck] = useState(null);
  const [i, setI] = useState(0);
  const [err, setErr] = useState("");
  const [dx, setDx] = useState(0);
  const [fly, setFly] = useState(0);
  const start = useRef(null);
  const seen = useRef([]);

  const fetchDeck = async (filters = f, append = false) => {
    setErr(""); if (!append) { setDeck(null); setI(0); }
    try {
      const list = await dishList({ n: 8, diet: filters.diet, maxTime: filters.time, difficulty: filters.difficulty, likes: store.topCuisines, avoid: [...store.skips, ...store.saved.map((s) => s.name), ...seen.current] });
      list.forEach((d) => seen.current.push(d.name));
      setDeck((d) => (append && d ? [...d, ...list] : list));
    } catch (e) { setErr(e.userMessage || "Something went wrong. Try again."); }
  };
  useEffect(() => { fetchDeck(); }, []);

  const top = deck && deck[i], next = deck && deck[i + 1];
  useEffect(() => { if (deck && deck.length - i <= 2 && !err) fetchDeck(f, true); }, [i]);
  const advance = () => { setDx(0); setFly(0); setI((n) => n + 1); };
  const skip = () => { if (!top || fly) return; setFly(-1); setTimeout(() => { store.skip(top.name, top.cuisine); advance(); }, 220); };
  const doSave = async () => { if (!top) return; const now = await store.saveDish(top); toast(now ? "Saved to your cookbook" : "Removed from cookbook"); };
  const swipeSave = () => { if (!top || fly) return; setFly(1); setTimeout(async () => { if (!store.isSaved(top.name)) { await store.saveDish(top); toast("Saved to your cookbook"); } advance(); }, 220); };
  const down = (e) => { start.current = e.clientX; try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} };
  const move = (e) => { if (start.current != null) setDx(e.clientX - start.current); };
  const up = () => { if (start.current == null) return; start.current = null; if (dx > 100) swipeSave(); else if (dx < -100) skip(); else setDx(0); };
  const x = fly ? fly * 520 : dx;
  const dots = 4, active = Math.min(i, dots - 1);

  const CardFace = ({ d }) => (
    <>
      <Photo name={d.name} emoji={d.emoji} />
      <div className="n-fg" />
      <div className="n-fc">
        {d.cuisine && <span className="n-ctag">{d.cuisine}</span>}
        <b>{d.name}</b>
        <span><I.clock /> {d.time} min · {d.difficulty}</span>
      </div>
    </>
  );

  return (
    <div className="n-fy">
      <div className="n-top">
        <button className="n-ai" onClick={onHome} aria-label="Back to Today"><img src="/icon-192.png" alt="" /></button>
        <b className="n-tt">For you</b>
        <button className="n-circ" onClick={() => setShowF(true)} aria-label="Filters"><I.filter /></button>
      </div>
      {err && <div className="n-err" style={{ margin: "10px 18px" }}>{err}<button className="n-btn soft sm" style={{ marginTop: 10 }} onClick={() => fetchDeck()}>Try again</button></div>}
      {!deck && !err && <div className="n-skel" style={{ flex: 1, margin: "6px 22px 0", borderRadius: 30 }} />}
      {top && (
        <>
          <div className="n-stage">
            {next && <div className="n-fcard peek" key={"p" + next.name}><CardFace d={next} /></div>}
            <div className="n-fcard" key={top.name}
              style={{ transform: `translateX(${x}px) rotate(${x / 40}deg)`, transition: start.current == null ? "transform .22s ease" : "none" }}
              onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
              <CardFace d={top} />
              <span role="button" tabIndex={0} aria-label="Save" className={"n-cbm" + (store.isSaved(top.name) ? " on" : "")} onPointerDown={(e) => e.stopPropagation()} onClick={doSave}><I.bookmark a={store.isSaved(top.name)} /></span>
            </div>
          </div>
          <div className="n-dots">{Array.from({ length: dots }).map((_, k) => <i key={k} className={k === active ? "on" : ""} />)}</div>
          <div className="n-fact">
            <button className="n-circ lg" onClick={skip} aria-label="Skip"><I.skip /></button>
            <button className="n-btn pill" onClick={() => openRecipe(top)}>View recipe <I.arrow /></button>
            <button className={"n-circ lg out" + (store.isSaved(top.name) ? " on" : "")} onClick={doSave} aria-label="Save recipe"><I.bookmark a={store.isSaved(top.name)} /></button>
          </div>
        </>
      )}
      {showF && <FilterSheet f={f} setF={setF} onClose={() => { setShowF(false); fetchDeck(f); }} />}
    </div>
  );
}

// ── Today (Discover home) ───────────────────────────────────────────────────
const Leaves = () => (
  <svg className="n-leaves" viewBox="0 0 120 120" aria-hidden="true">
    <path d="M118 30C95 20 70 32 62 55c24 5 50-5 56-25z" fill="#8DAA5B" opacity=".85" /><path d="M110 70C88 58 62 70 56 92c26 4 50-8 54-22z" fill="#A3BC74" opacity=".75" />
    <path d="M70 20C55 8 34 14 28 34c20 6 38-2 42-14z" fill="#9DB76B" opacity=".7" /><path d="M118 34L40 100" stroke="#7a9446" strokeWidth="2" opacity=".5" />
  </svg>
);
const Produce = () => (
  <svg className="n-prod" viewBox="0 0 140 120" aria-hidden="true">
    <g><circle cx="100" cy="78" r="30" fill="#D4281C" /><circle cx="96" cy="70" r="9" fill="#fff" opacity=".18" /><path d="M100 50l-8 6 8-2 8 2z" fill="#3E7D2E" /><circle cx="100" cy="50" r="3" fill="#3E7D2E" /></g>
    <g><circle cx="132" cy="60" r="22" fill="#C8231A" /><path d="M132 40l-7 5 7-1 7 1z" fill="#3E7D2E" /></g>
    <g><circle cx="118" cy="104" r="20" fill="#E02F22" /><path d="M118 86l-6 4 6-1 6 1z" fill="#3E7D2E" /></g>
    <g><path d="M36 100c-12-6-10-26 6-32 10 6 22 14 18 28-6 8-16 8-24 4z" fill="#F4EBDD" /><path d="M42 68c6 8 10 16 10 28" stroke="#D8C9B2" strokeWidth="2" fill="none" /><path d="M42 68c-1-6 1-10 4-12" stroke="#CDBA9C" strokeWidth="3" fill="none" strokeLinecap="round" /></g>
    <g><path d="M62 106c-8-3-8-16 3-19 8 4 14 10 10 18-4 4-9 3-13 1z" fill="#F7EFE2" /></g>
  </svg>
);

function Today({ store, openRecipe, goSearch, goPlan, goCook, toast, goJourney, setForYou }) {
  const [dishes, setDishes] = useState(null);
  const [err, setErr] = useState("");
  const fetchIt = useCallback(async () => {
    const key = "fcn_disc_" + todayKey() + "_all_" + store.topCuisines.join("");
    const cached = load("fcn_disc", {});
    if (cached[key]) { setDishes(cached[key]); return; }
    setErr(""); setDishes(null);
    try {
      const list = await dishList({ n: 14, meal: mealWord(), likes: store.topCuisines, avoid: store.skips });
      setDishes(list);
      const keep = {}; keep[key] = list; Object.keys(cached).filter((k) => k.startsWith("fcn_disc_" + todayKey())).slice(-4).forEach((k) => { keep[k] = cached[k]; });
      save("fcn_disc", keep);
    } catch (e) { setErr(e.userMessage || "Couldn't load ideas. Check your connection and try again."); }
  }, []);
  useEffect(() => { fetchIt(); }, []);

  const day = dishes && dishes[0], tonight = dishes && dishes[1];
  const popular = dishes ? dishes.slice(2, 8) : [];
  const quick = dishes ? dishes.filter((d) => d.time <= 30 && d !== tonight).slice(0, 6) : [];
  const forYou = dishes ? dishes.filter((d) => d.forYou && d !== day && d !== tonight) : [];
  const h = new Date().getHours();
  const hello = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  const doSave = async (d) => { const now = await store.saveDish(d); toast(now ? "Saved to your cookbook" : "Removed from cookbook"); };
  const dateStr = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });

  const Card = ({ d }) => (
    <div role="button" tabIndex={0} className="n-card" onClick={() => openRecipe(d)}>
      <div className="n-im"><Photo name={d.name} emoji={d.emoji} /></div>
      <div className="n-tx"><b>{d.name}</b>
        <div className="n-cr"><span className="n-meta"><I.clock /> {d.time} min</span><Bm on={store.isSaved(d.name)} onClick={() => doSave(d)} /></div>
      </div>
    </div>
  );

  return (
    <>
      <div className="n-top">
        <span className="n-ai"><img src="/icon-192.png" alt="" /></span>
        <b className="n-tt">Today</b>
        <button className="n-circ" onClick={goJourney} aria-label="My cooking journey"><I.user /></button>
      </div>
      <div className="n-scroll" style={{ position: "relative" }}>
        <Leaves />
        <h1 className="n-greet">{hello}</h1>
        <div className="n-greet2">What's for {mealWord()}?</div>
        <div className="n-tiles">
          <button className="n-tile big" onClick={() => goCook()}>
            <I.chef /><b>Cook with<br />what I have</b><Produce />
          </button>
          <button className="n-tile" onClick={() => setForYou(true)}><I.dice /><b>Surprise me</b></button>
          <button className="n-tile" onClick={() => goSearch("restaurants", "near")}><I.pin /><b>Find food<br />nearby</b></button>
        </div>
        {err && <div className="n-err">{err}<button className="n-btn soft sm" style={{ marginTop: 10 }} onClick={() => fetchIt()}>Try again</button></div>}
        {!dishes && !err && <div className="n-skel" style={{ height: 140, marginTop: 14, borderRadius: 22 }} />}
        {tonight && (
          <div role="button" tabIndex={0} className="n-pick n-fade" onClick={() => openRecipe(tonight)}>
            <div className="n-pp"><Photo name={tonight.name} emoji={tonight.emoji} /></div>
            <div className="n-pb"><b>{tonight.name}</b><span>{tonight.time} min · {tonight.difficulty}</span></div>
            <Bm on={store.isSaved(tonight.name)} onClick={() => doSave(tonight)} />
          </div>
        )}
        <button className="n-plan" onClick={goPlan}>
          <I.cal /><div><b>My meal plan</b><span>Today, {dateStr}</span></div><I.arrow />
        </button>

        {popular.length > 0 && <><div className="n-h2">Popular this week</div><div className="n-grid2">{popular.slice(0, 4).map((d) => <Card key={d.name} d={d} />)}</div></>}
        {day && <>
          <div className="n-h2">Recipe of the day</div>
          <div role="button" tabIndex={0} className="n-hero n-fade" style={{ height: 190 }} onClick={() => openRecipe(day)}>
            <Photo name={day.name} emoji={day.emoji} />
            <div className="n-cap"><b>{day.name}</b><span><I.clock /> {day.time} min · {day.difficulty}</span></div>
            <Bm light on={store.isSaved(day.name)} onClick={() => doSave(day)} />
          </div>
        </>}
        {forYou.length > 0 && <><div className="n-h2">Recommended for you</div><div className="n-hscroll">{forYou.map((d) => <Card key={d.name} d={d} />)}</div></>}
        {quick.length > 0 && <><div className="n-h2">Quick and easy</div><div className="n-hscroll">{quick.map((d) => <Card key={d.name} d={d} />)}</div></>}
        <div className="n-h2">Recipes from around the world</div>
        <div className="n-grid">
          {WORLD.map((w) => (
            <button key={w.c} className="n-row" style={{ margin: 0, padding: "14px 12px" }} onClick={() => goSearch(w.c)}>
              <span style={{ fontSize: 28 }}>{w.flag}</span><b style={{ fontSize: 15 }}>{w.c}</b>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function Discover(props) {
  const [forYou, setForYou] = useState(false);
  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
      {forYou
        ? <ForYou store={props.store} openRecipe={props.openRecipe} toast={props.toast} onHome={() => setForYou(false)} />
        : <Today {...props} setForYou={setForYou} />}
    </div>
  );
}

// ── Shell ───────────────────────────────────────────────────────────────────
export default function NativeApp() {
  const store = useStore();
  const [tab, setTab] = useState("discover");
  const [recipe, setRecipe] = useState(null);
  const [initialQ, setInitialQ] = useState(null);
  const [savedSeg, setSavedSeg] = useState("book");
  const [toastMsg, setToastMsg] = useState("");
  const tRef = useRef(null);
  const toast = useCallback((m) => { setToastMsg(m); clearTimeout(tRef.current); tRef.current = setTimeout(() => setToastMsg(""), 2200); }, []);
  const goSearch = (q, mode = "cook") => { setTab("search"); setInitialQ(q ? { q, mode } : null); };

  useEffect(() => { document.documentElement.classList.add("fc-native"); document.title = "Food Continent"; }, []);

  const TABS = [["discover", "Discover", I.home], ["search", "Search", I.search], ["cook", "Cook", I.chef], ["saved", "Saved", I.bookmark]];
  return (
    <div className="n-app">
      <style>{CSS}</style>
      {tab !== "discover" && <div className="n-top"><Brand /><button className="n-avatar" aria-label="My cooking journey" onClick={() => { setSavedSeg("me"); setTab("saved"); }}><I.user /></button></div>}
      {/* Screens stay mounted so searches and pantry picks survive tab switches */}
      <div style={{ display: tab === "discover" ? "flex" : "none", flex: 1, minHeight: 0, flexDirection: "column" }}><Discover store={store} openRecipe={setRecipe} goSearch={goSearch} toast={toast} goJourney={() => { setSavedSeg("me"); setTab("saved"); }} goPlan={() => { setSavedSeg("plan"); setTab("saved"); }} goCook={() => setTab("cook")} /></div>
      <div style={{ display: tab === "search" ? "flex" : "none", flex: 1, minHeight: 0, flexDirection: "column" }}><SearchScreen store={store} openRecipe={setRecipe} initial={initialQ} clearInitial={() => setInitialQ(null)} toast={toast} /></div>
      <div style={{ display: tab === "cook" ? "flex" : "none", flex: 1, minHeight: 0, flexDirection: "column" }}><CookScreen store={store} openRecipe={setRecipe} toast={toast} /></div>
      <div style={{ display: tab === "saved" ? "flex" : "none", flex: 1, minHeight: 0, flexDirection: "column" }}><SavedScreen store={store} openRecipe={setRecipe} goSearch={goSearch} toast={toast} seg={savedSeg} setSeg={setSavedSeg} /></div>
      <nav className="n-tabs" aria-label="Main">
        {TABS.map(([k, l, Ic]) => <button key={k} className={tab === k ? "on" : ""} onClick={() => { setTab(k); if (k === "saved") setSavedSeg("book"); }} aria-label={l}><Ic a={tab === k} />{l}</button>)}
      </nav>
      {recipe && <RecipeSheet key={recipe.name} stub={recipe} store={store} toast={toast} onClose={() => setRecipe(null)} />}
      {toastMsg && <div className="n-toast" role="status">{toastMsg}</div>}
    </div>
  );
}
