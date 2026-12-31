import { useState, useRef, useEffect, useCallback } from "react";
import { signInWithGoogle, logOut, onAuthChange, saveFavourite, removeFavourite, getUserData } from "./firebase.js";

// ── DATA ─────────────────────────────────────────────────────────────────────
const ALL_CUISINES = [
  { label: "🇮🇹 Italian", value: "Italian" },{ label: "🇯🇵 Japanese", value: "Japanese" },
  { label: "🇲🇽 Mexican", value: "Mexican" },{ label: "🇮🇳 Indian", value: "Indian" },
  { label: "🇹🇭 Thai", value: "Thai" },{ label: "🇨🇳 Chinese", value: "Chinese" },
  { label: "🇫🇷 French", value: "French" },{ label: "🇬🇷 Greek", value: "Greek" },
  { label: "🇪🇸 Spanish", value: "Spanish" },{ label: "🇱🇧 Lebanese", value: "Lebanese" },
  { label: "🇰🇷 Korean", value: "Korean" },{ label: "🇲🇦 Moroccan", value: "Moroccan" },
  { label: "🇧🇷 Brazilian", value: "Brazilian" },{ label: "🇵🇪 Peruvian", value: "Peruvian" },
  { label: "🇳🇬 Nigerian", value: "Nigerian" },{ label: "🇲🇾 Malaysian", value: "Malaysian" },
  { label: "🇵🇭 Filipino", value: "Filipino" },{ label: "🇮🇩 Indonesian", value: "Indonesian" },
  { label: "🇸🇬 Singaporean", value: "Singaporean" },{ label: "🇻🇳 Vietnamese", value: "Vietnamese" },
  { label: "🇹🇷 Turkish", value: "Turkish" },{ label: "🇮🇷 Persian", value: "Persian" },
  { label: "🇵🇰 Pakistani", value: "Pakistani" },{ label: "🇸🇦 Saudi Arabian", value: "Saudi Arabian" },
  { label: "🇩🇪 German", value: "German" },{ label: "🇬🇧 British", value: "British" },
  { label: "🇵🇹 Portuguese", value: "Portuguese" },{ label: "🇷🇺 Russian", value: "Russian" },
  { label: "🇦🇷 Argentinian", value: "Argentinian" },{ label: "🇨🇴 Colombian", value: "Colombian" },
  { label: "🇺🇸 American", value: "American" },{ label: "🇯🇲 Jamaican", value: "Jamaican" },
  { label: "🇨🇺 Cuban", value: "Cuban" },{ label: "🇪🇹 Ethiopian", value: "Ethiopian" },
  { label: "🇬🇭 Ghanaian", value: "Ghanaian" },{ label: "🇰🇪 Kenyan", value: "Kenyan" },
  { label: "🇸🇴 Somali", value: "Somali" },{ label: "🇿🇦 South African", value: "South African" },
  { label: "🇦🇺 Australian", value: "Australian" },{ label: "🇹🇼 Taiwanese", value: "Taiwanese" },
  { label: "🇪🇬 Egyptian", value: "Egyptian" },{ label: "🇮🇱 Israeli", value: "Israeli" },
  { label: "🇸🇩 Sudanese", value: "Sudanese" },{ label: "🇮🇶 Iraqi", value: "Iraqi" },
  // Caribbean
  { label: "🇯🇲 Jamaican", value: "Jamaican" },{ label: "🇨🇺 Cuban", value: "Cuban" },
  { label: "🇹🇹 Trinidadian", value: "Trinidadian" },{ label: "🇭🇹 Haitian", value: "Haitian" },
  { label: "🇧🇧 Barbadian", value: "Barbadian" },
  // Central Asian
  { label: "🇺🇿 Uzbek", value: "Uzbek" },{ label: "🇰🇿 Kazakh", value: "Kazakh" },
  { label: "🇦🇿 Azerbaijani", value: "Azerbaijani" },{ label: "🇬🇪 Georgian", value: "Georgian" },
  { label: "🇦🇲 Armenian", value: "Armenian" },
  // Eastern European
  { label: "🇷🇴 Romanian", value: "Romanian" },{ label: "🇧🇬 Bulgarian", value: "Bulgarian" },
  { label: "🇷🇸 Serbian", value: "Serbian" },{ label: "🇭🇺 Hungarian", value: "Hungarian" },
  { label: "🇨🇿 Czech", value: "Czech" },{ label: "🇸🇰 Slovak", value: "Slovak" },
];

const QUICK_CHIPS = [
  { label: "🍕 Italian", value: "Italian" },{ label: "🍣 Japanese", value: "Japanese" },
  { label: "🌮 Mexican", value: "Mexican" },{ label: "🍛 Indian", value: "Indian" },
  { label: "🥩 American", value: "American" },{ label: "🫕 Greek", value: "Greek" },
  { label: "🍜 Thai", value: "Thai" },{ label: "🥘 Korean", value: "Korean" },
  { label: "🦞 Singaporean", value: "Singaporean" },{ label: "🥗 Lebanese", value: "Lebanese" },
  { label: "🍲 Malaysian", value: "Malaysian" },{ label: "🇸🇩 Sudanese", value: "Sudanese" },
  { label: "🇮🇶 Iraqi", value: "Iraqi" },
];

const MEAL_STYLES = [
  { label: "🍽️ No Restriction", value: "" },{ label: "🥩 Non-Vegetarian", value: "non-vegetarian" },
  { label: "🌱 Vegetarian", value: "vegetarian" },{ label: "🥦 Vegan", value: "vegan" },
  { label: "🐟 Pescatarian", value: "pescatarian" },{ label: "🌾 Gluten-Free", value: "gluten-free" },
  { label: "🥛 Dairy-Free", value: "dairy-free" },{ label: "🥑 Keto", value: "keto" },
  { label: "💪 High Protein", value: "high protein" },
];

const MEAL_TYPES = [
  { label: "🎲 Surprise Me!", value: "any type of dish" },
  { label: "🍜 Noodles & Pasta", value: "noodles or pasta" },
  { label: "🥘 Stew & Curry", value: "stew or curry" },
  { label: "🥗 Salad", value: "salad" },{ label: "🍲 Soup", value: "soup" },
  { label: "🔥 Grilled", value: "grilled dish" },{ label: "🥩 Meat", value: "meat dish" },
  { label: "🐟 Seafood", value: "seafood dish" },{ label: "🥚 Breakfast", value: "breakfast" },
  { label: "🍰 Dessert", value: "dessert" },{ label: "🫓 Bread & Pastry", value: "bread or pastry" },
];

const DIFFICULTY_FILTERS = [
  { label: "🟢 Easy", value: "easy" },
  { label: "🟡 Medium", value: "medium" },
  { label: "🔴 Hard", value: "hard" },
];

const TIME_FILTERS = [
  { label: "🕐 Under 15 min", value: 15 },
  { label: "🕑 Under 30 min", value: 30 },
  { label: "🕒 Under 45 min", value: 45 },
  { label: "🕓 Under 1 hour", value: 60 },
  { label: "🍲 1 hour+", value: 999 },
];

const LANGUAGES = [
  { label: "🇺🇸 English", value: "English" },{ label: "🇪🇸 Spanish", value: "Spanish" },
  { label: "🇫🇷 French", value: "French" },{ label: "🇦🇪 Arabic", value: "Arabic" },
  { label: "🇲🇾 Malay", value: "Malay" },{ label: "🇩🇪 German", value: "German" },
  { label: "🇧🇷 Portuguese", value: "Portuguese" },{ label: "🇨🇳 Chinese", value: "Chinese (Simplified)" },
  { label: "🇯🇵 Japanese", value: "Japanese" },{ label: "🇰🇷 Korean", value: "Korean" },
  { label: "🇮🇳 Hindi", value: "Hindi" },
];

const TAG_COLORS = ["#FF6A00","#FFC857","#a78bfa","#34d399","#60a5fa","#f472b6"];
const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80",
  "https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=800&q=80",
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80",
  "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&q=80",
];

const IS_NATIVE = typeof navigator !== "undefined" && /FoodContinentApp/.test(navigator.userAgent);
const load = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

// ── PEXELS IMAGE FETCH ────────────────────────────────────────────────────────
const fetchPexelsImage = async (query) => {
  const key = import.meta.env.VITE_PEXELS_KEY;
  if (!key) return null;
  try {
    const res = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(query + " food dish")}&per_page=1&orientation=landscape`, {
      headers: { Authorization: key }
    });
    if (res.ok) {
      const data = await res.json();
      return data.photos?.[0]?.src?.large || null;
    }
  } catch(e) {}
  return null;
};

const fetchWikiImage = async (query) => {
  try {
    const res = await fetch("https://en.wikipedia.org/w/api.php?action=query&titles=" + encodeURIComponent(query) + "&prop=pageimages&pithumbsize=800&format=json&origin=*");
    const pages = (await res.json()).query?.pages;
    if (pages) { const p = Object.values(pages)[0]; if (p?.thumbnail?.source) return p.thumbnail.source; }
    const res2 = await fetch("https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=" + encodeURIComponent(query) + "&gsrnamespace=6&gsrlimit=10&prop=imageinfo&iiprop=url|mime&format=json&origin=*");
    const pages2 = (await res2.json()).query?.pages;
    if (pages2) { for (const page of Object.values(pages2)) { const info = page.imageinfo?.[0]; if (info?.mime?.startsWith("image/") && /\.(jpg|jpeg|png|webp)/i.test(info.url) && !info.url.includes("Flag") && !info.url.includes("Map") && !info.url.includes("Logo")) return info.url; } }
  } catch(e) {}
  return null;
};

const fetchBestImage = async (recipeName) => {
  const img = await fetchPexelsImage(recipeName) || await fetchWikiImage(recipeName);
  return img;
};

// ── AMAZON AFFILIATE ─────────────────────────────────────────────────────────
const AMAZON_TAG = "foodcontinent-20";

const getAmazonLink = (ingredient) => {
  // Clean ingredient text to get just the item name
  const clean = ingredient.replace(/[\d\/\s]*(cup|tbsp|tsp|g|kg|oz|lb|ml|l|clove|cloves|piece|pieces|slice|slices|pinch|handful|bunch|can|cans|package|pkg)s?\s*/gi, "").replace(/,.*$/, "").trim();
  return `https://www.amazon.com/s?k=${encodeURIComponent(clean + " cooking")}&tag=${AMAZON_TAG}`;
};

// ── COMPONENTS ────────────────────────────────────────────────────────────────
function Dropdown({ icon, value, onChange, options, placeholder }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => { const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }; document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h); }, []);
  const selected = options.find(o => o.value === value);
  return (
    <div ref={ref} style={{ position:"relative" }}>
      <button onClick={() => setOpen(!open)} style={{ width:"100%", padding:"13px 16px", borderRadius:14, border:"1px solid "+(value?"rgba(255,122,0,0.5)":"rgba(0,0,0,0.09)"), background:value?"rgba(255,122,0,0.08)":"rgba(0,0,0,0.035)", color:value?"#FF6A00":"#666", fontSize:14, cursor:"pointer", textAlign:"left", display:"flex", justifyContent:"space-between", alignItems:"center", transition:"all 0.2s" }}>
        <span style={{ display:"flex", alignItems:"center", gap:8 }}><span>{icon}</span><span style={{ fontWeight:value?600:400 }}>{selected?selected.label:placeholder}</span></span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ transition:"transform 0.2s", transform:open?"rotate(180deg)":"rotate(0deg)", opacity:0.4 }}><path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
      </button>
      {open && <div style={{ position:"absolute", top:"calc(100% + 8px)", left:0, right:0, zIndex:300, background:"#F6EEE8", border:"1px solid rgba(0,0,0,0.09)", borderRadius:14, overflow:"hidden", boxShadow:"0 20px 60px rgba(0,0,0,0.8)", maxHeight:280, overflowY:"auto" }}>
        {options.map((o,i) => <button key={String(o.value)} onClick={() => { onChange(o.value); setOpen(false); }} style={{ width:"100%", padding:"12px 16px", background:value===o.value?"rgba(255,122,0,0.12)":"transparent", border:"none", borderBottom:i<options.length-1?"1px solid rgba(0,0,0,0.035)":"none", color:value===o.value?"#FF6A00":"#ccc", fontSize:13, cursor:"pointer", textAlign:"left", fontWeight:value===o.value?700:400 }}>{o.label}</button>)}
      </div>}
    </div>
  );
}

function CuisineSearch({ cuisine, setCuisine }) {
  const [input, setInput] = useState(cuisine||"");
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const ref = useRef(null);
  useEffect(() => { const h = (e) => { if (ref.current && !ref.current.contains(e.target)) { setOpen(false); setFocused(false); } }; document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h); }, []);
  useEffect(() => { setInput(cuisine||""); }, [cuisine]);
  const handleInput = (val) => { setInput(val); if (!val.trim()) { setSuggestions([]); setOpen(false); setCuisine(""); return; } const f = ALL_CUISINES.filter(c => c.label.toLowerCase().includes(val.toLowerCase())||c.value.toLowerCase().includes(val.toLowerCase())).slice(0,7); setSuggestions(f); setOpen(true); setCuisine(val); };
  const select = (c) => { setInput(c.label); setCuisine(c.value); setSuggestions([]); setOpen(false); };
  return (
    <div ref={ref} style={{ position:"relative" }}>
      <div style={{ display:"flex", alignItems:"center", gap:10, border:"1px solid "+(focused?"rgba(255,122,0,0.6)":cuisine?"rgba(255,122,0,0.4)":"rgba(0,0,0,0.09)"), borderRadius:14, background:"rgba(0,0,0,0.035)", transition:"all 0.2s", boxShadow:focused?"0 0 0 3px rgba(255,122,0,0.1)":"none", padding:"13px 16px" }}>
        <span>🌍</span>
        <input value={input} onChange={e => handleInput(e.target.value)} onFocus={() => { setFocused(true); if(suggestions.length>0) setOpen(true); }} placeholder="Search country or cuisine…" style={{ flex:1, background:"transparent", border:"none", outline:"none", color:cuisine?"#FF6A00":"#fff", fontSize:16, fontWeight:cuisine?600:400 }} />
        {input && <button onClick={() => { setInput(""); setCuisine(""); setSuggestions([]); setOpen(false); }} style={{ background:"rgba(0,0,0,0.09)", border:"none", color:"#888", fontSize:14, cursor:"pointer", width:22, height:22, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>×</button>}
      </div>
      {open && suggestions.length>0 && <div style={{ position:"absolute", top:"calc(100% + 8px)", left:0, right:0, zIndex:300, background:"#F6EEE8", border:"1px solid rgba(0,0,0,0.09)", borderRadius:14, overflow:"hidden", boxShadow:"0 20px 60px rgba(0,0,0,0.8)" }}>
        {suggestions.map((c,i) => <button key={c.value} onClick={() => select(c)} style={{ width:"100%", padding:"11px 16px", background:"transparent", border:"none", borderBottom:i<suggestions.length-1?"1px solid rgba(0,0,0,0.035)":"none", color:"#ddd", fontSize:13, cursor:"pointer", textAlign:"left", display:"flex", alignItems:"center", gap:10 }}><span style={{ fontSize:20 }}>{c.label.split(" ")[0]}</span><span>{c.label.split(" ").slice(1).join(" ")}</span></button>)}
      </div>}
    </div>
  );
}

function Timer({ seconds:init }) {
  const [seconds, setSeconds] = useState(init);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const ref = useRef(null);
  useEffect(() => { if(running&&seconds>0){ref.current=setInterval(()=>setSeconds(s=>{if(s<=1){clearInterval(ref.current);setRunning(false);setDone(true);return 0;}return s-1;}),1000);} return()=>clearInterval(ref.current); },[running]);
  const m=Math.floor(seconds/60),s=seconds%60;
  return <button onClick={()=>{if(done){setSeconds(init);setDone(false);}else setRunning(!running);}} style={{ background:done?"rgba(52,211,153,0.15)":running?"rgba(255,122,0,0.15)":"rgba(0,0,0,0.05)", border:"1px solid "+(done?"rgba(52,211,153,0.4)":running?"rgba(255,122,0,0.4)":"rgba(0,0,0,0.1)"), borderRadius:20, padding:"4px 12px", color:done?"#34d399":running?"#FF6A00":"#888", fontSize:11, fontWeight:600, cursor:"pointer", minHeight:32 }}>{done?"✅ Done":running?`⏱ ${m}:${String(s).padStart(2,"0")} — tap to pause`:`▶ ${m}:${String(s).padStart(2,"0")}`}</button>;
}

function ShoppingList({ ingredients, onClose }) {
  const [checked, setChecked] = useState({});
  const toggle=(i)=>setChecked(p=>({...p,[i]:!p[i]}));
  const copy=()=>navigator.clipboard.writeText(ingredients.filter((_,i)=>!checked[i]).map(i=>"• "+i).join("\n"));
  const share=async()=>{const text="🛒 Shopping List\n\n"+ingredients.filter((_,i)=>!checked[i]).map(i=>"• "+i).join("\n");try{if(navigator.share)await navigator.share({title:"Shopping List",text});else{await navigator.clipboard.writeText(text);alert("Copied!");}}catch(e){}};
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.85)", zIndex:1000, display:"flex", alignItems:"flex-end", backdropFilter:"blur(4px)" }} onClick={onClose}>
      <div style={{ width:"100%", maxWidth:600, margin:"0 auto", background:"#FFFFFF", borderRadius:"20px 20px 0 0", padding:"20px 20px calc(40px + env(safe-area-inset-bottom, 0px))", maxHeight:"85vh", overflow:"hidden", display:"flex", flexDirection:"column" }} onClick={e=>e.stopPropagation()}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
          <h3 style={{ fontSize:18, fontWeight:800, color:"#1a1a1a" }}>🛒 Shopping List</h3>
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={copy} style={{ background:"rgba(255,122,0,0.1)", border:"1px solid rgba(255,122,0,0.3)", borderRadius:20, padding:"6px 12px", color:"#FF6A00", fontSize:12, fontWeight:700, cursor:"pointer" }}>📋 Copy</button>
            <button onClick={share} style={{ background:"rgba(96,165,250,0.1)", border:"1px solid rgba(96,165,250,0.3)", borderRadius:20, padding:"6px 12px", color:"#60a5fa", fontSize:12, fontWeight:700, cursor:"pointer" }}>📤 Share</button>
            <button onClick={onClose} style={{ background:"rgba(0,0,0,0.05)", border:"none", borderRadius:20, padding:"6px 12px", color:"#888", fontSize:12, cursor:"pointer" }}>✕</button>
          </div>
        </div>
        <div style={{ overflowY:"auto", flex:1 }}>
          {ingredients.map((ing,i) => <div key={i} onClick={()=>toggle(i)} style={{ display:"flex", alignItems:"center", gap:12, padding:"13px 0", borderBottom:"1px solid rgba(0,0,0,0.035)", cursor:"pointer", minHeight:48 }}>
            <div style={{ width:22, height:22, borderRadius:6, border:"2px solid "+(checked[i]?"#FF6A00":"rgba(0,0,0,0.35)"), background:checked[i]?"#FF6A00":"transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"all 0.15s" }}>{checked[i]&&<span style={{ color:"#1a1a1a", fontSize:12 }}>✓</span>}</div>
            <span style={{ fontSize:14, color:checked[i]?"rgba(0,0,0,0.4)":"rgba(0,0,0,0.78)", textDecoration:checked[i]?"line-through":"none" }}>{ing}</span>
          </div>)}
        </div>
      </div>
    </div>
  );
}

function CookingMode({ recipe, onClose }) {
  const [step, setStep] = useState(0);
  const total = recipe.steps.length;
  return (
    <div style={{ position:"fixed", inset:0, background:"#FEFAF8", zIndex:2000, display:"flex", flexDirection:"column", fontFamily:"'Inter',system-ui,sans-serif" }}>
      <div style={{ padding:"20px 20px 12px", borderBottom:"1px solid rgba(0,0,0,0.05)", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div><p style={{ fontSize:11, color:"rgba(255,122,0,0.8)", fontWeight:700, textTransform:"uppercase", letterSpacing:1.2, marginBottom:2 }}>Step {step+1} of {total}</p><p style={{ fontSize:13, color:"rgba(0,0,0,0.52)" }}>{recipe.name}</p></div>
        <button onClick={onClose} style={{ background:"rgba(0,0,0,0.05)", border:"1px solid rgba(0,0,0,0.1)", borderRadius:20, padding:"7px 14px", color:"#888", fontSize:12, cursor:"pointer", minHeight:36 }}>✕ Exit</button>
      </div>
      <div style={{ height:3, background:"rgba(0,0,0,0.05)" }}><div style={{ height:"100%", width:((step+1)/total*100)+"%", background:"linear-gradient(90deg,#FF6A00,#FF8A1F)", transition:"width 0.4s ease", borderRadius:2 }} /></div>
      <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"40px 24px", textAlign:"center" }}>
        <div style={{ width:56, height:56, borderRadius:"50%", background:"linear-gradient(135deg,#FF6A00,#FF8A1F)", color:"#fff", fontWeight:900, fontSize:22, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:32, boxShadow:"0 8px 32px rgba(255,122,0,0.4)" }}>{step+1}</div>
        <p style={{ fontSize:"clamp(18px,4vw,22px)", fontWeight:700, color:"#1a1a1a", lineHeight:1.6, maxWidth:480, marginBottom:32 }}>{recipe.steps[step]}</p>
        {recipe.stepTimes?.[step]>0 && <div style={{ marginBottom:24 }}><Timer seconds={recipe.stepTimes[step]} /></div>}
      </div>
      <div style={{ padding:"16px 20px calc(40px + env(safe-area-inset-bottom, 0px))", display:"flex", gap:10 }}>
        <button onClick={()=>setStep(Math.max(0,step-1))} disabled={step===0} style={{ flex:1, padding:"15px", borderRadius:14, border:"1px solid rgba(0,0,0,0.09)", background:"rgba(0,0,0,0.035)", color:step===0?"#333":"#fff", fontSize:14, fontWeight:700, cursor:step===0?"not-allowed":"pointer", minHeight:52 }}>← Prev</button>
        {step<total-1?<button onClick={()=>setStep(step+1)} style={{ flex:2, padding:"15px", borderRadius:14, border:"none", background:"linear-gradient(135deg,#FF6A00,#FF8A1F)", color:"#fff", fontSize:14, fontWeight:800, cursor:"pointer", minHeight:52 }}>Next Step →</button>
        :<button onClick={onClose} style={{ flex:2, padding:"15px", borderRadius:14, border:"none", background:"linear-gradient(135deg,#34d399,#059669)", color:"#fff", fontSize:14, fontWeight:800, cursor:"pointer", minHeight:52 }}>🎉 Finished!</button>}
      </div>
    </div>
  );
}

// ── SHARE AS IMAGE ────────────────────────────────────────────────────────────
function ShareImageModal({ recipe, image, onClose }) {
  const canvasRef = useRef(null);
  const [generated, setGenerated] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = 1080; canvas.height = 1080;

    const draw = async () => {
      // Background
      const bg = ctx.createLinearGradient(0,0,1080,1080);
      bg.addColorStop(0,"#FEFAF8"); bg.addColorStop(1,"#F6EEE8");
      ctx.fillStyle = bg; ctx.fillRect(0,0,1080,1080);

      // Food image
      if (image) {
        try {
          const img = new Image(); img.crossOrigin = "anonymous";
          await new Promise((res,rej) => { img.onload=res; img.onerror=rej; img.src=image; });
          ctx.save(); ctx.beginPath(); ctx.roundRect(40,40,1000,500,20); ctx.clip();
          ctx.drawImage(img,40,40,1000,500); ctx.restore();
          // Gradient over image
          const grad = ctx.createLinearGradient(0,300,0,540);
          grad.addColorStop(0,"transparent"); grad.addColorStop(1,"rgba(254,250,248,0.95)");
          ctx.fillStyle=grad; ctx.fillRect(40,40,1000,500);
        } catch(e) {}
      }

      // Orange accent bar
      const accentGrad = ctx.createLinearGradient(40,0,1040,0);
      accentGrad.addColorStop(0,"#FF6A00"); accentGrad.addColorStop(1,"#FFC857");
      ctx.fillStyle=accentGrad; ctx.fillRect(40,560,1000,6);

      // Recipe name
      ctx.fillStyle="#1a1a1a"; ctx.font="bold 64px Inter, Arial";
      ctx.fillText(recipe.name.length>22 ? recipe.name.slice(0,22)+"…" : recipe.name, 40, 640);

      // Description
      ctx.fillStyle="rgba(0,0,0,0.6)"; ctx.font="32px Inter, Arial";
      const desc = recipe.description?.length>60 ? recipe.description.slice(0,60)+"…" : recipe.description||"";
      ctx.fillText(desc, 40, 690);

      // Stats
      ctx.fillStyle="#FF6A00"; ctx.font="bold 36px Inter, Arial";
      ctx.fillText(`⏱ ${recipe.time} min`, 40, 760);
      ctx.fillText(`📊 ${recipe.difficulty}`, 320, 760);
      ctx.fillText(`👥 Serves ${recipe.servings}`, 580, 760);

      // Top ingredients
      ctx.fillStyle="rgba(0,0,0,0.48)"; ctx.font="28px Inter, Arial";
      ctx.fillText("Ingredients: " + (recipe.ingredients||[]).slice(0,3).join(" • "), 40, 820);

      // Branding
      ctx.fillStyle="rgba(0,0,0,0.35)"; ctx.font="24px Inter, Arial";
      ctx.fillText("Food Continent · foodcontinent.com", 40, 1040);

      setGenerated(true);
    };
    draw();
  }, [recipe, image]);

  const download = () => {
    const a = document.createElement("a");
    a.download = recipe.name+".png";
    a.href = canvasRef.current.toDataURL("image/png");
    a.click();
  };

  const share = async () => {
    try {
      canvasRef.current.toBlob(async (blob) => {
        const file = new File([blob], recipe.name+".png", { type:"image/png" });
        if (navigator.share && navigator.canShare({ files:[file] })) {
          await navigator.share({ files:[file], title:recipe.name });
        } else { download(); }
      });
    } catch(e) { download(); }
  };

  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.9)", zIndex:2000, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:20 }} onClick={onClose}>
      <div style={{ background:"#FFFFFF", borderRadius:20, padding:20, maxWidth:400, width:"100%", border:"1px solid rgba(0,0,0,0.09)" }} onClick={e=>e.stopPropagation()}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
          <h3 style={{ fontSize:16, fontWeight:800, color:"#1a1a1a" }}>🖼️ Share Recipe Card</h3>
          <button onClick={onClose} style={{ background:"transparent", border:"none", color:"#888", fontSize:20, cursor:"pointer" }}>✕</button>
        </div>
        <canvas ref={canvasRef} style={{ width:"100%", borderRadius:12, display:"block", marginBottom:16 }} />
        {!generated && <p style={{ color:"rgba(0,0,0,0.42)", fontSize:12, textAlign:"center", marginBottom:12 }}>Generating image…</p>}
        <div style={{ display:"flex", gap:10 }}>
          <button onClick={download} style={{ flex:1, padding:"12px", borderRadius:12, border:"1px solid rgba(255,122,0,0.3)", background:"rgba(255,122,0,0.1)", color:"#FF6A00", fontSize:13, fontWeight:700, cursor:"pointer" }}>⬇️ Download</button>
          <button onClick={share} style={{ flex:1, padding:"12px", borderRadius:12, border:"none", background:"linear-gradient(135deg,#FF6A00,#FF8A1F)", color:"#fff", fontSize:13, fontWeight:800, cursor:"pointer" }}>📤 Share</button>
        </div>
      </div>
    </div>
  );
}

// ── DISH DETAIL ───────────────────────────────────────────────────────────────
function DishDetail({ dish, image, restaurantName, cuisine, onClose }) {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetch_ = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/claude", {
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({ prompt:`Tell me about the ${cuisine} dish "${dish}". Respond ONLY with JSON: {"description":"1 sentence","taste":"Flavor in 5 words","ingredients":["ing1","ing2","ing3"],"spiceLevel":"Mild/Medium/Hot","calories":"approx cal"}`, maxTokens:250 })
        });
        const data = await res.json();
        setInfo(JSON.parse(data.text));
      } catch(e) {}
      setLoading(false);
    };
    fetch_();
  }, [dish]);
  const spiceColors = {"Mild":"#34d399","Medium":"#FFC857","Hot":"#FF6A00","Very Hot":"#ef4444"};
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.9)", zIndex:2000, display:"flex", alignItems:"flex-end", backdropFilter:"blur(8px)", fontFamily:"'Inter',system-ui,sans-serif" }} onClick={onClose}>
      <div style={{ width:"100%", maxWidth:600, margin:"0 auto", background:"#FFFFFF", borderRadius:"24px 24px 0 0", overflow:"hidden", maxHeight:"90vh", display:"flex", flexDirection:"column" }} onClick={e=>e.stopPropagation()}>
        <div style={{ position:"relative", height:200, background:"#F6EEE8", flexShrink:0 }}>
          {image?<img src={image} alt={dish} style={{ width:"100%", height:"100%", objectFit:"cover" }}/>:<div style={{ width:"100%", height:"100%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:64 }}>🍽️</div>}
          <div style={{ position:"absolute", inset:0, background:"linear-gradient(180deg,transparent 40%,#FFFFFF 100%)" }}/>
          <button onClick={onClose} style={{ position:"absolute", top:14, right:14, background:"rgba(0,0,0,0.6)", backdropFilter:"blur(10px)", border:"1px solid rgba(0,0,0,0.12)", borderRadius:"50%", width:36, height:36, color:"#fff", fontSize:16, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
        </div>
        <div style={{ padding:"20px 20px 36px", overflowY:"auto" }}>
          <h2 style={{ fontSize:20, fontWeight:800, color:"#1a1a1a", marginBottom:4 }}>{dish}</h2>
          <p style={{ fontSize:12, color:"rgba(255,122,0,0.7)", fontWeight:600, marginBottom:14 }}>{restaurantName} · {cuisine}</p>
          {loading?<div style={{ color:"rgba(0,0,0,0.42)", fontSize:13 }}>Loading dish info…</div>:info&&<>
            <p style={{ fontSize:13, color:"rgba(0,0,0,0.65)", lineHeight:1.7, marginBottom:14 }}>{info.description}</p>
            <div style={{ display:"flex", gap:8, marginBottom:14, flexWrap:"wrap" }}>
              {info.calories&&<div style={{ background:"rgba(255,122,0,0.08)", border:"1px solid rgba(255,122,0,0.2)", borderRadius:20, padding:"5px 12px", fontSize:12, color:"#D95A00", fontWeight:600 }}>🔥 ~{info.calories}</div>}
              {info.spiceLevel&&<div style={{ background:`${spiceColors[info.spiceLevel]||"#FF6A00"}18`, border:`1px solid ${spiceColors[info.spiceLevel]||"#FF6A00"}40`, borderRadius:20, padding:"5px 12px", fontSize:12, color:spiceColors[info.spiceLevel]||"#FF6A00", fontWeight:600 }}>🌶 {info.spiceLevel}</div>}
            </div>
            {info.taste&&<div style={{ background:"rgba(0,0,0,0.03)", borderRadius:12, padding:"12px 14px", marginBottom:12 }}><p style={{ fontSize:10, fontWeight:700, color:"rgba(255,122,0,0.8)", textTransform:"uppercase", letterSpacing:1.2, marginBottom:6 }}>Taste</p><p style={{ fontSize:13, color:"rgba(0,0,0,0.65)" }}>{info.taste}</p></div>}
            {info.ingredients?.length>0&&<div style={{ marginBottom:12 }}><p style={{ fontSize:10, fontWeight:700, color:"rgba(255,122,0,0.8)", textTransform:"uppercase", letterSpacing:1.2, marginBottom:8 }}>Key Ingredients</p><div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>{info.ingredients.map((ing,i)=><span key={i} style={{ background:"rgba(0,0,0,0.035)", border:"1px solid rgba(0,0,0,0.09)", borderRadius:20, padding:"4px 12px", fontSize:12, color:"rgba(0,0,0,0.62)" }}>{ing}</span>)}</div></div>}
            {info.allergens?.length>0&&<div style={{ background:"rgba(255,80,80,0.06)", border:"1px solid rgba(255,80,80,0.15)", borderRadius:12, padding:"10px 14px", marginBottom:12 }}><p style={{ fontSize:10, fontWeight:700, color:"rgba(255,80,80,0.7)", textTransform:"uppercase", letterSpacing:1.2, marginBottom:4 }}>⚠️ Allergens</p><p style={{ fontSize:12, color:"rgba(0,0,0,0.52)" }}>{info.allergens.join(", ")}</p></div>}
          </>}
          <div style={{ marginTop:16, display:"flex", gap:8 }}>
            <a href={`https://www.ubereats.com/search?q=${encodeURIComponent(dish)}`} target="_blank" rel="noopener noreferrer" aria-label="Order on Uber Eats" title="Uber Eats" style={{ flex:"1 1 0", minWidth:0, width:"33.33%", height:52, boxSizing:"border-box", display:"flex", alignItems:"center", justifyContent:"center", background:"#fff", border:"1px solid #EADFD6", borderRadius:12, padding:0 }}><img src="/img/ubereats.webp" alt="Uber Eats" style={{ height:38, width:38, flex:"0 0 38px", objectFit:"cover", borderRadius:9, display:"block" }}/></a>
            <a href={`https://www.doordash.com/search/store/${encodeURIComponent(dish)}/`} target="_blank" rel="noopener noreferrer" aria-label="Order on DoorDash" title="DoorDash" style={{ flex:"1 1 0", minWidth:0, width:"33.33%", height:52, boxSizing:"border-box", display:"flex", alignItems:"center", justifyContent:"center", background:"#fff", border:"1px solid #EADFD6", borderRadius:12, padding:0 }}><img src="/img/doordash.webp" alt="DoorDash" style={{ height:38, width:38, flex:"0 0 38px", objectFit:"cover", borderRadius:9, display:"block" }}/></a>
            <a href={`https://www.grubhub.com/search?queryText=${encodeURIComponent(dish)}`} target="_blank" rel="noopener noreferrer" aria-label="Order on Grubhub" title="Grubhub" style={{ flex:"1 1 0", minWidth:0, width:"33.33%", height:52, boxSizing:"border-box", display:"flex", alignItems:"center", justifyContent:"center", background:"#fff", border:"1px solid #EADFD6", borderRadius:12, padding:0 }}><img src="/img/grubhub.webp" alt="Grubhub" style={{ height:38, width:38, flex:"0 0 38px", objectFit:"cover", borderRadius:9, display:"block" }}/></a>
          </div>
        </div>
      </div>
    </div>
  );
}

function DishMenu({ dishes, restaurantName, dishImages, cuisine }) {
  const [expanded, setExpanded] = useState(false);
  const [selectedDish, setSelectedDish] = useState(null);
  const visible = expanded ? dishes : dishes.slice(0,4);
  return (
    <div style={{ padding:"14px 18px" }}>
      {selectedDish&&<DishDetail dish={selectedDish} image={dishImages[selectedDish]} restaurantName={restaurantName} cuisine={cuisine} onClose={()=>setSelectedDish(null)}/>}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
        <p style={{ fontSize:10, fontWeight:700, color:"rgba(255,122,0,0.8)", textTransform:"uppercase", letterSpacing:1.5 }}>🍴 Signature Dishes</p>
        <span style={{ fontSize:11, color:"rgba(0,0,0,0.42)" }}>Tap to view</span>
      </div>
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        {visible.map((dish,j) => <div key={j} onClick={()=>setSelectedDish(dish)} style={{ display:"flex", alignItems:"center", gap:12, background:"rgba(0,0,0,0.03)", borderRadius:12, border:"1px solid rgba(0,0,0,0.05)", overflow:"hidden", cursor:"pointer", minHeight:72, transition:"border 0.2s" }} onMouseEnter={e=>e.currentTarget.style.border="1px solid rgba(255,122,0,0.3)"} onMouseLeave={e=>e.currentTarget.style.border="1px solid rgba(0,0,0,0.05)"}>
          <div style={{ width:68, height:68, flexShrink:0, background:"#F6EEE8", overflow:"hidden" }}>
            {dishImages[dish]?<img src={dishImages[dish]} alt={dish} style={{ width:"100%", height:"100%", objectFit:"cover" }} onError={e=>e.currentTarget.style.display="none"}/>:<div style={{ width:"100%", height:"100%", background:"linear-gradient(90deg,#F6EEE8 25%,#EFE5DD 50%,#F6EEE8 75%)", backgroundSize:"200% 100%", animation:"shimmer 1.5s infinite" }}/>}
          </div>
          <div style={{ flex:1, padding:"0 4px 0 0" }}><p style={{ fontSize:13, fontWeight:600, color:"#1a1a1a", marginBottom:2 }}>{dish}</p><p style={{ fontSize:11, color:"rgba(0,0,0,0.4)" }}>{restaurantName}</p></div>
          <span style={{ color:"rgba(255,122,0,0.5)", fontSize:18, paddingRight:14 }}>›</span>
        </div>)}
      </div>
      {dishes.length>4&&<button onClick={()=>setExpanded(!expanded)} style={{ width:"100%", marginTop:10, padding:"10px", borderRadius:10, border:"1px solid rgba(0,0,0,0.06)", background:"rgba(0,0,0,0.03)", color:"rgba(0,0,0,0.52)", fontSize:12, fontWeight:600, cursor:"pointer", minHeight:40 }}>{expanded?`Show Less ↑`:`Show All ${dishes.length} Dishes ↓`}</button>}
    </div>
  );
}

// ── RECIPE SEARCH MODAL ───────────────────────────────────────────────────────
function RecipeSearchModal({ onClose, onSelect }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const search = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/claude", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ prompt:`Suggest 4 recipes matching "${query}". Respond ONLY with JSON: {"results":[{"name":"Recipe name","cuisine":"Cuisine","time":25,"difficulty":"Easy","description":"Brief description"}]}`, maxTokens:400 })
      });
      const data = await res.json();
      const parsed = JSON.parse(data.text);
      setResults(parsed.results||[]);
    } catch(e) {}
    setLoading(false);
  };
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.9)", zIndex:2000, display:"flex", flexDirection:"column", backdropFilter:"blur(8px)", fontFamily:"'Inter',system-ui,sans-serif" }} onClick={onClose}>
      <div style={{ width:"100%", maxWidth:600, margin:"0 auto", background:"#FFFFFF", borderRadius:"0 0 24px 24px", padding:"20px 20px 28px", maxHeight:"90vh", display:"flex", flexDirection:"column" }} onClick={e=>e.stopPropagation()}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
          <h3 style={{ fontSize:18, fontWeight:800, color:"#1a1a1a" }}>🔍 Search Recipes</h3>
          <button onClick={onClose} style={{ background:"transparent", border:"none", color:"#888", fontSize:20, cursor:"pointer" }}>✕</button>
        </div>
        <div style={{ display:"flex", gap:10, marginBottom:16 }}>
          <input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==="Enter"&&search()} placeholder="e.g. chicken pasta, vegan soup, quick breakfast…" style={{ flex:1, background:"rgba(0,0,0,0.05)", border:"1px solid rgba(0,0,0,0.12)", borderRadius:12, padding:"12px 16px", color:"#1a1a1a", fontSize:16, outline:"none" }} autoFocus />
          <button onClick={search} style={{ padding:"12px 18px", borderRadius:12, border:"none", background:"linear-gradient(135deg,#FF6A00,#FF8A1F)", color:"#fff", fontWeight:800, fontSize:14, cursor:"pointer", minWidth:60, minHeight:48 }}>Go</button>
        </div>
        {loading&&<p style={{ color:"rgba(0,0,0,0.42)", fontSize:13, textAlign:"center" }}>Searching…</p>}
        <div style={{ overflowY:"auto", flex:1 }}>
          {results.map((r,i) => <div key={i} onClick={()=>onSelect(r)} style={{ padding:"14px 16px", background:"rgba(0,0,0,0.03)", borderRadius:14, marginBottom:10, border:"1px solid rgba(0,0,0,0.05)", cursor:"pointer" }} onMouseEnter={e=>e.currentTarget.style.border="1px solid rgba(255,122,0,0.3)"} onMouseLeave={e=>e.currentTarget.style.border="1px solid rgba(0,0,0,0.05)"}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:4 }}>
              <p style={{ fontSize:14, fontWeight:700, color:"#1a1a1a" }}>{r.name}</p>
              <div style={{ display:"flex", gap:6, flexShrink:0, marginLeft:8 }}>
                <span style={{ background:"rgba(255,122,0,0.08)", borderRadius:20, padding:"2px 8px", fontSize:11, color:"#D95A00" }}>⏱ {r.time}m</span>
                <span style={{ background:"rgba(255,122,0,0.08)", borderRadius:20, padding:"2px 8px", fontSize:11, color:"#D95A00" }}>{r.difficulty}</span>
              </div>
            </div>
            <p style={{ fontSize:12, color:"rgba(0,0,0,0.52)", marginBottom:2 }}>{r.cuisine}</p>
            <p style={{ fontSize:12, color:"rgba(0,0,0,0.42)" }}>{r.description}</p>
          </div>)}
        </div>
      </div>
    </div>
  );
}

// ── SUBSTITUTION MODAL ────────────────────────────────────────────────────────
function SubstitutionModal({ ingredient, cuisine, onClose }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetch_ = async () => {
      try {
        const res = await fetch("/api/claude", {
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({ prompt:`Quick substitutes for "${ingredient}" in cooking. Respond ONLY with JSON: {"substitutes":[{"name":"name","ratio":"amount","note":"tip"}]}`, maxTokens:200 })
        });
        const data = await res.json();
        setResult(JSON.parse(data.text));
      } catch(e) {}
      setLoading(false);
    };
    fetch_();
  }, [ingredient]);
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.9)", zIndex:3000, display:"flex", alignItems:"center", justifyContent:"center", padding:20, backdropFilter:"blur(8px)" }} onClick={onClose}>
      <div style={{ background:"#FFFFFF", borderRadius:20, padding:24, maxWidth:400, width:"100%", border:"1px solid rgba(0,0,0,0.09)" }} onClick={e=>e.stopPropagation()}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
          <h3 style={{ fontSize:16, fontWeight:800, color:"#1a1a1a" }}>🔄 Substitutes for <span style={{ color:"#FF6A00" }}>{ingredient}</span></h3>
          <button onClick={onClose} style={{ background:"transparent", border:"none", color:"#888", fontSize:20, cursor:"pointer" }}>✕</button>
        </div>
        {loading?<p style={{ color:"rgba(0,0,0,0.42)", fontSize:13 }}>Finding substitutes…</p>
        :result?.substitutes?.map((s,i)=><div key={i} style={{ background:"rgba(0,0,0,0.03)", borderRadius:12, padding:"12px 14px", marginBottom:10, border:"1px solid rgba(0,0,0,0.05)" }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
            <p style={{ fontSize:14, fontWeight:700, color:"#FF6A00" }}>{s.name}</p>
            <span style={{ fontSize:12, color:"rgba(0,0,0,0.52)", background:"rgba(0,0,0,0.05)", borderRadius:20, padding:"2px 10px" }}>{s.ratio}</span>
          </div>
          <p style={{ fontSize:12, color:"rgba(0,0,0,0.5700000000000001)" }}>{s.note}</p>
        </div>)}
      </div>
    </div>
  );
}

// ── MAP VIEW ──────────────────────────────────────────────────────────────────
function MapView({ restaurants, cuisine, onClose }) {
  const lat = restaurants[0]?.lat || 0;
  const lng = restaurants[0]?.lng || 0;
  const markers = restaurants.map(r => `markers=color:orange%7Clabel:R%7C${r.lat||lat},${r.lng||lng}`).join("&");
  const mapsUrl = `https://www.google.com/maps/search/${encodeURIComponent(cuisine + " restaurant")}`;
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.95)", zIndex:2000, display:"flex", flexDirection:"column", fontFamily:"'Inter',system-ui,sans-serif" }}>
      <div style={{ padding:"16px 20px", display:"flex", justifyContent:"space-between", alignItems:"center", borderBottom:"1px solid rgba(0,0,0,0.05)" }}>
        <h3 style={{ fontSize:16, fontWeight:800, color:"#1a1a1a" }}>📍 {cuisine} Restaurants Near You</h3>
        <button onClick={onClose} style={{ background:"rgba(0,0,0,0.05)", border:"none", borderRadius:20, padding:"7px 14px", color:"#888", fontSize:12, cursor:"pointer" }}>✕ Close</button>
      </div>
      <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:24 }}>
        <div style={{ fontSize:64, marginBottom:16 }}>🗺️</div>
        <p style={{ color:"rgba(0,0,0,0.65)", fontSize:15, textAlign:"center", marginBottom:24, lineHeight:1.6 }}>View all nearby {cuisine} restaurants on Google Maps</p>
        <a href={mapsUrl} target="_blank" rel="noopener noreferrer" style={{ display:"flex", alignItems:"center", gap:8, background:"linear-gradient(135deg,#FF6A00,#FF8A1F)", borderRadius:14, padding:"14px 28px", color:"#fff", fontSize:14, fontWeight:800, textDecoration:"none" }}>📍 Open in Google Maps</a>
        <div style={{ marginTop:32, width:"100%", maxWidth:400 }}>
          {restaurants.map((r,i) => r.address && <a key={i} href={r.mapsUri||`https://www.google.com/maps/search/${encodeURIComponent(r.name)}`} target="_blank" rel="noopener noreferrer" style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 16px", background:"rgba(0,0,0,0.035)", borderRadius:12, marginBottom:8, border:"1px solid rgba(0,0,0,0.05)", textDecoration:"none" }}>
            <span style={{ fontSize:20 }}>📍</span>
            <div><p style={{ fontSize:13, fontWeight:600, color:"#1a1a1a", marginBottom:2 }}>{r.name}</p><p style={{ fontSize:11, color:"rgba(0,0,0,0.42)" }}>{r.address}</p></div>
          </a>)}
        </div>
      </div>
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
// ── HOMEPAGE ICONS ───────────────────────────────────────────────────────────
const sv = { fill:"none", stroke:"currentColor", strokeWidth:1.9, strokeLinecap:"round", strokeLinejoin:"round" };
const Ico = {
  search: (s=18)=><svg width={s} height={s} viewBox="0 0 24 24" {...sv} strokeWidth="2.2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>,
  user: (s=20)=><svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4.2"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/></svg>,
  chev: (s=11)=><svg width={s} height={s} viewBox="0 0 12 12" {...sv} strokeWidth="2"><path d="M2.5 4.5L6 8l3.5-3.5"/></svg>,
  pin: (s=24)=><svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 22.5s-7.6-6.5-7.6-12.4a7.6 7.6 0 0 1 15.2 0C19.6 16 12 22.5 12 22.5z" fill="currentColor"/><circle cx="12" cy="10" r="2.9" fill="#fff"/></svg>,
  fork: (s=22)=><svg width={s} height={s} viewBox="0 0 24 24" {...sv}><path d="M6.5 3v6.5a2.5 2.5 0 0 0 5 0V3M9 3v18M17.5 21V3c-2.6 1.6-3.7 4.6-3.7 8.2h3.7"/></svg>,
  hat: (s=40)=><svg width={s} height={s} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 22.5a6.5 6.5 0 0 1-1.2-12.8 7.5 7.5 0 0 1 14.4-1.3 6.5 6.5 0 0 1 5.5 12.4"/><path d="M11 22v11.5h18V22M11 28h18"/></svg>,
  globe: (s=56)=><svg width={s} height={s} viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><circle cx="28" cy="28" r="22"/><ellipse cx="28" cy="28" rx="9.5" ry="22"/><path d="M6 28h44M9.5 17h37M9.5 39h37"/></svg>,
  sparkles: (s=56)=><svg width={s} height={s} viewBox="0 0 56 56" fill="currentColor"><path d="M23 6c1.6 9.6 5.4 13.4 15 15-9.6 1.6-13.4 5.4-15 15-1.6-9.6-5.4-13.4-15-15 9.6-1.6 13.4-5.4 15-15z"/><path d="M42 30c.9 5.4 3 7.5 8.4 8.4-5.4.9-7.5 3-8.4 8.4-.9-5.4-3-7.5-8.4-8.4 5.4-.9 7.5-3 8.4-8.4z"/><path d="M42 6c.6 3.2 1.8 4.4 5 5-3.2.6-4.4 1.8-5 5-.6-3.2-1.8-4.4-5-5 3.2-.6 4.4-1.8 5-5z"/></svg>,
  forkknife: (s=56)=><svg width={s} height={s} viewBox="0 0 56 56" fill="currentColor"><path d="M15 6c-1 0-1.6.6-1.6 1.8v13.5c0 3.2 1.8 5.4 4.7 6l-.7 22c0 1.6 1.2 2.7 2.6 2.7s2.6-1.1 2.6-2.7l-.7-22c2.9-.6 4.7-2.8 4.7-6V7.8c0-1.2-.6-1.8-1.6-1.8s-1.6.6-1.6 1.8v10.5h-1.6V7.8c0-1.2-.6-1.8-1.6-1.8s-1.6.6-1.6 1.8v10.5h-1.6V7.8C16.6 6.6 16 6 15 6zM41 6c-5 2.6-7.6 8.6-7.6 17.2 0 3.6 1.8 5.8 5 6.4l-.8 20.2c0 1.6 1.2 2.8 2.8 2.8s2.8-1.2 2.8-2.8V7.6C43.2 6.6 42.4 6 41 6z"/></svg>,
  arrow: (s=18)=><svg width={s} height={s} viewBox="0 0 24 24" {...sv} strokeWidth="2.3"><path d="M4 12h15M13 6l6 6-6 6"/></svg>,
  spark: (s=18)=><svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><path d="M10 2c.8 5.6 2.4 7.2 8 8-5.6.8-7.2 2.4-8 8-.8-5.6-2.4-7.2-8-8 5.6-.8 7.2-2.4 8-8z"/><path d="M19 13c.4 2.6 1.4 3.6 4 4-2.6.4-3.6 1.4-4 4-.4-2.6-1.4-3.6-4-4 2.6-.4 3.6-1.4 4-4z"/></svg>,
  burger: (s=22)=><svg width={s} height={s} viewBox="0 0 24 24" {...sv} strokeWidth="2.2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>,
};
const POPULAR = [
  { v:"Italian",  img:"/img/cuisine-italian.webp" },
  { v:"Japanese", img:"/img/cuisine-japanese.webp" },
  { v:"Chinese",  img:"/img/cuisine-chinese.webp" },
  { v:"Indian",   img:"/img/cuisine-indian.webp" },
  { v:"Mexican",  img:"/img/cuisine-mexican.webp" },
];
const PANTRY = ["Chicken","Eggs","Rice","Pasta","Potatoes","Tomatoes","Onions","Garlic","Beef","Cheese","Beans","Spinach","Bread","Fish"];
const HOME_CHIPS = ["Italian","Chinese","Indian","Mexican","Japanese"];
const NAV_CUISINES = ["Italian","Japanese","Chinese","Indian","Mexican","Thai","Korean","Greek","Lebanese","Nigerian","Ethiopian","Sudanese","Iraqi","Moroccan","Peruvian","French"];


export default function App() {
  const [tab, setTab] = useState("cook");
  const [mode, setMode] = useState("random");
  const [cuisine, setCuisine] = useState("");
  const [mealStyle, setMealStyle] = useState(()=>load("pref_style",""));
  const [mealType, setMealType] = useState("");
  const [craving, setCraving] = useState("");
  const [foodQuery, setFoodQuery] = useState("");
  const [foodTerm, setFoodTerm] = useState("");
  const [showKit, setShowKit] = useState(false);
  const [resTab, setResTab] = useState("eat");
  const [timeFilter, setTimeFilter] = useState(0);
  const [difficultyFilter, setDifficultyFilter] = useState("");
  const darkMode = false;
  const [language, setLanguage] = useState("English");
  const [pantryInput, setPantryInput] = useState("");
  const [pantryItems, setPantryItems] = useState([]);
  const [eatIngredients, setEatIngredients] = useState([]);
  const [eatIngInput, setEatIngInput] = useState("");
  const [recipe, setRecipe] = useState(null);
  const [nutrition, setNutrition] = useState(null);
  const [restaurants, setRestaurants] = useState(null);
  const [recipeImage, setRecipeImage] = useState(null);
  const [dishImages, setDishImages] = useState({});
  const [imageLoading, setImageLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [shareMsg, setShareMsg] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [servings, setServings] = useState(4);
  const [showShopping, setShowShopping] = useState(false);
  const [showCooking, setShowCooking] = useState(false);
  const [showShareImage, setShowShareImage] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [subIngredient, setSubIngredient] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [favourites, setFavourites] = useState(() => load("favourites", []));
  const [showFavourites, setShowFavourites] = useState(false);
  const [userRating, setUserRating] = useState(null);
  const [madThis, setMadeThis] = useState(false);
  const [excludedRestaurants, setExcludedRestaurants] = useState([]);
  const [user, setUser] = useState(null);
  const [userLoading, setUserLoading] = useState(true);
  const [showSignInPrompt, setShowSignInPrompt] = useState(false);
  const [dishOptions, setDishOptions] = useState(null);
  const [optionImages, setOptionImages] = useState({});
  const [loadingOptions, setLoadingOptions] = useState(false);
  const [btnHover, setBtnHover] = useState(false);
  const [heroImg] = useState(()=>HERO_IMAGES[Math.floor(Math.random()*HERO_IMAGES.length)]);
  const [shuffledChips] = useState(()=>[...QUICK_CHIPS].sort(()=>Math.random()-0.5));
  const [ingText, setIngText] = useState("");
  const [showCustomize, setShowCustomize] = useState(false);
  const [showAllCuisines, setShowAllCuisines] = useState(false);
  const [navMenu, setNavMenu] = useState(null);
  const resultsRef = useRef(null);
  const scrollTo = (id) => setTimeout(()=>{ document.getElementById(id)?.scrollIntoView({behavior:"smooth",block:"start"}); }, 60);
  const parseIng = () => ingText.split(/[,;\n]+/).map(s=>s.trim()).filter(Boolean).slice(0,12);
  const goHome = () => { setNavMenu(null); setDishOptions(null); setShowHistory(false); setShowFavourites(false); reset(); setError(""); window.scrollTo({top:0,behavior:"smooth"}); };
  const pickCuisine = (v) => { setShowKit(true); setNavMenu(null); setCuisine(v); reset(); scrollTo("fc-create"); };
  const pickAndGo = (v) => { setFoodTerm(""); setCuisine(v); reset(); setTab("cook"); setShowHistory(false); setShowFavourites(false); const items=parseIng(); setPantryItems(items); generateOptions(items, v); };
  const onGenerate = () => { setFoodTerm(""); setTab("cook"); setShowHistory(false); setShowFavourites(false); const items=parseIng(); setPantryItems(items); generateOptions(items); };
  const searchFood = (q) => { const term=(typeof q==="string"?q:foodQuery).trim().slice(0,60); if(!term) return; setFoodQuery(term); setResTab("eat"); setRecipe(null); setNavMenu(null); setFoodTerm(term); setTab("cook"); setShowHistory(false); setShowFavourites(false); setPantryItems([]); setExcludedRestaurants([]); generateOptions([], "", term); findRestaurants(false, term); };
  const findNearMe = () => { setFoodTerm(""); setNavMenu(null); setTab("eat"); setDishOptions(null); setShowHistory(false); setShowFavourites(false); findRestaurants(false); };
  useEffect(()=>{ if((loadingOptions||loading||dishOptions||recipe||restaurants) && resultsRef.current){ resultsRef.current.scrollIntoView({behavior:"smooth",block:"start"}); } },[loadingOptions, loading, !!dishOptions, !!recipe, !!restaurants]);
  const todayCuisine = ALL_CUISINES[new Date().getDate()%ALL_CUISINES.length];

  // Firebase auth listener
  useEffect(() => {
    const unsub = onAuthChange(async (firebaseUser) => {
      setUser(firebaseUser);
      setUserLoading(false);
      if (firebaseUser) {
        // Load favourites from Firestore
        try {
          const data = await getUserData(firebaseUser.uid);
          if (data.favourites) setFavourites(data.favourites);
        } catch(e) {}
      }
    });
    return unsub;
  }, []);

  const handleSignIn = async () => {
    try { await signInWithGoogle(); } catch(e) { console.error(e); }
  };

  const handleSignOut = async () => {
    try { await logOut(); setFavourites([]); } catch(e) {}
  };

  const toggleFav = async () => {
    if (!recipe) return;
    if (!user && !IS_NATIVE) { setShowSignInPrompt(true); return; }
    const exists = favourites.some(f => f.name === recipe.name);
    let next;
    if (exists) {
      next = favourites.filter(f => f.name !== recipe.name);
      try { if (user) await removeFavourite(user.uid, recipe.name); } catch(e) {}
    } else {
      const favRecipe = { ...recipe, image: recipeImage || null, savedAt: Date.now(), cuisine };
      next = [favRecipe, ...favourites].slice(0, 50);
      try { if (user) await saveFavourite(user.uid, favRecipe); } catch(e) { console.error("Save fav error:", e); }
    }
    setFavourites(next); save("favourites", next);
  };

  // After sign in, auto-save if user clicked save before
  const [pendingSave, setPendingSave] = useState(false);
  useEffect(() => {
    if (user && pendingSave && recipe) {
      toggleFav();
      setPendingSave(false);
    }
  }, [user]);
  const isFav = recipe ? favourites.some(f => f.name === recipe.name) : false;

  const addPantryItem=(e)=>{if(e.key==="Enter"||e.key===","){e.preventDefault();const val=pantryInput.trim().replace(/,$/,"");if(val&&!pantryItems.includes(val))setPantryItems([...pantryItems,val]);setPantryInput("");}};
  const addPantryItemOnBlur=()=>{const val=pantryInput.trim().replace(/,$/,"");if(val&&!pantryItems.includes(val))setPantryItems([...pantryItems,val]);setPantryInput("");};
  const removeItem=(item)=>setPantryItems(pantryItems.filter(i=>i!==item));
  const addEatIng=(e)=>{if(e.key==="Enter"||e.key===","){e.preventDefault();const val=eatIngInput.trim().replace(/,$/,"");if(val&&!eatIngredients.includes(val))setEatIngredients([...eatIngredients,val]);setEatIngInput("");}};
  const addEatIngBlur=()=>{const val=eatIngInput.trim().replace(/,$/,"");if(val&&!eatIngredients.includes(val))setEatIngredients([...eatIngredients,val]);setEatIngInput("");};
  const removeEatIng=(item)=>setEatIngredients(eatIngredients.filter(i=>i!==item));

  const fetchImage=async(recipeName)=>{
    setImageLoading(true);setRecipeImage(null);
    const img=await fetchBestImage(recipeName);
    setRecipeImage(img);setImageLoading(false);
  };

  const fetchDishImage=async(dish)=>{
    const img=await fetchPexelsImage(dish)||await fetchWikiImage(dish);
    return img;
  };

  const getLocation=()=>new Promise((res,rej)=>{if(!navigator.geolocation)rej();else navigator.geolocation.getCurrentPosition(res,rej);});

  const callClaude=async(prompt,maxTokens=1200,skipCache=false)=>{
    const res=await fetch("/api/claude",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({prompt,maxTokens,skipCache})
    });
    const data=await res.json();
    if(res.status===429){
      setError(data.message||"Daily limit reached. Please try again tomorrow.");
      throw new Error("rate_limit");
    }
    if(!res.ok) throw new Error(data.error||"API error");
    return data.text;
  };

  const generateOptions = async (itemsOverride, cuisineOverride, cravingOverride) => {
    const useCuisine = typeof cuisineOverride === "string" ? cuisineOverride : cuisine;
    const items = Array.isArray(itemsOverride) ? itemsOverride : [];
    const wantText = (typeof cravingOverride === "string" ? cravingOverride : craving).trim().slice(0,60);
    setError(""); setLoadingOptions(true); setDishOptions(null); setRecipe(null); setRecipeImage(null); setRestaurants(null);
    const styleText = mealStyle ? ` Must be ${mealStyle}.` : "";
    const typeText = mealType && mealType !== "any type of dish" ? ` ${mealType}` : "";
    const cz = useCuisine ? `authentic ${useCuisine}` : "";
    const prompt = items.length
      ? `Suggest 8 different${cz ? " " + cz : ""} dish ideas using these ingredients: ${items.join(", ")}.${styleText}`
      : wantText
        ? `Suggest 8 different dish ideas featuring or centered on "${wantText}"${useCuisine ? `, in ${useCuisine} style` : ", from different world cuisines"}${typeText ? `, as a${typeText}` : ""}.${styleText}`
        : `Suggest 8 different${cz ? " " + cz : " popular"}${typeText} dish ideas${useCuisine ? "" : " from a variety of world cuisines"}.${styleText}`;
    try {
      const text = await callClaude(`${prompt} Respond ONLY with JSON: {"dishes":[{"name":"Dish Name","description":"One enticing sentence","time":25,"difficulty":"Easy","emoji":"🍜"}]}`, 950);
      const parsed = JSON.parse(text);
      setDishOptions(parsed.dishes.slice(0,8));
      // Fetch images for all dishes in parallel
      const imgs = {};
      await Promise.all(parsed.dishes.map(async (dish) => {
        const img = await fetchBestImage(dish.name);
        if (img) imgs[dish.name] = img;
      }));
      setOptionImages(imgs);
    } catch(e) { console.error("Options error:", e); if(e.message!=="rate_limit") setError("Something went wrong. Try again!"); }
    setLoadingOptions(false);
  };

  const generateRecipe=async(overridePrompt)=>{
    if(!overridePrompt&&!cuisine&&!craving.trim()){setError("Search for a cuisine, or type what you're craving");return;}
    if(!overridePrompt&&mode==="random"&&!mealType&&!craving.trim()){setError("Pick a meal type, or type what you're craving");return;}
    if(mode==="pantry"&&pantryItems.length===0){setError("Add at least one ingredient");return;}
    setError("");setLoading(true);setRecipe(null);setRecipeImage(null);setNutrition(null);setFeedback(null);
    const styleText=mealStyle?` The recipe must be ${mealStyle}.`:"";
    const timeText=timeFilter>0&&timeFilter<999?` The recipe must be ready in under ${timeFilter} minutes.`:timeFilter===999?" The recipe can take over 1 hour, a slow cook or elaborate dish is fine.":"";
    const diffText=difficultyFilter?` The recipe difficulty must be ${difficultyFilter}.`:"";
    const langText=language!=="English"?` Translate the entire recipe into ${language}.`:"";
    const prompt=overridePrompt||(mode==="random"?`Generate a random authentic ${cuisine} ${mealType} recipe.${styleText}${timeText}${diffText}${langText}`:`Generate an authentic ${cuisine} recipe using ONLY or mostly these ingredients: ${pantryItems.join(", ")}. Assume basic staples available.${styleText}${timeText}${diffText}${langText}`);
    const isPersonal = mode==="pantry" || !!overridePrompt;
    try {
      const text=await callClaude(`${prompt} Respond ONLY with JSON: {"name":"Recipe Name","description":"One sentence","time":30,"difficulty":"Easy","servings":4,"ingredients":["item with qty"],"steps":["Step 1"],"stepTimes":[0,300,0],"tip":"Chef tip","calories":450,"protein":28,"carbs":35,"fat":18}`, 1600, isPersonal);
      const parsed=JSON.parse(text);
      setRecipe(parsed);setServings(parsed.servings||4);setMadeThis(false);setUserRating(null);
      if(parsed.calories)setNutrition({calories:parsed.calories,protein:parsed.protein,carbs:parsed.carbs,fat:parsed.fat});
      fetchImage(parsed.name);
      const newHistory=[{...parsed,cuisine,timestamp:Date.now()},...history].slice(0,10);
      setHistory(newHistory);
    } catch(err){ console.error("Request error:", err); if(err.message!=="rate_limit") setError("Something went wrong. Try again!"); }
    setLoading(false);
  };

  const loadSearchResult=async(r)=>{
    setShowSearch(false);setCuisine(r.cuisine);setMealType("");
    setLoading(true);setRecipe(null);setRecipeImage(null);setNutrition(null);setFeedback(null);
    try {
      const text=await callClaude(`Generate a full authentic recipe for "${r.name}" (${r.cuisine} cuisine). Respond ONLY with JSON: {"name":"Recipe Name","description":"One sentence","time":${r.time},"difficulty":"${r.difficulty}","servings":4,"ingredients":["item with qty"],"steps":["Step 1"],"stepTimes":[0,300,0],"tip":"Chef tip","calories":450,"protein":28,"carbs":35,"fat":18}`);
      const parsed=JSON.parse(text);
      setRecipe(parsed);setServings(parsed.servings||4);setMadeThis(false);setUserRating(null);
      if(parsed.calories)setNutrition({calories:parsed.calories,protein:parsed.protein,carbs:parsed.carbs,fat:parsed.fat});
      fetchImage(parsed.name);
    } catch(e){setError("Something went wrong.");}
    setLoading(false);
  };

  const regenerate=(thumbs)=>{setFeedback(thumbs);if(thumbs==="down"&&recipe)generateRecipe(`Generate a DIFFERENT authentic ${cuisine} ${mealType||"dish"} recipe. NOT ${recipe.name}.${mealStyle?` Must be ${mealStyle}.`:""}${timeFilter>0&&timeFilter<999?` Under ${timeFilter} minutes.`:""}`)};

  const findRestaurants=async(findDifferent=false, termOverride)=>{
    const q=(typeof termOverride==="string"?termOverride:(foodTerm||cuisine))||"";
    
    setError("");setLoading(true);setRestaurants(null);setDishImages({});
    try {
      let lat=null,lng=null,locationLabel="your area";
      try{const pos=await getLocation();lat=pos.coords.latitude;lng=pos.coords.longitude;try{const geoRes=await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=en`);const geoData=await geoRes.json();locationLabel=geoData.address?.city||geoData.address?.town||geoData.address?.suburb||"your area";}catch(e){}}catch(e){setError("📍 Please allow location access to find restaurants near you.");setLoading(false);return;}
      const currentExcluded=findDifferent?[...(restaurants||[]).map(r=>r.name),...excludedRestaurants]:[];
      if(findDifferent)setExcludedRestaurants(currentExcluded);
      const styleText=mealStyle?` User prefers ${mealStyle}.`:"";
      const ingList=eatIngredients.length?eatIngredients:ingText.split(/[,;\n]+/).map(s=>s.trim()).filter(Boolean).slice(0,8);
      const eatIngText=ingList.length>0?` User wants dishes featuring: ${ingList.join(", ")}.`:"";
      const excludeText=currentExcluded.length>0?` Do NOT suggest: ${currentExcluded.join(", ")}.`:"";
      let restaurantData=[];
      try {
        const placesRes=await fetch("/api/places",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({lat,lng,cuisine:q})});
        const placesData=await placesRes.json();
        if(placesRes.ok&&placesData.places?.length>0){
          const realPlaces=placesData.places.filter(p=>!currentExcluded.includes(p.name)).slice(0,3);
          const enrichText=await callClaude(`These are real ${q||"local"} restaurants near ${locationLabel}: ${realPlaces.slice(0,3).map(p=>p.name).join(", ")}.${styleText}${eatIngText} For each suggest 5 signature dishes. Respond ONLY with JSON: {"restaurants":[{"name":"Exact name","vibe":"Atmosphere","menu":["Dish 1","Dish 2","Dish 3","Dish 4","Dish 5"]}]}`, 600);
          const enriched=JSON.parse(enrichText);
          restaurantData=enriched.restaurants.map((r,idx)=>{const real=realPlaces[idx];const priceMap={"PRICE_LEVEL_FREE":"Free","PRICE_LEVEL_INEXPENSIVE":"$","PRICE_LEVEL_MODERATE":"$$","PRICE_LEVEL_EXPENSIVE":"$$$","PRICE_LEVEL_VERY_EXPENSIVE":"$$$$"};return{...r,name:real?.name||r.name,address:real?.address||"",rating:real?.rating||null,priceRange:real?.priceLevel?(priceMap[real.priceLevel]||"$$"):"$$",isOpen:real?.isOpen??null,placeId:real?.placeId||null,mapsUri:real?.mapsUri||null,isReal:true,lat,lng};});
        } else throw new Error("No places");
      } catch(e) {
        const text=await callClaude(`User wants ${q||"local"} food near ${locationLabel}.${styleText}${eatIngText}${excludeText} Suggest 3 DIFFERENT ${q||"local"} restaurant types with 5 signature dishes each. Respond ONLY with JSON: {"restaurants":[{"name":"Name","vibe":"Atmosphere","menu":["Dish 1","Dish 2","Dish 3","Dish 4","Dish 5"],"priceRange":"$$","searchTip":"Google Maps term"}]}`, 500);
        const parsed=JSON.parse(text);
        restaurantData=parsed.restaurants.map(r=>({...r,isReal:false,lat,lng}));
      }
      setRestaurants(restaurantData);
      const imgs={};
      for(const r of restaurantData){for(const dish of(r.menu||[]).slice(0,4)){if(!imgs[dish]){const img=await fetchDishImage(dish);if(img)imgs[dish]=img;}}}
      setDishImages(imgs);
    } catch(err){ console.error("Request error:", err); if(err.message!=="rate_limit") setError("Something went wrong. Try again!"); }
    setLoading(false);
  };

  const shareRecipe=async()=>{
    if(!recipe)return;
    const text=`🍽️ ${recipe.name}\n\n${recipe.description}\n\n⏱️ ${recipe.time} min | Serves ${servings}\n\n🛒 Ingredients:\n${recipe.ingredients.map(i=>"• "+scaleIng(i)).join("\n")}\n\nFood Continent · foodcontinent.com`;
    try{if(navigator.share)await navigator.share({title:recipe.name,text});else{await navigator.clipboard.writeText(text);setShareMsg("Copied!");setTimeout(()=>setShareMsg(""),2500);}}catch(e){}
  };

  const printRecipe=()=>{
    if(!recipe)return;
    const win=window.open("","_blank");
    win.document.write(`<html><head><title>${recipe.name}</title><style>body{font-family:Georgia,serif;max-width:600px;margin:40px auto;color:#222;line-height:1.6}h1{font-size:28px}h2{font-size:16px;text-transform:uppercase;letter-spacing:1px;color:#FF6A00;margin-top:24px}ul,ol{padding-left:20px}li{margin-bottom:6px}.tip{background:#fff8f0;border-left:3px solid #FF6A00;padding:10px 14px;margin-top:20px;font-style:italic}</style></head><body><h1>${recipe.name}</h1><p>${recipe.description}</p><p>⏱ ${recipe.time} min · ${recipe.difficulty} · Serves ${servings}${nutrition?` · 🔥 ${nutrition.calories} cal`:""}</p><h2>Ingredients</h2><ul>${recipe.ingredients.map(i=>`<li>${scaleIng(i)}</li>`).join("")}</ul><h2>Instructions</h2><ol>${recipe.steps.map(s=>`<li>${s}</li>`).join("")}</ol>${recipe.tip?`<div class="tip">👨‍🍳 ${recipe.tip}</div>`:""}</body></html>`);
    win.document.close();win.print();
  };

  const scaleIng=(ing)=>{if(!recipe)return ing;const ratio=servings/(recipe.servings||4);if(ratio===1)return ing;return ing.replace(/(\d+(\.\d+)?)/g,m=>{const s=parseFloat(m)*ratio;return s%1===0?s:s.toFixed(1);});};
  const reset=()=>{setRecipe(null);setRestaurants(null);setRecipeImage(null);setDishImages({});setNutrition(null);setError("");setFeedback(null);};

  const bg = darkMode ? '#FEFAF8' : '#FFFFFF';
  const cardBg = darkMode ? '#FFFFFF' : '#FFFFFF';
  const cardBorder = darkMode ? 'rgba(0,0,0,0.09)' : 'rgba(0,0,0,0.1)';
  const textPrimary = darkMode ? '#ffffff' : '#111111';
  const textSecondary = darkMode ? 'rgba(0,0,0,0.5700000000000001)' : 'rgba(0,0,0,0.5)';
  const textMuted = darkMode ? 'rgba(0,0,0,0.4)' : 'rgba(0,0,0,0.35)';
  const inputBg = darkMode ? 'rgba(0,0,0,0.035)' : 'rgba(0,0,0,0.04)';
  const inputBorder = darkMode ? 'rgba(0,0,0,0.09)' : 'rgba(0,0,0,0.12)';
  const chipBg = darkMode ? 'rgba(0,0,0,0.03)' : 'rgba(0,0,0,0.04)';
  const chipBorder = darkMode ? 'rgba(0,0,0,0.06)' : 'rgba(0,0,0,0.1)';
  const chipColor = darkMode ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.5)';

  const css=`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
    @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@700&display=swap');
    .fc-wrap{background:linear-gradient(180deg,#FEFAF7 0%,#FDF4EE 30%,#FEF6F0 52%,#FEFAF8 100%);min-height:100vh;color:#111;overflow-x:hidden}
    .fc-nav{height:86px;display:flex;align-items:center;padding:0 32px;position:relative;z-index:60}
    .fc-logo{display:flex;align-items:center;gap:8px;cursor:pointer;background:none;border:none;padding:0;font-family:inherit;text-align:left}
    .fc-logo img{height:68px;width:auto;display:block}
    .fc-logo span{font-size:24px;font-weight:800;line-height:.98;color:#1c1c1c;letter-spacing:-.4px}
    .fc-links{display:flex;align-items:center;gap:42px;margin-left:78px;flex:1;height:100%}
    .fc-nw{position:relative;height:100%;display:flex;align-items:center}
    .fc-link{position:relative;font-size:15.5px;font-weight:500;color:#222;background:none;border:none;cursor:pointer;display:flex;align-items:center;gap:6px;height:100%;font-family:inherit;text-decoration:none}
    .fc-link.on{color:#FF6A00}
    .fc-link.on:after{content:"";position:absolute;left:0;right:0;bottom:19px;height:3px;border-radius:2px;background:#FF6A00}
    .fc-right{margin-left:auto;display:flex;align-items:center;gap:0}
    .fc-search{width:244px;height:42px;border:1px solid #DDD;border-radius:21px;background:rgba(0,0,0,0.75);display:flex;align-items:center;gap:10px;padding:0 16px;color:#777;font-size:14px;cursor:pointer;font-family:inherit;text-align:left}
    .fc-prof{width:36px;height:36px;border-radius:50%;border:1.6px solid #BDBDBD;background:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;margin-left:20px;color:#111;padding:0;overflow:hidden}
    .fc-prof img{width:100%;height:100%;object-fit:cover}
    .fc-burger{display:none;background:none;border:none;color:#111;cursor:pointer;margin-left:10px;padding:6px}
    .fc-menu{position:absolute;top:74px;left:-14px;background:#fff;border-radius:16px;box-shadow:0 16px 50px rgba(0,0,0,.16);padding:8px;min-width:210px;z-index:60}
    .fc-menu.grid{display:grid;grid-template-columns:repeat(2,1fr);min-width:300px}
    .fc-menu.rt{left:auto;right:0;top:56px}
    .fc-mi{display:block;width:100%;text-align:left;padding:10px 14px;border-radius:10px;font-size:14px;background:none;border:none;cursor:pointer;color:#222;font-family:inherit;text-decoration:none}
    .fc-mi:hover{background:#FFF1E6;color:#E55A00}
    .fc-mobile{display:none}
    .fc-hero{position:relative;text-align:center;padding:36px 20px 0}
    .fc-hl{filter:brightness(1.05) contrast(1.03);position:absolute;left:0;top:34px;width:270px;pointer-events:none;mix-blend-mode:multiply;z-index:1;-webkit-mask-image:linear-gradient(90deg,#000 82%,transparent 100%),linear-gradient(180deg,transparent 0,#000 8%,#000 52%,transparent 78%);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,#000 82%,transparent 100%),linear-gradient(180deg,transparent 0,#000 8%,#000 52%,transparent 78%);mask-composite:intersect}
    .fc-hr{filter:brightness(1.05) contrast(1.03);position:absolute;right:0;top:0;width:223px;pointer-events:none;mix-blend-mode:multiply;z-index:1;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 12%),linear-gradient(180deg,transparent 0,#000 6%,#000 50%,transparent 74%);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,transparent 0,#000 12%),linear-gradient(180deg,transparent 0,#000 6%,#000 50%,transparent 74%);mask-composite:intersect}
    .fc-badge{position:relative;z-index:3;display:inline-flex;align-items:center;gap:9px;background:#F1F9EA;border:1px solid #D5EBC6;color:#2F8A1F;border-radius:22px;padding:9px 22px;font-size:14px;font-weight:700;letter-spacing:.4px}
    .fc-badge svg{color:#FF8A00}
    .fc-h1{position:relative;z-index:3;font-size:56px;font-weight:800;line-height:1.08;letter-spacing:-1.6px;color:#131313;margin:18px auto 0;max-width:700px}
    .fc-eat{font-family:'Caveat',cursive;font-style:italic;font-weight:700;color:#FF6A00;font-size:1.3em;position:relative;display:inline-block;line-height:.8;margin:0 8px 0 4px;letter-spacing:0}
    .fc-eat svg{position:absolute;left:-3%;bottom:-12px;width:106%;height:16px}
    .fc-sub{position:relative;z-index:3;font-size:21px;color:#262626;margin-top:14px;font-weight:400}
    .fc-card{position:relative;z-index:5;max-width:892px;margin:28px auto 0;background:#fff;border-radius:28px;box-shadow:0 14px 50px rgba(255,106,0,.12),0 2px 8px rgba(0,0,0,.04);padding:22px 30px 28px;text-align:left}
    .fc-ct{display:flex;align-items:center;gap:14px;font-size:24px;font-weight:800;color:#111}
    .fc-ct svg{color:#FF6A00}
    .fc-row{display:flex;align-items:stretch;gap:24px;margin-top:10px}
    .fc-ing{flex:0 0 330px;position:relative;height:66px;border:1px solid #E6E6E6;border-radius:34px;display:flex;align-items:center;padding:0 22px;gap:14px;background:#fff;color:#555;align-self:center}
    .fc-ing input{flex:1;border:none;outline:none;background:transparent;font-size:16px!important;font-family:inherit;height:100%;color:#111;position:relative;z-index:2;min-width:0}
    .fc-ph{position:absolute;left:60px;top:50%;transform:translateY(-50%);pointer-events:none;color:#8a8a8a;font-size:15.5px;line-height:1.35;z-index:1}
    .fc-ph span{display:block;color:#666}
    .fc-div{width:1px;background:#E8E8E8;margin:0}
    .fc-cz{flex:1;min-width:0}
    .fc-czt{font-size:15px;font-weight:700;color:#111;margin-top:6px}
    .fc-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
    .fc-chip{padding:7px 10px;border-radius:20px;border:1px solid #E3E3E3;background:#fff;font-size:13px;color:#222;cursor:pointer;font-family:inherit;white-space:nowrap}
    .fc-chip.on{background:#FF6A00;border-color:#FF6A00;color:#fff;font-weight:600}
    .fc-go{width:100%;height:50px;margin-top:20px;border:none;border-radius:27px;background:#FF6A00;color:#fff;font-size:18px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;font-family:inherit;box-shadow:0 8px 24px rgba(255,106,0,.3)}
    .fc-go:disabled{opacity:.7;cursor:not-allowed}
    .fc-qs{position:relative;z-index:3;display:flex;align-items:center;gap:8px;max-width:720px;margin:26px auto 0;background:#fff;border-radius:999px;padding:8px 8px 8px 22px;box-shadow:0 12px 40px rgba(150,70,0,.16);border:1px solid #F3E3D6}
    .fc-qs:focus-within{border-color:#FF6A00}
    .fc-qsi{display:flex;color:#FF6A00}
    .fc-qs input{flex:1;min-width:0;border:none;outline:none;background:transparent;font-size:18px;color:#111;padding:12px 4px;font-family:inherit}
    .fc-qs button{padding:14px 30px;border-radius:999px;border:none;background:#FF6A00;color:#fff;font-weight:700;font-size:16px;cursor:pointer;font-family:inherit}
    .fc-qs button:disabled{opacity:.5;cursor:default}
    .fc-sugs{position:relative;z-index:3;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:14px auto 0;max-width:720px}
    .fc-sugs button{padding:7px 16px;border-radius:999px;border:1px solid #F0DCCB;background:rgba(255,255,255,.8);color:#333;font-size:14px;cursor:pointer;font-family:inherit}
    .fc-sugs button:hover{border-color:#FF6A00;color:#FF6A00}
    .fc-or{position:relative;z-index:3;text-align:center;color:#777;font-size:14px;margin:26px 0 -8px}
    .fc-tabs{display:flex;gap:8px;margin:4px 0 14px;background:#fff;border-radius:999px;padding:5px;border:1px solid #F0E4DA}
    .fc-tabs button{flex:1;padding:11px;border-radius:999px;border:none;background:transparent;color:#555;font-weight:700;font-size:14px;cursor:pointer;font-family:inherit}
    .fc-tabs button.on{background:#FF6A00;color:#fff}
    @media (max-width:860px){.fc-qs{margin:20px 12px 0;padding:6px 6px 6px 16px}.fc-qs input{font-size:16px}.fc-qs button{padding:12px 18px;font-size:15px}.fc-qsi{display:none}}
    html.fc-native .fc-prof{display:none!important}
    .fc-cookrow{position:relative;z-index:3;text-align:center;margin-top:22px}
    .fc-cookbtn{display:inline-flex;align-items:center;gap:8px;padding:14px 30px;border-radius:999px;border:2px solid #FF6A00;background:#fff;color:#FF6A00;font-weight:800;font-size:16px;cursor:pointer;font-family:inherit;box-shadow:0 6px 18px rgba(255,106,0,.15)}
    .fc-cookbtn.on{background:#FF6A00;color:#fff}
    .fc-kit{position:relative;z-index:3;max-width:892px;margin:34px auto 0;background:#FEF1E5;border-radius:28px;padding:28px 30px;text-align:center}
    .fc-kit h3{font-size:26px;font-weight:800;color:#111;margin:0 0 4px}
    .fc-kit p{font-size:15px;color:#666;margin:0 0 16px}
    .fc-kchips{display:flex;flex-wrap:wrap;gap:9px;justify-content:center;margin-bottom:16px}
    .fc-kchips button{padding:9px 16px;border-radius:999px;border:1px solid #F0D9C6;background:#fff;color:#333;font-size:15px;font-weight:500;cursor:pointer;font-family:inherit}
    .fc-kchips button.on{background:#FF6A00;border-color:#FF6A00;color:#fff;font-weight:700}
    .fc-kadd input{width:100%;box-sizing:border-box;max-width:560px;padding:13px 20px;border-radius:999px;border:1px solid #F0D9C6;background:#fff;font-size:15px;color:#111;outline:none;font-family:inherit}
    .fc-kadd input:focus{border-color:#FF6A00}
    .fc-kgo{display:inline-flex;align-items:center;justify-content:center;gap:8px;margin-top:16px;padding:15px 34px;border-radius:999px;border:none;background:#FF6A00;color:#fff;font-weight:800;font-size:16px;cursor:pointer;font-family:inherit;box-shadow:0 8px 22px rgba(255,106,0,.3)}
    .fc-kgo:disabled{opacity:.5;cursor:default;box-shadow:none}
    @media (max-width:860px){.fc-kit{margin:26px 14px 0;padding:22px 16px;border-radius:24px}.fc-kit h3{font-size:22px}.fc-kgo{width:100%;padding:15px 10px}}
    .fc-more{display:block;margin:14px auto 0;background:none;border:none;color:#888;font-size:13px;cursor:pointer;font-family:inherit}
    .fc-cust{margin-top:14px;background:#FEFAF8;border:1px solid #F0E4DA;border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px}
    .fc-ban{position:relative;width:calc(100% - 120px);max-width:1153px;margin:46px auto 0;min-height:103px;background:#FEF1E5;border-radius:24px;display:flex;align-items:center;padding:0 30px;gap:22px;z-index:4}
    .fc-ban .pin{color:#FF6A00;flex-shrink:0}
    .fc-ban h3{font-size:21px;font-weight:800;color:#111;line-height:1.2}
    .fc-ban p{font-size:15px;color:#444;margin-top:3px}
    .fc-bdiv{width:1px;align-self:stretch;background:#EBCDB8;margin:22px 8px;opacity:.7}
    .fc-find{display:flex;align-items:center;gap:8px;border:1.5px solid #FF6A00;color:#FF6A00;background:#fff;border-radius:26px;padding:11px 24px;font-size:15px;font-weight:600;cursor:pointer;font-family:inherit;white-space:nowrap}
    .fc-find svg{flex-shrink:0}
    .fc-bld{position:absolute;right:0;bottom:-7px;height:145px;width:auto;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 70px);mask-image:linear-gradient(90deg,transparent 0,#000 70px)}
    .fc-ban .bt{position:relative;z-index:2}
    .fc-feat{max-width:900px;margin:42px auto 0;display:grid;grid-template-columns:repeat(2,1fr);padding:0 24px}
    .fc-fi{display:flex;justify-content:center;align-items:center;gap:14px;padding:0 14px}
    .fc-fi+.fc-fi{border-left:1px solid #E6DED8}
    .fc-fi .ic{color:#FF6A00;flex-shrink:0}
    .fc-fi h4{font-size:19.5px;font-weight:800;color:#111;white-space:nowrap}
    .fc-fi p{font-size:15.5px;color:#555;line-height:1.35;margin-top:4px}
    .fc-pop{position:relative;max-width:1170px;margin:58px auto 0;padding:0 56px 90px}
    .fc-pt{display:flex;align-items:center;justify-content:center;gap:24px;font-size:34px;font-weight:800;color:#111;letter-spacing:-.5px}
    .fc-pt:before,.fc-pt:after{content:"";height:2px;width:150px;background:#F6A860}
    .fc-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;margin-top:22px}
    .fc-cc{border:none;padding:0;background:none;border-radius:14px;overflow:hidden;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.14);display:block;transition:transform .2s}
    .fc-cc:hover{transform:translateY(-3px)}
    .fc-cc img{display:block;width:100%;height:auto}
    .fc-ex{display:flex;align-items:center;gap:10px;margin:34px auto 0;border:1.5px solid #FF6A00;color:#FF6A00;background:#fff;border-radius:30px;padding:14px 34px;font-size:17px;font-weight:600;cursor:pointer;font-family:inherit}
    .fc-all{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:22px}
    .fc-wave{position:absolute;left:calc(50% - 50vw);bottom:0;width:100vw;height:90px;pointer-events:none;z-index:0}
    .fc-res{position:relative;z-index:5;max-width:700px;margin:10px auto 44px;color:#111;padding:6px 16px calc(24px + env(safe-area-inset-bottom,0px))}
    .fc-info{background:#FDEFE3;padding:6px 20px 8px;position:relative;z-index:2}.fc-info>div{max-width:700px;margin:0 auto}
    .fc-foot{text-align:center;padding:24px 20px 48px;background:#FDEFE3}
    @media (max-width:860px){
      .fc-nav{height:68px;padding:0 16px}
      .fc-logo img{height:48px}.fc-logo span{font-size:19px}
      .fc-links{display:none}
      .fc-search{width:40px;padding:0;justify-content:center}.fc-search .t{display:none}
      .fc-prof{margin-left:10px}
      .fc-burger{display:flex}
      .fc-mobile{display:block;position:absolute;top:68px;left:12px;right:12px;background:#fff;border-radius:18px;box-shadow:0 16px 50px rgba(0,0,0,.18);padding:8px;z-index:70}
      .fc-hero{padding-top:20px}
      .fc-hl,.fc-hr{display:none}
      .fc-ph{font-size:13px;left:54px;right:12px;white-space:nowrap;overflow:hidden}.fc-ph span{overflow:hidden;text-overflow:ellipsis}
      .fc-fi h4{white-space:normal}
      .fc-h1{font-size:36px;letter-spacing:-1px}.fc-sub{font-size:16px}
      .fc-card{margin:26px 14px 0;padding:18px 16px 20px;border-radius:24px}
      .fc-ct{font-size:20px}
      .fc-row{flex-direction:column;gap:14px}.fc-div{display:none}
      .fc-ing{height:60px;align-self:stretch;flex:none;width:auto}
      .fc-ban{width:calc(100% - 28px);flex-wrap:wrap;padding:18px 16px;gap:12px;min-height:0;margin-top:30px}
      .fc-bdiv{display:none}.fc-bld{display:none}
      .fc-ban .bt{flex:1;min-width:0}
      .fc-find{width:100%;justify-content:center}
      .fc-feat{grid-template-columns:1fr;gap:20px;margin-top:30px}
      .fc-fi+.fc-fi{border-left:none}.fc-fi{padding:0 8px;justify-content:center;flex-direction:column;text-align:center;gap:8px}
      .fc-pop{padding:0 16px 70px;margin-top:40px}
      .fc-pt{font-size:25px;gap:12px}.fc-pt:before,.fc-pt:after{width:28px}
      .fc-grid{display:flex;overflow-x:auto;gap:12px;scroll-snap-type:x mandatory;padding:6px 2px 14px}
      .fc-cc{flex:0 0 170px;scroll-snap-align:start}
      .fc-res{margin:10px 12px 0;border-radius:24px}
    }
    @keyframes spin{to{transform:rotate(360deg);}}
    @keyframes fadeUp{from{opacity:0;transform:translateY(20px);}to{opacity:1;transform:translateY(0);}}
    @keyframes shimmer{from{background-position:-200% 0;}to{background-position:200% 0;}}
    @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
    *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}
    ::-webkit-scrollbar{width:0;height:0;}
    input::placeholder{color:#9a9a9a;}
    input,textarea,select{font-size:16px!important;}
    a{text-decoration:none;}
    button{-webkit-tap-highlight-color:transparent;touch-action:manipulation;}
    html{-webkit-text-size-adjust:100%;}
    body{overscroll-behavior-y:contain;}
  `;
  const hasResults = !!(error||loadingOptions||loading||dishOptions||recipe||restaurants||showHistory||showFavourites);

  return (

    <div className="fc-wrap" style={{ fontFamily:"'Inter','SF Pro Display',-apple-system,system-ui,sans-serif" }}>
      <style>{css}</style>
      {showCooking&&recipe&&<CookingMode recipe={recipe} onClose={()=>setShowCooking(false)}/>}
      {showShopping&&recipe&&<ShoppingList ingredients={recipe.ingredients.map(i=>scaleIng(i))} onClose={()=>setShowShopping(false)}/>}
      {showShareImage&&recipe&&<ShareImageModal recipe={recipe} image={recipeImage} onClose={()=>setShowShareImage(false)}/>}
      {showSearch&&<RecipeSearchModal onClose={()=>setShowSearch(false)} onSelect={loadSearchResult}/>}
      {showMap&&restaurants&&<MapView restaurants={restaurants} cuisine={cuisine} onClose={()=>setShowMap(false)}/>}
      {subIngredient&&<SubstitutionModal ingredient={subIngredient} cuisine={cuisine} onClose={()=>setSubIngredient(null)}/>}

      {showSignInPrompt&&<div onClick={()=>setShowSignInPrompt(false)} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.55)", zIndex:300, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
        <div onClick={e=>e.stopPropagation()} style={{ background:"#fff", borderRadius:24, padding:"30px 26px 24px", maxWidth:360, width:"100%", textAlign:"center", boxShadow:"0 30px 80px rgba(0,0,0,0.35)" }}>
          <div style={{ fontSize:40, marginBottom:10 }}>❤️</div>
          <h3 style={{ fontSize:21, fontWeight:800, color:"#111", marginBottom:8 }}>Save your favourite recipes</h3>
          <p style={{ fontSize:14, color:"#666", lineHeight:1.6, marginBottom:20 }}>Sign in with Google to save recipes and find them again on any device.</p>
          <button onClick={async()=>{ setPendingSave(true); await handleSignIn(); setShowSignInPrompt(false); }} style={{ width:"100%", padding:"14px", borderRadius:14, border:"1px solid #ddd", background:"#fff", color:"#222", fontSize:15, fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:10 }}>
            <svg width="20" height="20" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>
            Continue with Google
          </button>
          <button onClick={()=>setShowSignInPrompt(false)} style={{ marginTop:12, background:"none", border:"none", color:"#999", fontSize:13, cursor:"pointer" }}>Not now</button>
        </div>
      </div>}

      {navMenu&&<div onClick={()=>setNavMenu(null)} style={{ position:"fixed", inset:0, zIndex:40 }}/>}

      {/* NAVBAR */}
      <div className="fc-nav">
        <button className="fc-logo" onClick={goHome} aria-label="Food Continent home">
          <img src="/img/logo.webp" alt="" style={{ mixBlendMode:"multiply" }}/>
          <span>Food<br/>Continent</span>
        </button>
        <div className="fc-links">
          <div className="fc-nw"><button className="fc-link on" onClick={goHome}>Home</button></div>
          <div className="fc-nw" style={{ zIndex:50 }}>
            <button className="fc-link" onClick={()=>setNavMenu(navMenu==="recipes"?null:"recipes")}>Recipes {Ico.chev()}</button>
            {navMenu==="recipes"&&<div className="fc-menu">
              <button className="fc-mi" onClick={()=>{setNavMenu(null);setShowSearch(true);}}>🔍 Search recipes</button>
              <button className="fc-mi" onClick={()=>{setNavMenu(null);setShowHistory(true);scrollTo("fc-results");}}>🕐 Recent recipes</button>
              <button className="fc-mi" onClick={()=>{setNavMenu(null);setShowFavourites(true);scrollTo("fc-results");}}>❤️ Saved recipes</button>
              <a className="fc-mi" href="/guides">📖 Cuisine guides</a>
            </div>}
          </div>
          <div className="fc-nw" style={{ zIndex:50 }}>
            <button className="fc-link" onClick={()=>setNavMenu(navMenu==="cuisines"?null:"cuisines")}>Cuisines {Ico.chev()}</button>
            {navMenu==="cuisines"&&<div className="fc-menu grid">
              {NAV_CUISINES.map(c=><button key={c} className="fc-mi" onClick={()=>pickCuisine(c)}>{c}</button>)}
            </div>}
          </div>
          <div className="fc-nw"><button className="fc-link" onClick={findNearMe}>Food near me</button></div>
          <div className="fc-nw"><a className="fc-link" href="/about">About</a></div>
        </div>
        <div className="fc-right">
          <div className="fc-nw" style={{ zIndex:50 }}>
            <button className="fc-prof" aria-label="Account" onClick={()=>{ if(user) setNavMenu(navMenu==="profile"?null:"profile"); else handleSignIn(); }}>
              {user?.photoURL?<img src={user.photoURL} alt="" referrerPolicy="no-referrer"/>:Ico.user()}
            </button>
            {navMenu==="profile"&&user&&<div className="fc-menu rt">
              <div style={{ padding:"8px 14px 6px", fontSize:12, color:"#888" }}>{user.displayName||user.email}</div>
              <button className="fc-mi" onClick={()=>{setNavMenu(null);setShowFavourites(true);scrollTo("fc-results");}}>❤️ Saved recipes</button>
              <button className="fc-mi" onClick={()=>{setNavMenu(null);handleSignOut();}}>Sign out</button>
            </div>}
          </div>
          <button className="fc-burger" aria-label="Menu" onClick={()=>setNavMenu(navMenu==="mobile"?null:"mobile")}>{Ico.burger()}</button>
        </div>
        {navMenu==="mobile"&&<div className="fc-mobile">
          <button className="fc-mi" onClick={goHome}>🏠 Home</button>
          <button className="fc-mi" onClick={()=>{setNavMenu(null);setShowSearch(true);}}>🔍 Search recipes</button>
          <button className="fc-mi" onClick={()=>{setNavMenu(null);setShowHistory(true);scrollTo("fc-results");}}>🕐 Recent recipes</button>
          <button className="fc-mi" onClick={()=>{setNavMenu(null);setShowFavourites(true);scrollTo("fc-results");}}>❤️ Saved recipes</button>
          <button className="fc-mi" onClick={()=>{setNavMenu(null);scrollTo("fc-popular");}}>🌍 Cuisines</button>
          <button className="fc-mi" onClick={findNearMe}>📍 Food near me</button>
          <a className="fc-mi" href="/guides">📖 Cuisine guides</a>
          <a className="fc-mi" href="/about">ℹ️ About</a>
          {user&&<button className="fc-mi" onClick={()=>{setNavMenu(null);handleSignOut();}}>Sign out</button>}
        </div>}
      </div>

      {/* HERO */}
      <div className="fc-hero">
        <img className="fc-hl" src="/img/hero-left.webp" alt="" />
        <img className="fc-hr" src="/img/hero-right.webp" alt="" />
        <h1 className="fc-h1">What would you like<br/>to <span className="fc-eat">eat<svg viewBox="0 0 120 16" preserveAspectRatio="none"><path d="M2 11C28 3 70 2 118 6" fill="none" stroke="#FF6A00" strokeWidth="4" strokeLinecap="round"/></svg></span> today?</h1>
        <p className="fc-sub">Search any food or dish. Find where to get it near you, or learn how to cook it yourself.</p>

        <div className="fc-qs">
          <span className="fc-qsi">{Ico.search?Ico.search(22):"🔍"}</span>
          <input value={foodQuery} maxLength={60} onChange={e=>setFoodQuery(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")searchFood();}} placeholder="Search a food, e.g. ramen, tacos, biryani…" aria-label="What are you craving?"/>
          <button onClick={()=>searchFood()} disabled={loading||loadingOptions||!foodQuery.trim()}>Search</button>
        </div>
        <div className="fc-sugs">{["Ramen","Tacos","Pizza","Biryani","Sushi","Burgers"].map(s=><button key={s} onClick={()=>searchFood(s)}>{s}</button>)}</div>
        <div className="fc-cookrow"><button className={"fc-cookbtn"+(showKit?" on":"")} onClick={()=>{ const n=!showKit; setShowKit(n); if(n) setTimeout(()=>{const e=document.getElementById("fc-create"); if(e) e.scrollIntoView({behavior:"smooth",block:"start"});},80); }}>{Ico.hat(20)} {showKit?"Hide cooking options":"I want to cook"}</button></div>
      </div>

      {/* MAKE A RECIPE WITH WHAT YOU HAVE */}
      {showKit && (
      <div className="fc-kit" id="fc-create">
        <h3>What's in your kitchen?</h3>
        <p>Tap the ingredients you have and we'll turn them into a recipe.</p>
        <div className="fc-kchips">
          {PANTRY.map(n=>{ const on=parseIng().some(x=>x.toLowerCase()===n.toLowerCase()); return <button key={n} className={on?"on":""} onClick={()=>{ const cur=parseIng(); const next=on?cur.filter(x=>x.toLowerCase()!==n.toLowerCase()):[...cur,n]; setIngText(next.join(", ")); }}>{on?"✓ ":"+ "}{n}</button>; })}
        </div>
        <div className="fc-kadd">
          <input value={ingText} onChange={e=>setIngText(e.target.value)} onKeyDown={e=>{if(e.key==="Enter")onGenerate();}} placeholder="Or type your own: chicken, rice, garlic…" aria-label="Ingredients you have"/>
        </div>
        <button className="fc-kgo" onClick={onGenerate} disabled={loading||loadingOptions||parseIng().length===0}>{Ico.sparkles(18)} Make a recipe with these {Ico.arrow(17)}</button>
      </div>
      )}

      {/* FEATURES */}
      <div className="fc-feat">
        <div className="fc-fi"><span className="ic">{Ico.globe(58)}</span><div><h4>Explore 40+ Cuisines</h4><p>From Italian to Japanese,<br/>find your favorite.</p></div></div>
        <div className="fc-fi"><span className="ic">{Ico.forkknife(58)}</span><div><h4>Find Any Dish Nearby</h4><p>Search a dish and see who serves it.</p></div></div>
      </div>

      {/* POPULAR CUISINES */}
      <div className="fc-pop" id="fc-popular">
        <svg className="fc-wave" viewBox="0 0 1200 90" preserveAspectRatio="none"><path d="M0 62C200 12 420 4 640 38S1040 88 1200 26V90H0z" fill="#FDEFE3"/></svg>
        <div style={{ position:"relative", zIndex:1 }}>
          <h2 className="fc-pt">Popular Cuisines</h2>
          <div className="fc-grid">
            {POPULAR.map(c=><button key={c.v} className="fc-cc" onClick={()=>pickAndGo(c.v)} aria-label={"Find "+c.v+" recipes"}><img src={c.img} alt={c.v}/></button>)}
          </div>
          <button className="fc-ex" onClick={()=>setShowAllCuisines(!showAllCuisines)}>{showAllCuisines?"Hide cuisines":"Explore All Cuisines"} {Ico.arrow(18)}</button>
          {showAllCuisines&&<div className="fc-all">
            {[...new Set(ALL_CUISINES.map(c=>c.value))].map(v=><button key={v} className={"fc-chip"+(cuisine===v?" on":"")} onClick={()=>pickAndGo(v)}>{ALL_CUISINES.find(c=>c.value===v).label}</button>)}
          </div>}
        </div>
      </div>

      {/* RESULTS */}
      {hasResults&&<div className="fc-res" id="fc-results" ref={resultsRef}>
        {(loading||loadingOptions)&&<div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:12, padding:"26px 0", color:"rgba(0,0,0,0.72)", fontSize:14 }}>
          <span style={{ width:18, height:18, borderRadius:"50%", border:"2px solid #E8DDD5", borderTopColor:"#FF6A00", animation:"spin 0.8s linear infinite", display:"inline-block" }}/>{loadingOptions?"🍽️ Finding dishes for you…":"✨ Generating your recipe…"}
        </div>}
        {error&&<div style={{ background:"rgba(255,80,80,0.08)", border:"1px solid rgba(255,80,80,0.25)", borderRadius:10, padding:"10px 14px", marginBottom:14, fontSize:13, color:"#ff6b6b" }}>⚠️ {error}</div>}

        {/* History */}
        <div style={{ display:"flex", gap:8, marginBottom:12 }}>
          {history.length>0&&!recipe&&<button onClick={()=>setShowHistory(!showHistory)} style={{ flex:1, padding:"11px", borderRadius:12, border:"1px solid rgba(0,0,0,0.06)", background:"rgba(0,0,0,0.03)", color:"rgba(0,0,0,0.48)", fontSize:12, cursor:"pointer", minHeight:44 }}>🕐 Recent ({history.length})</button>}
          {favourites.length>0&&!recipe&&<button onClick={()=>setShowFavourites(!showFavourites)} style={{ flex:1, padding:"11px", borderRadius:12, border:"1px solid rgba(255,122,0,0.2)", background:"rgba(255,122,0,0.05)", color:"rgba(255,122,0,0.7)", fontSize:12, cursor:"pointer", minHeight:44 }}>❤️ Saved ({favourites.length})</button>}
        </div>
        {showHistory&&<div style={{ background:"#FFFFFF", borderRadius:14, border:"1px solid rgba(0,0,0,0.05)", overflow:"hidden", marginBottom:14 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"12px 16px", borderBottom:"1px solid rgba(0,0,0,0.05)" }}><p style={{ fontSize:14, fontWeight:700, color:"#1a1a1a" }}>🕐 Recent recipes</p><button onClick={()=>setShowHistory(false)} style={{ background:"transparent", border:"none", color:"#888", fontSize:16, cursor:"pointer" }}>✕</button></div>{history.length===0&&<p style={{ padding:"18px 16px", color:"rgba(0,0,0,0.48)", fontSize:13, textAlign:"center" }}>No recent recipes yet.</p>}
          {history.map((h,i)=><div key={i} onClick={()=>{setRecipe(h);setServings(h.servings||4);setShowHistory(false);if(h.calories)setNutrition({calories:h.calories,protein:h.protein,carbs:h.carbs,fat:h.fat});}} style={{ padding:"12px 16px", borderBottom:i<history.length-1?"1px solid rgba(0,0,0,0.035)":"none", cursor:"pointer", display:"flex", justifyContent:"space-between", alignItems:"center", minHeight:56 }}>
            <div><p style={{ fontSize:13, fontWeight:600, color:"#1a1a1a", marginBottom:2 }}>{h.name}</p><p style={{ fontSize:11, color:"rgba(0,0,0,0.42)" }}>{h.cuisine} · {h.time} min</p></div>
            <span style={{ color:"rgba(0,0,0,0.35)", fontSize:18 }}>→</span>
          </div>)}
        </div>}

        {/* Favourites Panel */}
        {showFavourites && (
          <div style={{ background:"#FFFFFF", borderRadius:16, border:"1px solid rgba(0,0,0,0.09)", overflow:"hidden", marginBottom:16, animation:"fadeUp 0.3s ease" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"14px 16px", borderBottom:"1px solid rgba(0,0,0,0.05)" }}>
              <p style={{ fontSize:14, fontWeight:700, color:"#1a1a1a" }}>❤️ Saved Recipes ({favourites.length})</p>
              <button onClick={()=>setShowFavourites(false)} style={{ background:"transparent", border:"none", color:"#888", fontSize:16, cursor:"pointer" }}>✕</button>
            </div>
            {favourites.length === 0 ? (
              <p style={{ padding:"20px 16px", color:"rgba(0,0,0,0.42)", fontSize:13, textAlign:"center" }}>No saved recipes yet. Tap ❤️ on a recipe to save it!</p>
            ) : favourites.map((fav, i) => (
              <div key={i} onClick={() => { setRecipe(fav); setRecipeImage(fav.image||null); setServings(fav.servings||4); setShowFavourites(false); setMadeThis(false); setUserRating(null); }} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 16px", borderBottom:i<favourites.length-1?"1px solid rgba(0,0,0,0.035)":"none", cursor:"pointer" }}>
                <div style={{ width:52, height:52, borderRadius:10, overflow:"hidden", background:"#F6EEE8", flexShrink:0 }}>
                  {fav.image ? <img src={fav.image} alt={fav.name} style={{ width:"100%", height:"100%", objectFit:"cover" }}/> : <div style={{ width:"100%", height:"100%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:24 }}>🍽️</div>}
                </div>
                <div style={{ flex:1 }}>
                  <p style={{ fontSize:13, fontWeight:600, color:"#1a1a1a", marginBottom:2 }}>{fav.name}</p>
                  <p style={{ fontSize:11, color:"rgba(0,0,0,0.42)" }}>{fav.cuisine} · ⏱ {fav.time} min</p>
                </div>
                <button onClick={e => { e.stopPropagation(); const next = favourites.filter((_,j)=>j!==i); setFavourites(next); save("favourites",next); }} style={{ background:"transparent", border:"none", color:"rgba(0,0,0,0.35)", fontSize:18, cursor:"pointer", padding:"0 4px" }}>×</button>
              </div>
            ))}
          </div>
        )}

        {/* DISH OPTIONS GRID */}
        {foodTerm&&!recipe&&<div className="fc-tabs"><button className={resTab==="eat"?"on":""} onClick={()=>setResTab("eat")}>📍 Where to get "{foodTerm}"</button><button className={resTab==="cook"?"on":""} onClick={()=>setResTab("cook")}>🍳 Cook "{foodTerm}" at home</button></div>}
        {dishOptions && !recipe && (!foodTerm||resTab==="cook") && (
          <div style={{ animation:"fadeUp 0.5s ease", marginBottom:16 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
              <p style={{ fontSize:13, fontWeight:700, color:textPrimary }}>Pick a dish you like 👇</p>
              <button onClick={()=>{ setDishOptions(null); setOptionImages({}); }} style={{ background:"transparent", border:"1px solid rgba(0,0,0,0.1)", borderRadius:20, padding:"5px 12px", color:"rgba(0,0,0,0.42)", fontSize:11, cursor:"pointer" }}>✕ Clear</button>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(2, 1fr)", gap:10 }}>
              {dishOptions.map((dish, i) => (
                <div key={i} onClick={async () => {
                  setDishOptions(null);
                  setRecipeImage(optionImages[dish.name] || null);
                  await generateRecipe(`Generate a full authentic${cuisine ? ` ${cuisine}` : ""} recipe for "${dish.name}".${mealStyle ? ` Must be ${mealStyle}.` : ""}${language!=="English" ? ` Translate the entire recipe into ${language}.` : ""}`);
                }} style={{ borderRadius:16, overflow:"hidden", border:"1px solid "+cardBorder, background:cardBg, cursor:"pointer", transition:"all 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.border="1px solid rgba(255,122,0,0.5)"}
                onMouseLeave={e => e.currentTarget.style.border="1px solid "+cardBorder}>
                  {/* Dish image */}
                  <div style={{ height:110, background:"#F6EEE8", position:"relative", overflow:"hidden" }}>
                    {optionImages[dish.name]
                      ? <img src={optionImages[dish.name]} alt={dish.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} onError={e=>e.currentTarget.style.display="none"}/>
                      : <div style={{ width:"100%", height:"100%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:36, background:"linear-gradient(90deg,#F6EEE8 25%,#EFE5DD 50%,#F6EEE8 75%)", backgroundSize:"200% 100%", animation:"shimmer 1.5s infinite" }}>{dish.emoji||"🍽️"}</div>}
                    <div style={{ position:"absolute", inset:0, background:"linear-gradient(180deg,transparent 50%,rgba(0,0,0,0.7) 100%)" }}/>
                    <div style={{ position:"absolute", bottom:6, left:8, right:8 }}>
                      <p style={{ fontSize:12, fontWeight:700, color:"#fff", marginBottom:2, lineHeight:1.3 }}>{dish.name}</p>
                    </div>
                  </div>
                  {/* Dish info */}
                  <div style={{ padding:"10px 12px" }}>
                    <p style={{ fontSize:10, color:textSecondary, lineHeight:1.4, marginBottom:8 }}>{dish.description}</p>
                    <div style={{ display:"flex", gap:6 }}>
                      <span style={{ background:"rgba(255,122,0,0.1)", border:"1px solid rgba(255,122,0,0.2)", borderRadius:20, padding:"2px 8px", fontSize:10, color:"#D95A00", fontWeight:600 }}>⏱ {dish.time}m</span>
                      <span style={{ background:"rgba(255,122,0,0.1)", border:"1px solid rgba(255,122,0,0.2)", borderRadius:20, padding:"2px 8px", fontSize:10, color:"#D95A00", fontWeight:600 }}>{dish.difficulty}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* RECIPE CARD */}
        {recipe&&<div style={{ animation:"fadeUp 0.5s ease", borderRadius:20, overflow:"hidden", border:"1px solid rgba(0,0,0,0.09)", background:"#FFFFFF", boxShadow:"0 18px 50px rgba(150,70,0,0.12)", marginBottom:16 }}>
          <div style={{ position:"relative", height:260, background:"#F6EEE8" }}>
            {imageLoading&&<div style={{ position:"absolute", inset:0, background:"linear-gradient(90deg,#F6EEE8 25%,#EFE5DD 50%,#F6EEE8 75%)", backgroundSize:"200% 100%", animation:"shimmer 1.5s infinite" }}/>}
            {recipeImage&&<img src={recipeImage} alt={recipe.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} onError={()=>setRecipeImage(null)}/>}
            {!imageLoading&&!recipeImage&&<div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:64 }}>🍽️</div>}
            <div style={{ position:"absolute", inset:0, background:"linear-gradient(180deg,transparent 40%,#FFFFFF 100%)" }}/>
            <div style={{ position:"absolute", top:14, right:14, display:"flex", gap:8 }}>
              <button onClick={()=>setShowShareImage(true)} style={{ background:"rgba(0,0,0,0.6)", backdropFilter:"blur(10px)", border:"1px solid rgba(0,0,0,0.12)", borderRadius:20, padding:"0 12px", height:36, color:"#fff", fontSize:12, fontWeight:600, cursor:"pointer", minWidth:44 }}>🖼️</button>
  <button onClick={shareRecipe} style={{ background:"rgba(0,0,0,0.6)", backdropFilter:"blur(10px)", border:"1px solid rgba(0,0,0,0.12)", borderRadius:20, padding:"0 12px", height:36, color:"#fff", fontSize:12, fontWeight:600, cursor:"pointer" }}>{shareMsg||"📤 Share"}</button>
              <button onClick={printRecipe} style={{ background:"rgba(0,0,0,0.6)", backdropFilter:"blur(10px)", border:"1px solid rgba(0,0,0,0.12)", borderRadius:20, padding:"0 12px", height:36, color:"#fff", fontSize:12, fontWeight:600, cursor:"pointer" }}>🖨️</button>
            </div>
          </div>
          <div style={{ padding:"20px 20px 24px" }}>
            <h2 style={{ fontSize:22, fontWeight:800, marginBottom:6, letterSpacing:"-0.3px", color:textPrimary }}>{recipe.name}</h2>
            <p style={{ fontSize:13, color:textSecondary, marginBottom:16, lineHeight:1.6 }}>{recipe.description}</p>
            <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap" }}>
              {[{icon:"⏱",label:`${recipe.time} min`},{icon:"📊",label:recipe.difficulty},{icon:"👥",label:`${servings} servings`}].map((s,i)=><div key={i} style={{ background:"rgba(255,122,0,0.08)", border:"1px solid rgba(255,122,0,0.2)", borderRadius:20, padding:"5px 12px", fontSize:12, color:"#D95A00", fontWeight:600, display:"flex", alignItems:"center", gap:5 }}>{s.icon} {s.label}</div>)}
            </div>
            {nutrition&&<div style={{ display:"grid", gridTemplateColumns:"repeat(4,minmax(0,1fr))", gap:6, marginBottom:16 }}>
              {[{label:"Calories",val:Math.round(nutrition.calories*(servings/(recipe.servings||4))),unit:""},{label:"Protein",val:Math.round(nutrition.protein*(servings/(recipe.servings||4))),unit:"g"},{label:"Carbs",val:Math.round(nutrition.carbs*(servings/(recipe.servings||4))),unit:"g"},{label:"Fat",val:Math.round(nutrition.fat*(servings/(recipe.servings||4))),unit:"g"}].map((n,i)=><div key={i} style={{ background:"rgba(0,0,0,0.03)", border:"1px solid rgba(0,0,0,0.05)", borderRadius:12, padding:"10px 8px", textAlign:"center" }}>
                <p style={{ fontSize:15, fontWeight:800, color:"#1a1a1a" }}>{n.val}{n.unit}</p>
                <p style={{ fontSize:10, color:"rgba(0,0,0,0.42)", marginTop:2 }}>{n.label}</p>
              </div>)}
            </div>}
            <div style={{ display:"flex", alignItems:"center", gap:12, background:"rgba(0,0,0,0.03)", borderRadius:12, padding:"12px 16px", marginBottom:16 }}>
              <span style={{ fontSize:12, color:"rgba(0,0,0,0.52)", flex:1 }}>Adjust servings</span>
              <button onClick={()=>setServings(Math.max(1,servings-1))} style={{ width:36, height:36, borderRadius:"50%", border:"1px solid rgba(0,0,0,0.1)", background:"rgba(0,0,0,0.04)", color:"#1a1a1a", fontSize:18, cursor:"pointer" }}>−</button>
              <span style={{ fontSize:15, fontWeight:700, color:"#FF6A00", minWidth:24, textAlign:"center" }}>{servings}</span>
              <button onClick={()=>setServings(servings+1)} style={{ width:36, height:36, borderRadius:"50%", border:"1px solid rgba(0,0,0,0.1)", background:"rgba(0,0,0,0.04)", color:"#1a1a1a", fontSize:18, cursor:"pointer" }}>+</button>
            </div>
            <div style={{ background:"rgba(0,0,0,0.03)", borderRadius:14, padding:"16px", marginBottom:16 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
                <p style={{ fontSize:10, fontWeight:700, color:"rgba(255,122,0,0.8)", textTransform:"uppercase", letterSpacing:1.5 }}>Ingredients</p>
                <button onClick={()=>setShowShopping(true)} style={{ background:"rgba(255,122,0,0.1)", border:"1px solid rgba(255,122,0,0.25)", borderRadius:20, padding:"4px 10px", color:"#FF6A00", fontSize:10, fontWeight:700, cursor:"pointer", minHeight:28 }}>🛒 List</button>
              </div>
              {recipe.ingredients.map((ing,i)=><div key={i} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:8, padding:"8px 0", borderBottom:i<recipe.ingredients.length-1?"1px solid rgba(0,0,0,0.035)":"none", minHeight:36 }}>
                <div style={{ display:"flex", alignItems:"center", gap:10, flex:1 }}>
                  <span style={{ width:5, height:5, borderRadius:"50%", background:"#FF6A00", flexShrink:0 }}/>
                  <span style={{ fontSize:13, color:darkMode?"rgba(0,0,0,0.75)":"rgba(0,0,0,0.75)" }}>{scaleIng(ing)}</span>
                </div>
                <div style={{ display:"flex", gap:5, flexShrink:0 }}>
                  <button onClick={()=>setSubIngredient(ing.replace(/[\d\/\s]*(cup|tbsp|tsp|g|kg|oz|lb|ml|l|clove|piece|slice)s?\s*/gi,"").trim())} style={{ background:"rgba(0,0,0,0.035)", border:"1px solid rgba(0,0,0,0.09)", borderRadius:20, padding:"3px 8px", color:"rgba(0,0,0,0.42)", fontSize:10, cursor:"pointer", whiteSpace:"nowrap" }}>Sub?</button>
                  <a href={getAmazonLink(ing)} target="_blank" rel="noopener noreferrer" style={{ background:"rgba(255,153,0,0.1)", border:"1px solid rgba(255,153,0,0.3)", borderRadius:20, padding:"3px 8px", color:"#FF9900", fontSize:10, fontWeight:700, whiteSpace:"nowrap", textDecoration:"none", display:"flex", alignItems:"center" }}>🛒</a>
                </div>
              </div>)}
            </div>
            <div style={{ marginBottom:16 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
                <p style={{ fontSize:10, fontWeight:700, color:"rgba(255,122,0,0.8)", textTransform:"uppercase", letterSpacing:1.5 }}>Instructions</p>
                <button onClick={()=>setShowCooking(true)} style={{ background:"linear-gradient(135deg,rgba(255,122,0,0.15),rgba(255,200,87,0.1))", border:"1px solid rgba(255,122,0,0.3)", borderRadius:20, padding:"5px 12px", color:"#FF6A00", fontSize:11, fontWeight:700, cursor:"pointer", minHeight:28 }}>👨‍🍳 Cook Mode</button>
              </div>
              {recipe.steps.map((step,i)=><div key={i} style={{ display:"flex", gap:12, marginBottom:14, alignItems:"flex-start" }}>
                <div style={{ minWidth:26, height:26, borderRadius:"50%", background:"linear-gradient(135deg,#FF6A00,#FF8A1F)", color:"#fff", fontWeight:800, fontSize:11, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>{i+1}</div>
                <div style={{ flex:1 }}>
                  <p style={{ fontSize:13, color:darkMode?"rgba(0,0,0,0.72)":"rgba(0,0,0,0.7)", lineHeight:1.65, marginBottom:recipe.stepTimes?.[i]>0?6:0 }}>{step}</p>
                  {recipe.stepTimes?.[i]>0&&<Timer seconds={recipe.stepTimes[i]}/>}
                </div>
              </div>)}
            </div>
            {recipe.tip&&<div style={{ background:"linear-gradient(135deg,rgba(255,122,0,0.08),rgba(255,200,87,0.06))", border:"1px solid rgba(255,122,0,0.2)", borderRadius:12, padding:"12px 14px", marginBottom:16 }}><span style={{ fontWeight:700, color:"#FF6A00", fontSize:12 }}>👨‍🍳 Chef's Tip  </span><span style={{ fontSize:12, color:"rgba(0,0,0,0.62)", lineHeight:1.6 }}>{recipe.tip}</span></div>}

            {/* Grocery Delivery Integration */}
            <div style={{ background:"rgba(0,0,0,0.03)", borderRadius:14, padding:"16px", marginBottom:16, border:"1px solid rgba(0,0,0,0.05)" }}>
              <p style={{ fontSize:10, fontWeight:700, color:"rgba(0,0,0,0.42)", textTransform:"uppercase", letterSpacing:1.5, marginBottom:12 }}>🛒 Order All Ingredients</p>
              <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                <a href={`https://www.instacart.com/store/s?k=${encodeURIComponent(recipe.name + " ingredients")}`} target="_blank" rel="noopener noreferrer" style={{ flex:1, minWidth:120, display:"flex", alignItems:"center", justifyContent:"center", gap:6, background:"rgba(0,168,0,0.1)", border:"1px solid rgba(0,168,0,0.3)", borderRadius:12, padding:"11px 8px", color:"#00a800", fontSize:12, fontWeight:700, minHeight:44 }}>🟢 Instacart</a>
                <a href={`https://www.amazon.com/s?k=${encodeURIComponent(recipe.name + " ingredients fresh")}&i=amazonfresh&tag=foodcontinent-20`} target="_blank" rel="noopener noreferrer" style={{ flex:1, minWidth:120, display:"flex", alignItems:"center", justifyContent:"center", gap:6, background:"rgba(255,153,0,0.1)", border:"1px solid rgba(255,153,0,0.3)", borderRadius:12, padding:"11px 8px", color:"#FF9900", fontSize:12, fontWeight:700, minHeight:44 }}>📦 Amazon Fresh</a>
                <a href={`https://www.walmart.com/search?q=${encodeURIComponent(recipe.name + " ingredients")}`} target="_blank" rel="noopener noreferrer" style={{ flex:1, minWidth:120, display:"flex", alignItems:"center", justifyContent:"center", gap:6, background:"rgba(0,76,145,0.1)", border:"1px solid rgba(0,76,145,0.3)", borderRadius:12, padding:"11px 8px", color:"#0076BE", fontSize:12, fontWeight:700, minHeight:44 }}>🔵 Walmart</a>
              </div>
            </div>

            {/* HelloFresh Meal Kit */}
            <a href="https://www.hellofresh.com/?c=foodcontinent&utm_source=foodcontinent&utm_medium=referral" target="_blank" rel="noopener noreferrer sponsored" style={{ display:"flex", alignItems:"center", gap:12, background:"linear-gradient(135deg,rgba(60,184,120,0.1),rgba(60,184,120,0.05))", border:"1px solid rgba(60,184,120,0.3)", borderRadius:14, padding:"14px 16px", marginBottom:16, textDecoration:"none" }}>
              <div style={{ fontSize:32, flexShrink:0 }}>🥗</div>
              <div style={{ flex:1 }}>
                <p style={{ fontSize:13, fontWeight:700, color:"#3CB878", marginBottom:3 }}>Get ingredients delivered as a meal kit</p>
                <p style={{ fontSize:11, color:"rgba(0,0,0,0.52)", lineHeight:1.5 }}>HelloFresh delivers pre-measured ingredients straight to your door. First box from $5.99/meal.</p>
              </div>
              <div style={{ background:"#3CB878", borderRadius:20, padding:"6px 12px", flexShrink:0 }}>
                <p style={{ fontSize:11, fontWeight:800, color:"#fff", whiteSpace:"nowrap" }}>Try Now →</p>
              </div>
            </a>

            {/* Sponsored Recipe Banner */}
            <div style={{ background:"rgba(255,122,0,0.05)", border:"1px solid rgba(255,122,0,0.15)", borderRadius:14, padding:"14px 16px", marginBottom:16 }}>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:8 }}>
                <span style={{ fontSize:10, fontWeight:700, color:"rgba(255,122,0,0.5)", textTransform:"uppercase", letterSpacing:1, background:"rgba(255,122,0,0.1)", borderRadius:20, padding:"2px 8px" }}>Sponsored</span>
              </div>
              <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                <div style={{ fontSize:28 }}>🫒</div>
                <div style={{ flex:1 }}>
                  <p style={{ fontSize:13, fontWeight:600, color:"#1a1a1a", marginBottom:2 }}>Elevate your cooking with premium olive oil</p>
                  <p style={{ fontSize:11, color:"rgba(0,0,0,0.48)" }}>Used by professional chefs worldwide</p>
                </div>
                <a href={`https://www.amazon.com/s?k=premium+olive+oil+cooking&tag=foodcontinent-20`} target="_blank" rel="noopener noreferrer" style={{ background:"rgba(255,122,0,0.15)", border:"1px solid rgba(255,122,0,0.3)", borderRadius:20, padding:"6px 12px", color:"#FF6A00", fontSize:11, fontWeight:700, textDecoration:"none", flexShrink:0, whiteSpace:"nowrap" }}>Shop →</a>
              </div>
            </div>
            <a href={`https://www.youtube.com/results?search_query=how+to+make+${encodeURIComponent(recipe.name)}`} target="_blank" rel="noopener noreferrer" style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:8, background:"rgba(255,0,0,0.08)", border:"1px solid rgba(255,0,0,0.2)", borderRadius:12, padding:"12px", color:"#ff4444", fontSize:13, fontWeight:700, marginBottom:14, minHeight:48 }}>▶️ Watch on YouTube</a>
            <div style={{ display:"flex", gap:8, marginBottom:14 }}>
              <p style={{ fontSize:12, color:"rgba(0,0,0,0.42)", flex:1, alignSelf:"center" }}>Was this good?</p>
              <button onClick={()=>regenerate("up")} style={{ background:feedback==="up"?"rgba(52,211,153,0.15)":"rgba(0,0,0,0.04)", border:"1px solid "+(feedback==="up"?"rgba(52,211,153,0.4)":"rgba(0,0,0,0.1)"), borderRadius:20, padding:"6px 16px", color:feedback==="up"?"#34d399":"#888", fontSize:13, cursor:"pointer", fontWeight:600, minHeight:36 }}>👍</button>
              <button onClick={()=>regenerate("down")} style={{ background:feedback==="down"?"rgba(255,80,80,0.1)":"rgba(0,0,0,0.04)", border:"1px solid "+(feedback==="down"?"rgba(255,80,80,0.3)":"rgba(0,0,0,0.1)"), borderRadius:20, padding:"6px 16px", color:feedback==="down"?"#ff6b6b":"#888", fontSize:13, cursor:"pointer", fontWeight:600, minHeight:36 }}>👎 Try Another</button>
            </div>
            {/* Star Rating */}
            <div style={{ background:"rgba(0,0,0,0.03)", borderRadius:12, padding:"14px 16px", marginBottom:14 }}>
              <p style={{ fontSize:11, color:"rgba(0,0,0,0.52)", marginBottom:10, textAlign:"center" }}>Rate this recipe</p>
              <div style={{ display:"flex", justifyContent:"center", gap:8 }}>
                {[1,2,3,4,5].map(star => <button key={star} onClick={()=>setUserRating(star)} style={{ background:"transparent", border:"none", fontSize:28, cursor:"pointer", opacity:userRating&&star<=userRating?1:0.3, transition:"all 0.15s", transform:userRating&&star<=userRating?"scale(1.2)":"scale(1)" }}>⭐</button>)}
              </div>
              {userRating && <p style={{ fontSize:12, color:"#D95A00", textAlign:"center", marginTop:8, fontWeight:600 }}>{["","Needs work 😕","Could be better 😐","Pretty good 👍","Really good! 😊","Amazing! 🤩"][userRating]}</p>}
            </div>

            {/* Save Recipe Button */}
            <button onClick={(e)=>{ e.preventDefault(); e.stopPropagation(); toggleFav(); }} style={{ width:"100%", padding:"16px", borderRadius:12, border:"2px solid "+(isFav?"#FF6A00":"rgba(0,0,0,0.14)"), background:isFav?"rgba(255,122,0,0.15)":"rgba(0,0,0,0.04)", color:isFav?"#FF6A00":"rgba(0,0,0,0.72)", fontSize:14, fontWeight:700, cursor:"pointer", minHeight:52, marginBottom:10, transition:"all 0.2s", display:"flex", alignItems:"center", justifyContent:"center", gap:8, position:"relative", zIndex:10, pointerEvents:"all" }}>
              {isFav ? "❤️ Recipe Saved!" : "🤍 Save Recipe"}
            </button>

            {/* Made This Button */}
            <button onClick={()=>setMadeThis(!madThis)} style={{ width:"100%", padding:"13px", borderRadius:12, border:"1px solid "+(madThis?"rgba(52,211,153,0.5)":"rgba(0,0,0,0.09)"), background:madThis?"rgba(52,211,153,0.1)":"rgba(0,0,0,0.03)", color:madThis?"#34d399":"rgba(0,0,0,0.52)", fontSize:13, fontWeight:700, cursor:"pointer", minHeight:48, marginBottom:10, transition:"all 0.2s" }}>
              {madThis?"✅ Made This! Great choice 🍳":"👨‍🍳 I Made This!"}
            </button>

            <div style={{ display:"flex", gap:8 }}>
              <button onClick={()=>{ setRecipe(null); setRecipeImage(null); generateOptions(); }} style={{ flex:1, padding:"13px", borderRadius:12, border:"1px solid rgba(0,0,0,0.1)", background:"rgba(0,0,0,0.03)", color:"rgba(0,0,0,0.52)", fontSize:13, fontWeight:700, cursor:"pointer", minHeight:48 }}>← Back to Options</button>
              <button onClick={()=>generateOptions()} style={{ flex:1, padding:"13px", borderRadius:12, border:"1px solid rgba(255,122,0,0.25)", background:"transparent", color:"#FF6A00", fontSize:13, fontWeight:700, cursor:"pointer", minHeight:48 }}>🔄 New Options</button>
            </div>
          </div>
        </div>}

        {/* EAT OUT */}
        {restaurants&&(!foodTerm||(resTab==="eat"&&!recipe))&&<div style={{ animation:"fadeUp 0.5s ease" }}>
          <div style={{ background:"#FFF4E0", border:"1px solid #F5DDB0", borderRadius:10, padding:"10px 14px", marginBottom:14, fontSize:12, color:"#8A5A00" }}>
            📍 Real restaurants show your actual location. Tap name to open in Google.
          </div>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
            <p style={{ fontSize:10, fontWeight:700, color:"rgba(0,0,0,0.4)", textTransform:"uppercase", letterSpacing:1.5 }}>🍴 {cuisine||"Nearby"} Restaurants</p>
            <button onClick={()=>setShowMap(true)} style={{ background:"rgba(255,122,0,0.1)", border:"1px solid rgba(255,122,0,0.3)", borderRadius:20, padding:"6px 12px", color:"#FF6A00", fontSize:11, fontWeight:700, cursor:"pointer", minHeight:32 }}>🗺️ Map View</button>
          </div>
          {restaurants.map((r,i)=><div key={i} style={{ background:"#FFFFFF", borderRadius:20, border:"1px solid rgba(0,0,0,0.05)", marginBottom:16, overflow:"hidden", boxShadow:"0 8px 40px rgba(0,0,0,0.4)" }}>
            <div style={{ padding:"18px 18px 14px" }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6 }}>
                <a href={r.mapsUri||(r.placeId?`https://www.google.com/maps/place/?q=place_id:${r.placeId}`:`https://www.google.com/search?q=${encodeURIComponent(r.name+" "+cuisine+" restaurant")}`)} target="_blank" rel="noopener noreferrer" style={{ fontSize:16, fontWeight:800, color:"#1a1a1a", flex:1 }}>
                  {r.name}<span style={{ fontSize:11, color:"rgba(255,122,0,0.7)", fontWeight:600, marginLeft:6 }}>↗</span>
                </a>
                <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:4, marginLeft:8 }}>
                  <span style={{ background:"rgba(255,200,87,0.1)", border:"1px solid rgba(255,200,87,0.25)", borderRadius:20, padding:"2px 9px", fontSize:11, color:"#D95A00", fontWeight:700 }}>{r.priceRange}</span>
                  {r.isReal?<span style={{ background:"rgba(52,211,153,0.1)", border:"1px solid rgba(52,211,153,0.25)", borderRadius:20, padding:"2px 9px", fontSize:9, color:"#34d399", fontWeight:700, textTransform:"uppercase" }}>📍 Real</span>:<span style={{ background:"rgba(0,0,0,0.035)", border:"1px solid rgba(0,0,0,0.09)", borderRadius:20, padding:"2px 9px", fontSize:9, color:"rgba(0,0,0,0.42)", fontWeight:700, textTransform:"uppercase" }}>Suggested</span>}
                </div>
              </div>
              {r.address&&<p style={{ fontSize:11, color:"rgba(255,122,0,0.6)", marginBottom:4 }}>📍 {r.address}</p>}
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:4 }}>
                {r.rating&&<span style={{ fontSize:12, color:"#D95A00", fontWeight:600 }}>⭐ {r.rating}</span>}
                {r.isOpen===true&&<span style={{ fontSize:11, color:"#34d399", fontWeight:600 }}>● Open Now</span>}
                {r.isOpen===false&&<span style={{ fontSize:11, color:"#ef4444", fontWeight:600 }}>● Closed</span>}
              </div>
              <p style={{ fontSize:12, color:"rgba(0,0,0,0.42)", lineHeight:1.5 }}>{r.vibe}</p>
            </div>
            <div style={{ height:1, background:"rgba(0,0,0,0.035)", margin:"0 18px" }}/>
            <DishMenu dishes={r.menu||r.mustOrder||[]} restaurantName={r.name} dishImages={dishImages} cuisine={cuisine}/>
            <div style={{ padding:"0 18px 18px", display:"flex", flexDirection:"column", gap:8 }}>
              <p style={{ fontSize:10, fontWeight:700, color:"rgba(0,0,0,0.4)", textTransform:"uppercase", letterSpacing:1.5 }}>Order Online</p>
              <div style={{ display:"flex", gap:6 }}>
                <a href={`https://www.ubereats.com/search?q=${encodeURIComponent((r.menu||[])[0]+" "+cuisine)}`} target="_blank" rel="noopener noreferrer" aria-label="Order on Uber Eats" title="Uber Eats" style={{ flex:"1 1 0", minWidth:0, width:"33.33%", height:52, boxSizing:"border-box", display:"flex", alignItems:"center", justifyContent:"center", background:"#fff", border:"1px solid #EADFD6", borderRadius:12, padding:0 }}><img src="/img/ubereats.webp" alt="Uber Eats" style={{ height:38, width:38, flex:"0 0 38px", objectFit:"cover", borderRadius:9, display:"block" }}/></a>
                <a href={`https://www.doordash.com/search/store/${encodeURIComponent(cuisine+" "+r.name)}/`} target="_blank" rel="noopener noreferrer" aria-label="Order on DoorDash" title="DoorDash" style={{ flex:"1 1 0", minWidth:0, width:"33.33%", height:52, boxSizing:"border-box", display:"flex", alignItems:"center", justifyContent:"center", background:"#fff", border:"1px solid #EADFD6", borderRadius:12, padding:0 }}><img src="/img/doordash.webp" alt="DoorDash" style={{ height:38, width:38, flex:"0 0 38px", objectFit:"cover", borderRadius:9, display:"block" }}/></a>
                <a href={`https://www.grubhub.com/search?queryText=${encodeURIComponent(cuisine+" "+(r.menu||[])[0])}`} target="_blank" rel="noopener noreferrer" aria-label="Order on Grubhub" title="Grubhub" style={{ flex:"1 1 0", minWidth:0, width:"33.33%", height:52, boxSizing:"border-box", display:"flex", alignItems:"center", justifyContent:"center", background:"#fff", border:"1px solid #EADFD6", borderRadius:12, padding:0 }}><img src="/img/grubhub.webp" alt="Grubhub" style={{ height:38, width:38, flex:"0 0 38px", objectFit:"cover", borderRadius:9, display:"block" }}/></a>
              </div>
              <a href={r.mapsUri||`https://www.google.com/maps/search/${encodeURIComponent(r.searchTip||r.name)}`} target="_blank" rel="noopener noreferrer" style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:8, background:"rgba(0,0,0,0.035)", border:"1px solid rgba(0,0,0,0.09)", borderRadius:12, padding:"10px", color:"rgba(0,0,0,0.52)", fontSize:12, fontWeight:600, minHeight:44 }}>📍 Google Maps</a>
            </div>
          </div>)}
          <button onClick={()=>findRestaurants(true)} style={{ width:"100%", padding:"13px", borderRadius:12, border:"1px solid rgba(255,122,0,0.25)", background:"transparent", color:"#FF6A00", fontSize:13, fontWeight:700, cursor:"pointer", minHeight:48 }}>🔄 Find Different Restaurants</button>
        </div>}
      </div>}

      {/* HOW IT WORKS */}
      <div className="fc-info"><div>
        <h2 style={{ fontSize:18, fontWeight:800, color:"#111", marginBottom:8 }}>How Food Continent works</h2>
        <p style={{ fontSize:13.5, lineHeight:1.8, color:"#666" }}>Type the ingredients you have, or pick a cuisine, and we show you several dishes with photos. Tap one to get a full recipe with ingredients, steps, nutrition and a shopping list. Not in the mood to cook? Tap Find Restaurants Near Me. New to a cuisine? Read our <a href="/guides" style={{ color:"#FF6A00", fontWeight:600 }}>cuisine guides</a>.</p>
      </div></div>

      {/* FOOTER */}
      <div className="fc-foot">
        <p style={{ fontSize:13, fontWeight:700, color:"#777", marginBottom:14 }}>Food Continent</p>
        <div style={{ display:"flex", justifyContent:"center", flexWrap:"wrap", gap:16, marginBottom:16 }}>
          <a href="/guides" style={{ color:"#777", fontSize:12 }}>Guides</a>
          <a href="/about" style={{ color:"#777", fontSize:12 }}>About</a>
          <a href="/contact" style={{ color:"#777", fontSize:12 }}>Contact</a>
          <a href="/privacy" style={{ color:"#777", fontSize:12 }}>Privacy Policy</a>
          <a href="/terms" style={{ color:"#777", fontSize:12 }}>Terms of Service</a>
        </div>
        <p style={{ color:"#999", fontSize:11 }}>© 2026 Food Continent. All rights reserved.</p>
        <p style={{ color:"#aaa", fontSize:10, marginTop:4 }}>Search any food or dish. Find it nearby or cook it at home.</p>
        <p style={{ color:"#b5b5b5", fontSize:9.5, marginTop:6, maxWidth:520, margin:"6px auto 0", lineHeight:1.6 }}>Food Continent participates in affiliate programs including Amazon Associates, HelloFresh, and other programs. We may earn commissions from qualifying purchases and signups at no extra cost to you. Sponsored content is clearly labeled.</p>
      </div>
    </div>
  );
}
