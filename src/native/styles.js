export const CSS = `
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;background:#FEFAF8;overscroll-behavior:none}
.n-app{position:fixed;inset:0;display:flex;flex-direction:column;background:#FEFAF8;color:#1a1a1a;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Segoe UI",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.n-app button{font-family:inherit;cursor:pointer}
.n-app input{font-family:inherit}
.n-scroll{flex:1;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding:0 18px 28px}
.n-top{display:flex;align-items:center;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top,0px)) 18px 8px}
.n-brand{display:flex;align-items:center;gap:8px}
.n-brand img{height:40px;width:auto;display:block}
.n-brand b{font-size:17px;font-weight:800;line-height:1;letter-spacing:-.3px}
.n-h1{font-size:30px;font-weight:800;letter-spacing:-.8px;line-height:1.1;margin:6px 0 14px}
.n-h2{font-size:20px;font-weight:800;letter-spacing:-.4px;margin:26px 0 12px;display:flex;align-items:baseline;justify-content:space-between}
.n-h2 button{background:none;border:none;color:#FF6A00;font-size:14px;font-weight:700;padding:0}
.n-sub{color:#7a7068;font-size:15px;margin:-8px 0 14px;line-height:1.4}
.n-search{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid rgba(0,0,0,.08);border-radius:16px;padding:0 14px;height:50px;box-shadow:0 2px 10px rgba(120,70,20,.05)}
.n-search input{flex:1;border:none;outline:none;background:transparent;font-size:16px;color:#1a1a1a;min-width:0}
.n-search svg{flex-shrink:0;color:#9b8f85;width:21px;height:21px}
.n-go{background:#FF6A00;color:#fff;border:none;border-radius:12px;height:36px;padding:0 14px;font-weight:700;font-size:14px}
.n-chips{display:flex;gap:8px;overflow-x:auto;padding:12px 0 2px;margin:0 -18px;padding-left:18px;padding-right:18px;scrollbar-width:none}
.n-chips::-webkit-scrollbar{display:none}
.n-chip{flex-shrink:0;border:1px solid rgba(0,0,0,.09);background:#fff;color:#2a2420;border-radius:999px;padding:9px 16px;font-size:14px;font-weight:600;white-space:nowrap}
.n-chip.on{background:#FF6A00;border-color:#FF6A00;color:#fff}
.n-chip.sm{padding:6px 12px;font-size:13px}
.n-hero{position:relative;display:block;width:100%;border:none;padding:0;border-radius:22px;overflow:hidden;height:210px;background:#EFE3D8;text-align:left;box-shadow:0 8px 24px rgba(120,60,10,.14)}
.n-hero img,.n-card img.n-ph,.n-row img.n-ph{width:100%;height:100%;object-fit:cover;display:block}
.n-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 35%,rgba(0,0,0,.62) 100%)}
.n-hero .n-cap{position:absolute;left:16px;right:16px;bottom:14px;z-index:2;color:#fff}
.n-hero .n-cap b{display:block;font-size:22px;font-weight:800;letter-spacing:-.4px;line-height:1.15}
.n-hero .n-cap span{font-size:13.5px;opacity:.92;font-weight:600}
.n-tag{position:absolute;top:12px;left:12px;z-index:2;background:rgba(255,255,255,.92);color:#E85D00;font-weight:800;font-size:11.5px;letter-spacing:.6px;text-transform:uppercase;border-radius:999px;padding:5px 10px}
.n-hscroll{display:flex;gap:12px;overflow-x:auto;margin:0 -18px;padding:2px 18px 6px;scroll-snap-type:x proximity;scrollbar-width:none}
.n-hscroll::-webkit-scrollbar{display:none}
.n-card{flex-shrink:0;width:158px;background:#fff;border:1px solid rgba(0,0,0,.06);border-radius:18px;overflow:hidden;text-align:left;padding:0;scroll-snap-align:start;box-shadow:0 2px 10px rgba(120,70,20,.06)}
.n-card .n-im{height:108px;background:#EFE3D8;position:relative}
.n-card .n-tx{padding:10px 12px 12px}
.n-card b{display:block;font-size:14.5px;font-weight:700;line-height:1.25;letter-spacing:-.1px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:36px}
.n-meta{font-size:12.5px;color:#7a7068;margin-top:5px;font-weight:600}
.n-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.n-grid .n-card{width:auto}
.n-row{display:flex;gap:12px;align-items:center;width:100%;background:#fff;border:1px solid rgba(0,0,0,.06);border-radius:18px;padding:10px;text-align:left;margin-bottom:10px;box-shadow:0 2px 10px rgba(120,70,20,.05)}
.n-row .n-th{width:76px;height:76px;border-radius:13px;overflow:hidden;background:#EFE3D8;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:30px}
.n-row .n-bd{flex:1;min-width:0}
.n-row b{display:block;font-size:16px;font-weight:700;letter-spacing:-.2px;line-height:1.25}
.n-row p{margin:3px 0 0;font-size:13px;color:#7a7068;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.n-ico{width:40px;height:40px;border-radius:50%;border:none;background:rgba(0,0,0,.05);display:flex;align-items:center;justify-content:center;color:#1a1a1a;flex-shrink:0}
.n-ico.on{color:#FF6A00;background:#FFF0E3}
.n-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:54px;border-radius:16px;border:none;background:#FF6A00;color:#fff;font-size:17px;font-weight:800;letter-spacing:-.2px;box-shadow:0 6px 18px rgba(255,106,0,.32)}
.n-btn svg{width:20px;height:20px;flex-shrink:0}
.n-dot{display:inline-block;min-width:18px;height:18px;line-height:18px;border-radius:9px;background:#FF6A00;color:#fff;font-size:11px;margin-left:5px;padding:0 5px}
.n-seg button{white-space:nowrap}
.n-btn.ghost{background:#fff;color:#FF6A00;border:1.5px solid #FF6A00;box-shadow:none}
.n-btn.soft{background:#FFF0E3;color:#E85D00;box-shadow:none}
.n-btn.sm{height:42px;font-size:15px;border-radius:13px;box-shadow:none}
.n-btn:active,.n-chip:active,.n-card:active,.n-row:active,.n-hero:active{transform:scale(.98)}
.n-btn,.n-chip,.n-card,.n-row,.n-hero{transition:transform .12s ease}
.n-seg{display:flex;background:rgba(0,0,0,.05);border-radius:14px;padding:3px;gap:3px}
.n-seg button{flex:1;border:none;background:transparent;border-radius:11px;height:38px;font-size:14px;font-weight:700;color:#6b625a}
.n-seg button.on{background:#fff;color:#E85D00;box-shadow:0 1px 6px rgba(0,0,0,.1)}
.n-tabs{display:flex;background:rgba(254,250,248,.94);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border-top:1px solid rgba(0,0,0,.07);padding:7px 6px calc(7px + env(safe-area-inset-bottom,0px))}
.n-tabs button{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;background:none;border:none;color:#8d827a;font-size:11px;font-weight:700;padding:4px 0}
.n-tabs button.on{color:#FF6A00}
.n-tabs svg{width:26px;height:26px}
.n-skel{background:linear-gradient(90deg,#F1E7DE 25%,#F8F0E8 50%,#F1E7DE 75%);background-size:200% 100%;animation:nsk 1.3s infinite;border-radius:14px}
@keyframes nsk{0%{background-position:200% 0}100%{background-position:-200% 0}}
@keyframes nup{from{transform:translateY(100%)}to{transform:none}}
@keyframes nfade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.n-fade{animation:nfade .28s ease both}
.n-sheet{position:fixed;inset:0;z-index:50;background:#FEFAF8;display:flex;flex-direction:column;animation:nup .3s cubic-bezier(.2,.8,.2,1)}
.n-modal{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.45);display:flex;align-items:flex-end}
.n-modal>div{width:100%;background:#FEFAF8;border-radius:24px 24px 0 0;padding:20px 18px calc(22px + env(safe-area-inset-bottom,0px));max-height:80vh;overflow:auto;animation:nup .26s ease}
.n-rhero{position:relative;height:290px;background:#EFE3D8;flex-shrink:0}
.n-rhero img{width:100%;height:100%;object-fit:cover}
.n-rhero .n-bar{position:absolute;top:0;left:0;right:0;display:flex;justify-content:space-between;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 0;z-index:3}
.n-rhero .n-ico{background:rgba(255,255,255,.92);box-shadow:0 2px 10px rgba(0,0,0,.18)}
.n-body{flex:1;overflow-y:auto;margin-top:-24px;background:#FEFAF8;border-radius:24px 24px 0 0;position:relative;padding:20px 18px 120px;z-index:2}
.n-body h1{font-size:26px;font-weight:800;letter-spacing:-.6px;line-height:1.15;margin:0 0 6px}
.n-stats{display:flex;gap:16px;color:#5f564f;font-size:14.5px;font-weight:600;margin:10px 0 14px;flex-wrap:wrap}
.n-stats span{display:flex;align-items:center;gap:6px}
.n-nut{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:16px}
.n-nut div{background:#FFF3E8;border-radius:14px;padding:10px 4px;text-align:center}
.n-nut b{display:block;font-size:18px;font-weight:800}
.n-nut span{font-size:11.5px;color:#7a7068;font-weight:600}
.n-ing{display:flex;align-items:center;gap:12px;padding:13px 2px;border-bottom:1px solid rgba(0,0,0,.06);font-size:16px;line-height:1.35}
.n-ing .n-ck{width:24px;height:24px;border-radius:50%;border:2px solid #d9cfc6;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:#fff}
.n-ing.on .n-ck{background:#FF6A00;border-color:#FF6A00;color:#fff}
.n-ing.on .n-t{text-decoration:line-through;color:#a89d94}
.n-ing .n-t{flex:1}
.n-ing .n-sw{border:none;background:#FFF0E3;color:#E85D00;border-radius:10px;font-size:12px;font-weight:700;padding:6px 9px}
.n-step{display:flex;gap:14px;padding:14px 0;border-bottom:1px solid rgba(0,0,0,.06);font-size:16px;line-height:1.5}
.n-step i{font-style:normal;width:28px;height:28px;border-radius:50%;background:#FF6A00;color:#fff;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px}
.n-dock{position:absolute;left:0;right:0;bottom:0;padding:12px 18px calc(14px + env(safe-area-inset-bottom,0px));background:linear-gradient(180deg,rgba(254,250,248,0),#FEFAF8 28%);z-index:5;display:flex;gap:10px}
.n-stepper{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid rgba(0,0,0,.08);border-radius:14px;padding:4px}
.n-stepper button{width:34px;height:34px;border-radius:10px;border:none;background:#FFF0E3;color:#E85D00;font-size:20px;font-weight:800}
.n-stepper b{min-width:18px;text-align:center}
.n-cook{position:fixed;inset:0;z-index:90;background:#FEFAF8;display:flex;flex-direction:column;padding:calc(12px + env(safe-area-inset-top,0px)) 20px calc(16px + env(safe-area-inset-bottom,0px))}
.n-prog{height:8px;border-radius:99px;background:rgba(0,0,0,.07);overflow:hidden;margin:10px 0 4px}
.n-prog i{display:block;height:100%;background:#FF6A00;border-radius:99px;transition:width .35s ease}
.n-big{font-size:30px;font-weight:800;letter-spacing:-.8px;line-height:1.2;margin:26px 0 0}
.n-timer{background:#fff;border:1px solid rgba(0,0,0,.07);border-radius:22px;padding:16px;text-align:center;margin-top:auto;margin-bottom:14px}
.n-timer .n-clk{font-size:60px;font-weight:800;letter-spacing:-2px;font-variant-numeric:tabular-nums;line-height:1}
.n-timer.done .n-clk{color:#16a34a}
.n-pantry{display:flex;flex-wrap:wrap;gap:9px;margin:4px 0 14px}
.n-chip.ck:before{content:"✓";margin-right:6px;font-weight:800}
.n-empty{text-align:center;color:#8d827a;padding:34px 10px;font-size:15px;line-height:1.5}
.n-empty b{display:block;font-size:18px;color:#1a1a1a;margin-bottom:6px}
.n-deck{position:relative;height:430px;margin:6px 0 14px;touch-action:pan-y}
.n-swipe{position:absolute;inset:0;background:#fff;border-radius:26px;overflow:hidden;box-shadow:0 12px 34px rgba(120,60,10,.2);touch-action:none;user-select:none;-webkit-user-select:none;display:flex;flex-direction:column}
.n-swipe .n-im{flex:1;background:#EFE3D8;position:relative;min-height:0}
.n-swipe .n-im img{width:100%;height:100%;object-fit:cover;pointer-events:none;-webkit-user-drag:none}
.n-swipe .n-tx{padding:14px 18px 18px}
.n-stamp{position:absolute;top:22px;border:3px solid;border-radius:12px;padding:4px 12px;font-weight:900;font-size:22px;letter-spacing:1px;transform:rotate(-12deg);z-index:4;opacity:0}
.n-badge{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid rgba(0,0,0,.06);border-radius:18px;padding:14px;margin-bottom:10px}
.n-badge .n-be{font-size:28px;width:46px;height:46px;border-radius:14px;background:#FFF0E3;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.n-badge.off{opacity:.45}
.n-bar2{height:8px;border-radius:99px;background:rgba(0,0,0,.07);overflow:hidden;margin-top:8px}
.n-bar2 i{display:block;height:100%;background:#FF6A00;border-radius:99px}
.n-glist{display:flex;align-items:center;gap:12px;background:#fff;border:1px solid rgba(0,0,0,.06);border-radius:14px;padding:13px 14px;margin-bottom:8px;font-size:16px}
.n-glist.on .n-t{text-decoration:line-through;color:#a89d94}
.n-glist .n-t{flex:1}
.n-toast{position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top,0px));transform:translateX(-50%);background:#1a1a1a;color:#fff;padding:11px 18px;border-radius:999px;font-size:14px;font-weight:700;z-index:200;animation:nfade .2s ease;white-space:nowrap;max-width:90vw;overflow:hidden;text-overflow:ellipsis}
.n-del{display:flex;gap:8px}
.n-del a{flex:1;height:52px;border:1px solid rgba(0,0,0,.09);background:#fff;border-radius:14px;display:flex;align-items:center;justify-content:center}
.n-del img{height:36px;width:36px;border-radius:9px;object-fit:cover}
.n-rest{background:#fff;border:1px solid rgba(0,0,0,.06);border-radius:20px;padding:16px;margin-bottom:14px;box-shadow:0 2px 12px rgba(120,70,20,.06)}
.n-rest h3{margin:0;font-size:18px;font-weight:800;letter-spacing:-.3px;flex:1}
.n-pill{display:inline-block;border-radius:999px;padding:3px 10px;font-size:12px;font-weight:800;background:#FFF0E3;color:#E85D00}
.n-pill.g{background:#E3F7EA;color:#15803d}
.n-pill.r{background:#FDE7E7;color:#b91c1c}
.n-err{background:#FDECEC;color:#a32020;border-radius:14px;padding:12px 14px;font-size:14.5px;margin:12px 0;font-weight:600}
`;
