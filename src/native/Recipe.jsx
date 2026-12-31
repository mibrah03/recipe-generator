import { useState, useEffect, useRef } from "react";
import { getRecipe, scaleIngredient, splitIng, stepPhoto, askClaude, dishPhoto, load, save, DAYS } from "./lib.js";
import { I, Photo } from "./ui.jsx";

function beep() {
  try {
    const C = window.AudioContext || window.webkitAudioContext; const ctx = new C();
    [0, 0.25, 0.5].forEach((t) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(0.25, ctx.currentTime + t); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.18); });
  } catch {}
  try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch {}
}

function StepTimer({ seconds, resetKey }) {
  const [left, setLeft] = useState(seconds);
  const [run, setRun] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => { setLeft(seconds); setRun(false); setDone(false); }, [resetKey, seconds]);
  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => setLeft((s) => { if (s <= 1) { clearInterval(t); setRun(false); setDone(true); beep(); return 0; } return s - 1; }), 1000);
    return () => clearInterval(t);
  }, [run]);
  const mm = String(Math.floor(left / 60)).padStart(2, "0"), ss = String(left % 60).padStart(2, "0");
  return (
    <div className={"n-timer" + (done ? " done" : "")}>
      <div className="n-clk">{mm}:{ss}</div>
      <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
        <button className="n-btn sm" style={{ flex: 2 }} onClick={() => { if (done) { setLeft(seconds); setDone(false); } else setRun(!run); }}>
          {done ? "Restart timer" : run ? <><I.pause /> Pause</> : <><I.play /> Start timer</>}
        </button>
        {(run || left !== seconds) && !done && <button className="n-btn soft sm" style={{ flex: 1 }} onClick={() => { setRun(false); setLeft(seconds); }}>Reset</button>}
      </div>
    </div>
  );
}

export function CookMode({ recipe, image, onClose, onDone }) {
  const [i, setI] = useState(0);
  const [sPhoto, setSPhoto] = useState(null);
  const steps = recipe.steps || [];
  const total = steps.length;
  const finished = i >= total;
  const lock = useRef(null);
  useEffect(() => {
    (async () => { try { if (navigator.wakeLock) lock.current = await navigator.wakeLock.request("screen"); } catch {} })();
    return () => { try { lock.current && lock.current.release(); } catch {} };
  }, []);
  const secs = recipe.stepTimes?.[i] > 0 ? recipe.stepTimes[i] : 0;
  const text = steps[i] || "";
  const title = recipe.stepTitles?.[i] || (text.split(/[.,;]/)[0].split(" ").slice(0, 4).join(" "));
  useEffect(() => {
    setSPhoto(null);
    if (finished || !title) return;
    let live = true;
    stepPhoto(title, recipe.name).then((u) => { if (live) setSPhoto(u || image || null); });
    return () => { live = false; };
  }, [i]);
  return (
    <div className="n-cook">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <button className="n-ico" style={{ background: "none" }} onClick={onClose} aria-label="Exit cooking"><I.close /></button>
        <b style={{ fontSize: 19, letterSpacing: "-.3px", textAlign: "center", flex: 1, padding: "0 8px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{recipe.name}</b>
        <span style={{ width: 40 }} />
      </div>
      {!finished ? (
        <>
          <div style={{ color: "#6b625a", fontWeight: 600, fontSize: 17, marginTop: 10 }}>Step {i + 1} of {total}</div>
          <div className="n-prog"><i style={{ width: ((i + 1) / total) * 100 + "%" }} /></div>
          <div className="n-big" key={i}>{title}</div>
          <div className="n-desc">{text}</div>
          <div className="n-sphoto">{(sPhoto || image) && <img src={sPhoto || image} alt="" />}</div>
          {secs > 0 && <StepTimer seconds={secs} resetKey={i} />}
          <div style={{ display: "flex", gap: 12 }}>
            <button className="n-btn neu" style={{ flex: 1 }} onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0} aria-label="Previous step">Back</button>
            <button className="n-btn" style={{ flex: 1 }} onClick={() => setI(i + 1)}>{i === total - 1 ? "Finish" : "Next step"}</button>
          </div>
        </>
      ) : (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
          <div style={{ fontSize: 64 }}>🎉</div>
          <div className="n-big" style={{ marginTop: 10 }}>Dinner is served</div>
          <p className="n-sub" style={{ margin: "8px 0 26px" }}>Enjoy your {recipe.name}.</p>
          <button className="n-btn" onClick={onDone}><I.check /> I made this</button>
          <button className="n-btn soft sm" style={{ marginTop: 10 }} onClick={onClose}>Not this time</button>
        </div>
      )}
    </div>
  );
}

function SubModal({ ingredient, onClose }) {
  const [res, setRes] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    const cache = load("fcn_subs", {});
    if (cache[ingredient]) { setRes(cache[ingredient]); return; }
    askClaude(`Quick substitutes for "${ingredient}" in cooking. Respond ONLY with JSON: {"substitutes":[{"name":"name","ratio":"amount","note":"tip"}]}`, 300)
      .then((d) => { setRes(d.substitutes || []); const c = load("fcn_subs", {}); c[ingredient] = d.substitutes || []; save("fcn_subs", c); })
      .catch(() => setErr(true));
  }, [ingredient]);
  return (
    <div className="n-modal" onClick={onClose}><div onClick={(e) => e.stopPropagation()}>
      <h3 style={{ margin: "0 0 4px", fontSize: 20, letterSpacing: "-.4px" }}>Swap this ingredient</h3>
      <p className="n-sub" style={{ margin: "0 0 12px" }}>{ingredient}</p>
      {!res && !err && <div className="n-skel" style={{ height: 120 }} />}
      {err && <div className="n-err">Couldn't load swaps. Try again in a moment.</div>}
      {res && res.length === 0 && <div className="n-empty">No good swaps found.</div>}
      {res && res.map((s, k) => (
        <div key={k} className="n-glist" style={{ display: "block" }}>
          <b>{s.name}</b> <span className="n-pill" style={{ marginLeft: 6 }}>{s.ratio}</span>
          {s.note && <div className="n-meta" style={{ marginTop: 4 }}>{s.note}</div>}
        </div>
      ))}
      <button className="n-btn soft sm" style={{ marginTop: 6 }} onClick={onClose}>Done</button>
    </div></div>
  );
}

function PlanModal({ recipe, image, store, onClose, toast }) {
  const days = Array.from({ length: 7 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() + k); return d; });
  const key = (d) => d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  return (
    <div className="n-modal" onClick={onClose}><div onClick={(e) => e.stopPropagation()}>
      <h3 style={{ margin: "0 0 12px", fontSize: 20, letterSpacing: "-.4px" }}>Add to meal plan</h3>
      {days.map((d, k) => (
        <button key={k} className="n-row" style={{ padding: "12px 14px" }} onClick={() => { store.setPlanDay(key(d), { ...recipe, image }); toast("Added to " + (k === 0 ? "today" : DAYS[(d.getDay() + 6) % 7])); onClose(); }}>
          <div className="n-bd"><b style={{ fontSize: 16 }}>{k === 0 ? "Today" : k === 1 ? "Tomorrow" : DAYS[(d.getDay() + 6) % 7]}</b>
            <p>{d.toLocaleDateString(undefined, { month: "short", day: "numeric" })}{store.plan[key(d)] ? " · replaces " + store.plan[key(d)].name : ""}</p></div>
        </button>
      ))}
    </div></div>
  );
}

function CollectionModal({ recipe, store, onClose, toast }) {
  const [name, setName] = useState("");
  const names = Object.keys(store.collections);
  return (
    <div className="n-modal" onClick={onClose}><div onClick={(e) => e.stopPropagation()}>
      <h3 style={{ margin: "0 0 12px", fontSize: 20, letterSpacing: "-.4px" }}>Add to collection</h3>
      {names.map((c) => {
        const has = (store.collections[c] || []).includes(recipe.name);
        return <button key={c} className="n-row" style={{ padding: "13px 14px" }} onClick={() => { if (!store.isSaved(recipe.name)) store.toggleSave(recipe); has ? store.removeFromCollection(c, recipe.name) : store.addToCollection(c, recipe.name); toast(has ? "Removed from " + c : "Added to " + c); onClose(); }}>
          <div className="n-bd"><b style={{ fontSize: 16 }}>{c}</b><p>{(store.collections[c] || []).length} recipes</p></div>{has && <span style={{ color: "#FF6A00" }}><I.check /></span>}
        </button>;
      })}
      <div className="n-search" style={{ marginTop: 6 }}>
        <input placeholder="New collection name" value={name} maxLength={30} onChange={(e) => setName(e.target.value)} />
        <button className="n-go" onClick={() => { const n = name.trim(); if (!n) return; store.newCollection(n); if (!store.isSaved(recipe.name)) store.toggleSave(recipe); store.addToCollection(n, recipe.name); toast("Added to " + n); onClose(); }}>Create</button>
      </div>
    </div></div>
  );
}

export function RecipeSheet({ stub, store, onClose, toast }) {
  const [r, setR] = useState(null);
  const [err, setErr] = useState("");
  const [serv, setServ] = useState(4);
  const [tab, setTab] = useState("ing");
  const [checked, setChecked] = useState({});
  const [sub, setSub] = useState(null);
  const [cooking, setCooking] = useState(false);
  const [modal, setModal] = useState(null);
  const [image, setImage] = useState(stub.image || null);

  const fetchIt = () => {
    setErr(""); setR(null);
    getRecipe(stub.name, stub.cuisine, stub).then((x) => { setR(x); setServ(x.servings || 4); store.addRecent({ ...x, image }); }).catch((e) => setErr(e.userMessage || "Couldn't load this recipe. Check your connection and try again."));
  };
  useEffect(() => { fetchIt(); if (!image) dishPhoto(stub.name).then((u) => u && setImage(u)); }, [stub.name]);

  const ratio = r ? serv / (r.servings || 4) : 1;
  const full = r ? { ...r, image } : null;
  const saved = r ? store.isSaved(r.name) : false;

  const share = async () => {
    if (!r) return;
    const text = `🍽️ ${r.name}\n\n${r.description}\n\n⏱️ ${r.time} min · Serves ${serv}\n\nIngredients:\n${r.ingredients.map((x) => "• " + scaleIngredient(x, ratio)).join("\n")}\n\nFood Continent · foodcontinent.com`;
    try { if (navigator.share) await navigator.share({ title: r.name, text }); else { await navigator.clipboard.writeText(text); toast("Recipe copied"); } } catch {}
  };
  const addGroc = () => {
    const items = r.ingredients.filter((_, k) => !checked[k]).map((x) => scaleIngredient(x, ratio));
    const n = store.addGrocery(items);
    toast(n ? n + " items added to grocery list" : "Already on your list");
  };

  if (cooking && r) return <CookMode recipe={r} image={image} onClose={() => setCooking(false)} onDone={() => { store.markMade(full); setCooking(false); toast("Nice! Added to meals you've cooked"); }} />;

  return (
    <div className="n-sheet">
      <div className="n-rbar">
        <button className="n-ico" style={{ background: "none" }} onClick={onClose} aria-label="Back"><I.back /></button>
        <button className={"n-ico" + (saved ? " on" : "")} style={{ background: "none" }} aria-label="Save" onClick={() => { if (!full) return; const now = store.toggleSave(full); toast(now ? "Saved to your cookbook" : "Removed from cookbook"); }}><I.bookmark a={saved} /></button>
      </div>
      <div className="n-body">
        <div className="n-rhero"><Photo name={stub.name} src={image} emoji={stub.emoji || "🍽️"} /></div>
        {!r && !err && <div className="n-fade" style={{ paddingTop: 16 }}><h1>{stub.name}</h1><div className="n-meta" style={{ marginBottom: 14 }}>Writing your recipe…</div><div className="n-skel" style={{ height: 64, marginBottom: 12 }} /><div className="n-skel" style={{ height: 220 }} /></div>}
        {err && <div style={{ paddingTop: 16 }}><h1>{stub.name}</h1><div className="n-err">{err}</div><button className="n-btn" onClick={fetchIt}>Try again</button></div>}
        {r && (
          <div className="n-fade" style={{ paddingTop: 16 }}>
            <h1>{r.name}</h1>
            {r.cuisine && <div className="n-cui"><I.bowl /> {r.cuisine}</div>}
            <div className="n-m3">
              <span><I.clock /> {r.time} min</span><span><I.bars /> {r.difficulty}</span>
              <span className="n-sv">
                <button onClick={() => setServ(Math.max(1, serv - 1))} aria-label="Fewer servings">−</button><I.users /> {serv} servings<button onClick={() => setServ(Math.min(20, serv + 1))} aria-label="More servings">+</button>
              </span>
            </div>
            {r.calories > 0 && <div className="n-nut">
              <div><b>{r.calories}</b><span>Calories</span></div><div><b>{r.protein} g</b><span>Protein</span></div>
              <div><b>{r.carbs} g</b><span>Carbs</span></div><div><b>{r.fat} g</b><span>Fat</span></div>
            </div>}
            <div className="n-tab2"><button className={tab === "ing" ? "on" : ""} onClick={() => setTab("ing")}>Ingredients</button><button className={tab === "steps" ? "on" : ""} onClick={() => setTab("steps")}>Instructions</button></div>
            {tab === "ing" ? (
              <div>
                {r.ingredients.map((x, k) => {
                  const sp = splitIng(scaleIngredient(x, ratio));
                  return (
                    <div key={k} className={"n-ing" + (checked[k] ? " on" : "")}>
                      <button className="n-ck" style={{ padding: 0 }} aria-label="Check ingredient" onClick={() => setChecked({ ...checked, [k]: !checked[k] })}>{checked[k] && <I.check />}</button>
                      <span className="n-t" onClick={() => setChecked({ ...checked, [k]: !checked[k] })}>{sp.name}</span>
                      {sp.amt && <span className="n-am">{sp.amt}</span>}
                      <button className="n-sw" onClick={() => setSub(x)} aria-label={"Swap " + sp.name}>Swap</button>
                    </div>
                  );
                })}
                <button className="n-btn soft sm" style={{ marginTop: 14 }} onClick={addGroc}><I.cart /> Add to grocery list</button>
              </div>
            ) : (
              <div>{r.steps.map((x, k) => <div key={k} className="n-step"><i>{k + 1}</i><span>{x}</span></div>)}</div>
            )}
            {r.tip && <div style={{ background: "#FFF3E8", borderRadius: 16, padding: "13px 15px", marginTop: 16, fontSize: 14.5, lineHeight: 1.5 }}><b style={{ color: "#E85D00" }}>Chef's tip · </b>{r.tip}</div>}
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <button className="n-btn ghost sm" onClick={() => setModal("plan")}>Meal plan</button>
              <button className="n-btn ghost sm" onClick={() => setModal("coll")}>Collection</button>
              <button className="n-btn ghost sm" onClick={share} aria-label="Share"><I.share /></button>
            </div>
            {r.calories > 0 && <div className="n-meta" style={{ marginTop: 14, fontWeight: 500 }}>Nutrition is estimated per serving.</div>}
          </div>
        )}
      </div>
      {r && <div className="n-dock"><button className="n-btn" onClick={() => setCooking(true)}><I.play /> Start cooking</button></div>}
      {sub && <SubModal ingredient={sub} onClose={() => setSub(null)} />}
      {modal === "plan" && full && <PlanModal recipe={full} image={image} store={store} toast={toast} onClose={() => setModal(null)} />}
      {modal === "coll" && full && <CollectionModal recipe={full} store={store} toast={toast} onClose={() => setModal(null)} />}
    </div>
  );
}
