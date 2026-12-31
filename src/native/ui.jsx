import { useState, useEffect } from "react";
import { dishPhoto } from "./lib.js";

const P = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
export const I = {
  home: ({ a }) => <svg viewBox="0 0 24 24" {...P} fill={a ? "currentColor" : "none"}><path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></svg>,
  search: () => <svg viewBox="0 0 24 24" {...P}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>,
  chef: ({ a }) => <svg viewBox="0 0 24 24" {...P} fill={a ? "currentColor" : "none"}><path d="M7 14a4 4 0 1 1 1.5-7.7A4 4 0 0 1 15.5 6.3 4 4 0 1 1 17 14v5H7z" /><path d="M7 17h10" stroke={a ? "#FEFAF8" : "currentColor"} /></svg>,
  bookmark: ({ a }) => <svg viewBox="0 0 24 24" {...P} fill={a ? "currentColor" : "none"}><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" /></svg>,
  clock: () => <svg viewBox="0 0 24 24" width="17" height="17" {...P}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
  users: () => <svg viewBox="0 0 24 24" width="17" height="17" {...P}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14.2c2 .7 3.5 2.4 3.5 5.8" /></svg>,
  bars: () => <svg viewBox="0 0 24 24" width="17" height="17" {...P}><path d="M5 20v-5M12 20V9M19 20V4" /></svg>,
  back: () => <svg viewBox="0 0 24 24" width="22" height="22" {...P}><path d="M15 5l-7 7 7 7" /></svg>,
  close: () => <svg viewBox="0 0 24 24" width="22" height="22" {...P}><path d="M6 6l12 12M18 6L6 18" /></svg>,
  share: () => <svg viewBox="0 0 24 24" width="21" height="21" {...P}><path d="M12 3v12M7.5 7.5L12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></svg>,
  check: () => <svg viewBox="0 0 24 24" width="15" height="15" {...P} strokeWidth={3.2}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>,
  play: () => <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z" /></svg>,
  pause: () => <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="6" y="4" width="4.5" height="16" rx="1.2" /><rect x="13.5" y="4" width="4.5" height="16" rx="1.2" /></svg>,
  plus: () => <svg viewBox="0 0 24 24" width="20" height="20" {...P}><path d="M12 5v14M5 12h14" /></svg>,
  cart: () => <svg viewBox="0 0 24 24" width="20" height="20" {...P}><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h3l2.6 12.4a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6" /></svg>,
  filter: () => <svg viewBox="0 0 24 24" width="20" height="20" {...P}><path d="M4 6h16M7 12h10M10 18h4" /></svg>,
  dice: () => <svg viewBox="0 0 24 24" width="20" height="20" {...P}><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><circle cx="8.5" cy="8.5" r=".8" fill="currentColor" /><circle cx="15.5" cy="15.5" r=".8" fill="currentColor" /><circle cx="12" cy="12" r=".8" fill="currentColor" /></svg>,
  pin: () => <svg viewBox="0 0 24 24" width="18" height="18" {...P}><path d="M12 21s7-5.6 7-11a7 7 0 0 0-14 0c0 5.4 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>,
  skip: () => <svg viewBox="0 0 24 24" width="22" height="22" {...P}><path d="M6 5l10 7-10 7z" /><path d="M19 5v14" /></svg>,
  arrow: () => <svg viewBox="0 0 24 24" width="22" height="22" {...P}><path d="M5 12h14M13 6l6 6-6 6" /></svg>,
  cal: () => <svg viewBox="0 0 24 24" width="28" height="28" {...P}><rect x="3.5" y="5" width="17" height="15.5" rx="3" /><path d="M3.5 10h17M8 3v4M16 3v4" /></svg>,
  bowl: () => <svg viewBox="0 0 24 24" width="18" height="18" {...P}><path d="M3 11h18a9 9 0 0 1-18 0zM8 7c0-1 1-1.5 1-2.5M12 7c0-1 1-1.5 1-2.5M16 7c0-1 1-1.5 1-2.5" /></svg>,
  user: () => <svg viewBox="0 0 24 24" width="22" height="22" {...P}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg>,
  trash: () => <svg viewBox="0 0 24 24" width="18" height="18" {...P}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>,
};

// A photo that fades in; shows an emoji tile until (or if) no photo exists.
export function Photo({ name, src, emoji = "🍽️", className = "n-ph" }) {
  const [url, setUrl] = useState(src || null);
  const [done, setDone] = useState(!!src);
  useEffect(() => {
    let live = true;
    if (src) { setUrl(src); setDone(true); return; }
    setDone(false); setUrl(null);
    dishPhoto(name).then((u) => { if (live) { setUrl(u); setDone(true); } });
    return () => { live = false; };
  }, [name, src]);
  if (url) return <img className={className} src={url} alt={name} loading="lazy" onError={() => setUrl(null)} />;
  if (!done) return <div className="n-skel" style={{ width: "100%", height: "100%", borderRadius: 0 }} />;
  return <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, background: "linear-gradient(135deg,#FFE9D6,#FFD9BA)" }}>{emoji}</div>;
}

export const SkelRow = ({ n = 3 }) => (
  <>{Array.from({ length: n }).map((_, i) => <div key={i} className="n-skel" style={{ height: 96, marginBottom: 10, borderRadius: 18 }} />)}</>
);
export const SkelCards = ({ n = 3 }) => (
  <div className="n-hscroll">{Array.from({ length: n }).map((_, i) => <div key={i} className="n-skel" style={{ width: 158, height: 178, flexShrink: 0, borderRadius: 18 }} />)}</div>
);

export const Meta = ({ d }) => <div className="n-meta">{d.time ? d.time + " min" : ""}{d.time && d.difficulty ? " · " : ""}{d.difficulty || ""}</div>;
