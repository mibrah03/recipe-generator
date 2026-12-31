import { useState, useCallback } from "react";
import { load, save, dishPhoto } from "./lib.js";

// Everything the cookbook keeps lives on the phone (localStorage).
export function useStore() {
  const [saved, setSavedS] = useState(() => {
    const own = load("fcn_saved", null);
    if (own) return own;
    const old = load("favourites", []); // favourites saved on the website
    return Array.isArray(old) ? old : [];
  });
  const [made, setMadeS] = useState(() => load("fcn_made", []));
  const [recent, setRecentS] = useState(() => load("fcn_recent", []));
  const [collections, setCollS] = useState(() => load("fcn_coll", {}));
  const [plan, setPlanS] = useState(() => load("fcn_plan", {}));
  const [grocery, setGroceryS] = useState(() => load("fcn_grocery", []));
  const [likes, setLikesS] = useState(() => load("fcn_likes", {}));
  const [skips, setSkipsS] = useState(() => load("fcn_skips", []));

  const setSaved = (v) => { setSavedS(v); save("fcn_saved", v); };
  const setMade = (v) => { setMadeS(v); save("fcn_made", v); };
  const setRecent = (v) => { setRecentS(v); save("fcn_recent", v); };
  const setColl = (v) => { setCollS(v); save("fcn_coll", v); };
  const setPlan = (v) => { setPlanS(v); save("fcn_plan", v); };
  const setGrocery = (v) => { setGroceryS(v); save("fcn_grocery", v); };

  const bump = (cuisine, n = 1) => {
    if (!cuisine) return;
    const next = { ...likes, [cuisine]: (likes[cuisine] || 0) + n };
    setLikesS(next); save("fcn_likes", next);
  };

  const isSaved = (name) => saved.some((r) => r.name === name);
  const toggleSave = (r) => {
    if (isSaved(r.name)) { setSaved(saved.filter((x) => x.name !== r.name)); return false; }
    setSaved([{ ...r, savedAt: Date.now() }, ...saved].slice(0, 200));
    bump(r.cuisine, 2);
    return true;
  };
  const saveDish = async (d) => {
    if (isSaved(d.name)) { toggleSave(d); return false; }
    const image = d.image || (await dishPhoto(d.name));
    toggleSave({ ...d, image });
    return true;
  };
  const addRecent = (r) => {
    const next = [{ name: r.name, cuisine: r.cuisine, image: r.image || null, time: r.time, difficulty: r.difficulty, at: Date.now() }, ...recent.filter((x) => x.name !== r.name)].slice(0, 30);
    setRecent(next);
  };
  const markMade = (r) => {
    setMade([{ name: r.name, cuisine: r.cuisine, image: r.image || null, at: Date.now() }, ...made].slice(0, 300));
    bump(r.cuisine, 3);
  };
  const skip = (name, cuisine) => { const next = [name, ...skips].slice(0, 60); setSkipsS(next); save("fcn_skips", next); };

  const addToCollection = (col, name) => {
    const cur = collections[col] || [];
    if (cur.includes(name)) return;
    setColl({ ...collections, [col]: [...cur, name] });
  };
  const removeFromCollection = (col, name) => setColl({ ...collections, [col]: (collections[col] || []).filter((n) => n !== name) });
  const newCollection = (col) => { if (col && !collections[col]) setColl({ ...collections, [col]: [] }); };
  const deleteCollection = (col) => { const c = { ...collections }; delete c[col]; setColl(c); };

  const setPlanDay = (dayKey, r) => {
    const next = { ...plan };
    if (r) next[dayKey] = { name: r.name, cuisine: r.cuisine, image: r.image || null }; else delete next[dayKey];
    setPlan(next);
  };

  const addGrocery = (items) => {
    const have = new Set(grocery.map((g) => g.text.toLowerCase()));
    const add = items.map((t) => String(t).trim()).filter((t) => t && !have.has(t.toLowerCase())).map((t) => ({ text: t, done: false }));
    if (add.length) setGrocery([...grocery, ...add]);
    return add.length;
  };
  const toggleGrocery = (i) => setGrocery(grocery.map((g, idx) => (idx === i ? { ...g, done: !g.done } : g)));
  const removeGrocery = (i) => setGrocery(grocery.filter((_, idx) => idx !== i));
  const clearDone = () => setGrocery(grocery.filter((g) => !g.done));

  const topCuisines = Object.entries(likes).sort((a, b) => b[1] - a[1]).slice(0, 3).map((x) => x[0]);

  return { saved, made, recent, collections, plan, grocery, likes, skips, topCuisines, isSaved, toggleSave, saveDish, addRecent, markMade, skip, addToCollection, removeFromCollection, newCollection, deleteCollection, setPlanDay, addGrocery, toggleGrocery, removeGrocery, clearDone, bump };
}
