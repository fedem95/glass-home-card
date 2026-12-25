/*
 * Glass Home Card — the middle of a phone home screen in one card:
 * climate, covers and solar tiles that light up when active (with animated icons),
 * the people at home with Enter/Leave buttons that follow who is looking,
 * and a row of scene buttons.
 *
 * Configured entirely from the visual editor. No templates, no card-mod.
 * MIT License — https://github.com/fedem95/glass-home-card
 */
(() => {
  const TAG = "glass-home-card";
  const VERSION = "0.26.1";
  const HOLD_MS = 600;

  const STR = {
    it: {
      home: "Casa", people: "Entra / Esci", scenes: "Scenari", all: "Tutti",
      climate: "Clima", covers: "Tapparelle", solar: "Fotovoltaico",
      heats: "riscalda", cools: "raffresca", dries: "deumidifica", idle: "fermo",
      and: "e", rooms: "stanze", open: "aperte", openOne: "aperta", allClosed: "Tutte chiuse", slit: "a fessura",
      stopped: "Fermo", today: "oggi",
      enter: "Entra", leave: "Esci", enterBox: "Entra box", leaveBox: "Esci box", running: "Giro in corso",
      gMorning: "Buongiorno", gAfternoon: "Buon pomeriggio", gEvening: "Buonasera", gNight: "Buonanotte",
      alarm: "Antifurto", athome: "a casa", away: "fuori",
      doorbell: "Stanno citofonando", powerOut: "Manca la corrente", runtime: "autonomia", emptyDisarmed: "Nessuno in casa e antifurto spento", oneLightEmpty: "1 luce accesa a casa vuota", lightsEmpty: "{n} luci accese a casa vuota", powerOutS: "Senza corrente", emptyDisarmedS: "Casa vuota, antifurto spento", oneLightEmptyS: "1 luce accesa", lightsEmptyS: "{n} luci accese", allOk: "Tutto regolare", powerSince: (m) => `Manca la corrente da ${m} min`, powerSinceS: (m) => `Senza corrente da ${m} min`, ups: "UPS", openFor: (t, m) => `${t} da ${m} min`, alarmNow: "Allarme in corso", alarmMem: "Allarme", at: "alle", since: "dalle", washerEnd: (t) => `Fine lavatrice alle ${t}`, washerEndS: (t) => `Lavatrice ${t}`, washerPause: "Lavatrice in pausa", robotClean: (r) => (r ? `Il robot pulisce: ${r}` : "Il robot pulisce"), robotCleanS: (r) => (r ? `Robot: ${r}` : "Robot in pulizia"), robotPause: "Robot in pausa", isHome: "a casa", isAway: "fuori casa", doorbellAt: "Hanno citofonato",
      allday: "Tutto il giorno", tomorrow: "domani", noevents: "Nessun impegno", more: "+%s questa settimana",
    },
    en: {
      home: "Home", people: "Come & go", scenes: "Scenes", all: "All",
      climate: "Climate", covers: "Covers", solar: "Solar",
      heats: "heating", cools: "cooling", dries: "drying", idle: "idle",
      and: "and", rooms: "rooms", open: "open", openOne: "open", allClosed: "All closed", slit: "ajar",
      stopped: "Idle", today: "today",
      enter: "Enter", leave: "Leave", enterBox: "Enter by car", leaveBox: "Leave by car", running: "Trip in progress",
      gMorning: "Good morning", gAfternoon: "Good afternoon", gEvening: "Good evening", gNight: "Good night",
      alarm: "Alarm", athome: "at home", away: "away",
      doorbell: "Someone is at the door", powerOut: "Power is out", runtime: "battery", emptyDisarmed: "Nobody home and the alarm is off", oneLightEmpty: "1 light on in an empty home", lightsEmpty: "{n} lights on in an empty home", powerOutS: "No power", emptyDisarmedS: "Empty home, alarm off", oneLightEmptyS: "1 light on", lightsEmptyS: "{n} lights on", allOk: "All good", powerSince: (m) => `Power out for ${m} min`, powerSinceS: (m) => `No power ${m} min`, ups: "UPS", openFor: (t, m) => `${t} for ${m} min`, alarmNow: "Alarm going off", alarmMem: "Alarm", at: "at", since: "since", washerEnd: (t) => `Washer done at ${t}`, washerEndS: (t) => `Washer ${t}`, washerPause: "Washer paused", robotClean: (r) => (r ? `Robot cleaning: ${r}` : "Robot cleaning"), robotCleanS: (r) => (r ? `Robot: ${r}` : "Robot cleaning"), robotPause: "Robot paused", isHome: "home", isAway: "away", doorbellAt: "Doorbell rang",
      allday: "All day", tomorrow: "tomorrow", noevents: "Nothing planned", more: "+%s this week",
    },
  };

  const DEFAULTS = {
    style: "glass_light",
    show_titles: true,
    climate_entities: [],
    covers_open_entity: "",
    solar_min_power: 10,
    enter_tap_action: { action: "none" },
    box_tap_action: { action: "none" },
    show_box: true,
    activity_entities: [],
    activity_idle_state: "nessuna",
    activity_owner_entity: "",
    activity_owner_for: [],
    activity_tap_action: { action: "none" },
    scene_trigger: "hold",
    show_greeting: true,
    weather_height: 160,
  };

  /* icone disegnate a mano, animate col CSS */
  const SVG = {
    thermo: `<svg class="term" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/><rect class="merc" x="9.8" y="7" width="1.4" height="9" rx=".7" fill="currentColor" stroke="none"/><circle cx="10.5" cy="17.6" r="1.9" fill="currentColor" stroke="none"/><path class="hw" d="M17 11c-.8-.8.8-1.6 0-2.4"/><path class="hw" d="M19.5 11c-.8-.8.8-1.6 0-2.4"/><path class="hw" d="M22 11c-.8-.8.8-1.6 0-2.4"/><g class="sf" stroke-width="1.5"><path d="M19.5 5v6M16.9 6.5l5.2 3M16.9 9.5l5.2-3"/></g></svg>`,
    solar: `<svg class="sol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path class="pan" d="M2.5 16.5h13l-2-8h-9z"/><path d="M3.4 12.5h11.2M7.6 8.5l-.8 8M10.6 8.5l.8 8M9 16.5v3.5M6 21h6"/><g class="sun" stroke-width="1.6"><circle cx="19" cy="5.5" r="2"/><path d="M19 1.3v1M19 8.7v1M14.8 5.5h1M22.2 5.5h1M16 2.5l.7.7M21.3 7.8l.7.7M16 8.5l.7-.7M21.3 3.2l.7-.7"/></g></svg>`,
    shutter: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="14" rx="1"/><path d="M4 7.5h16M4 12h16M2 21h20M12 17v2"/></svg>`,
    shutterClosed: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="16" rx="1"/><path d="M4 6.5h16M4 10h16M4 13.5h16M4 17h16M2 21h20"/></svg>`,
    enter: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5"/><path d="M3 12h11M10 8l4 4-4 4"/></svg>`,
    leave: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5"/><path d="M10 12h11M17 8l4 4-4 4"/></svg>`,
    route: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path class="dash" d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8"/></svg>`,
    garage: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V9l9-5 9 5v12"/><path d="M7 21v-8h10v8M7 16h10"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
    drop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.7l5.7 5.7a8 8 0 1 1-11.4 0z"/></svg>`,
    therm: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/></svg>`,
    appliances: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M4 7h16M7.5 4.8h.01M10.5 4.8h.01"/><circle cx="12" cy="14" r="4.5"/><path d="M9.6 14.8c1-.9 2 .7 3-.2s1.3-.4 1.6-.6"/></svg>`,
  };

  const CSS = `
:host{display:block;
  --gh-fg:var(--primary-text-color,#15171c); --gh-mut:var(--secondary-text-color,#6b7280);
  --gh-heat:#d9772f; --gh-cool:#2f72d9; --gh-ice:#5a6fd6; --gh-sun:#c99a10; --gh-ok:#3f9b3a; --gh-blue:#2f72d9; --gh-violet:#7a5ae0; --gh-orange:#d9772f;
  --gh-r:20px; --gh-gap:14px;
  font-family:var(--ha-font-family-body, -apple-system, system-ui, sans-serif);}
.wrap[data-style^="glass"][data-scheme="light"],.wrap[data-style="apple"][data-scheme="light"]{--gh-fg:#16181d;--gh-mut:rgba(22,24,29,.58)}
.wrap[data-style^="glass"][data-scheme="dark"],.wrap[data-style="apple"][data-scheme="dark"]{--gh-fg:#f5f5f7;--gh-mut:rgba(245,245,247,.62)}
.wrap[data-scheme="dark"]{--gh-heat:#f3a76a;--gh-cool:#7fb2ff;--gh-ice:#a3b2ff;--gh-sun:#f7d36b;--gh-ok:#8fd18a;--gh-blue:#7fb2ff;--gh-violet:#b49cff;--gh-orange:#f3a76a}
.wrap[data-compact]{--gh-gap:10px}
.wrap[data-compact] .tile{height:58px}
.wrap[data-compact] .sc{height:58px;gap:3px}
.wrap[data-compact] .ee{padding:7px 8px 7px 10px}
.wrap[data-compact] .av{width:36px;height:36px}
.wrap[data-compact] .eeb button{height:36px}
.wrap[data-compact] .sect{margin:0 2px -4px;font-size:12.5px}
.wrap[data-compact] .hi h2{font-size:27px}
.wrap[data-compact] .pill{height:32px}
.wrap[data-compact] .pill.solo{width:36px}
.wrap[data-bigee] .ee{padding:10px 10px 10px 12px}
.wrap[data-bigee] .eeb{gap:8px}
.wrap[data-bigee] .eeb button{justify-content:center;height:52px;border-radius:16px;font-size:15.5px;gap:8px;padding:0 16px}
.wrap[data-bigee] .eeb button svg{width:22px;height:22px}
.wrap[data-bigee] .av{width:40px;height:40px}
.dbg{font:11px ui-monospace,Menlo,monospace;color:var(--gh-mut);background:rgba(127,127,140,.12);border-radius:8px;padding:6px 8px;word-break:break-all}
.wrap{display:flex;flex-direction:column;gap:var(--gh-gap);color:var(--gh-fg)}
.sect{font-size:13px;font-weight:600;color:var(--gh-mut);margin:2px 2px -6px;display:flex;justify-content:space-between;align-items:center}
.sect .all{font-weight:500;cursor:pointer;padding:4px 0 4px 12px;-webkit-tap-highlight-color:transparent}
.grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--gh-rg,10px) var(--gh-tg,10px)}
.wrap{padding-left:var(--gh-in,0px);padding-right:var(--gh-in,0px)}
/* margini come l'iPhone: riquadri più stretti, dentro un po' meno spazio perché i nomi ci stiano */
.wrap[data-inset] .tile{padding:0 12px;gap:8px}
.wrap[data-inset] .tile .ico{width:26px}
.wrap[data-inset] .calw{padding:12px 12px 10px}
.wrap[data-inset] .calw .dn{font-size:36px;margin-bottom:6px}
.wrap[data-inset] .calw .ev{padding:3px 7px 3px 4px}
.tile{display:flex;align-items:center;gap:11px;padding:0 14px;height:66px;border-radius:var(--gh-r);cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;transition:background .25s,color .25s,transform .12s;min-width:0;box-sizing:border-box;position:relative}
.tile.wide{grid-column:span 2}
.tile .hum{margin-left:auto;display:flex;align-items:center;gap:4px;height:34px;padding:0 12px 0 9px;border-radius:17px;font-size:13.5px;font-weight:600;color:var(--gh-blue);background:rgba(127,127,140,.14);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .12s;flex:none}
.tile .hum svg{width:16px;height:16px}
.tile .hum.press{transform:scale(.94)}
.tile .t{flex:1}
.tile.press,.sc.press,.eeb button.press{transform:scale(.97)}
.ico{width:30px;height:38px;display:grid;place-items:center;flex:none;position:relative;color:var(--gh-mut)}
.ico svg,.ico ha-icon{width:22px;height:22px;--mdc-icon-size:22px}
.t{min-width:0}
.n{font-weight:600;font-size:15px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.v{font-size:13px;color:var(--gh-mut);line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tile.on .ico{color:var(--c)}

/* superfici per stile */
.wrap .surf{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(22px) saturate(180%);-webkit-backdrop-filter:blur(22px) saturate(180%);box-shadow:inset 0 1px 0 rgba(255,255,255,.18)}
.wrap[data-scheme="light"] .surf{background:rgba(255,255,255,.38);border-color:rgba(255,255,255,.75)}
.wrap .surf.on{background:rgba(255,255,255,.78);border-color:rgba(255,255,255,.9);color:#16181d}
.wrap[data-scheme="light"] .surf.on{background:rgba(255,255,255,.92)}
.wrap .surf.on .v{color:#5b616e}
.wrap[data-style="apple"] .surf{background:rgba(120,124,140,.22);border-color:transparent;box-shadow:none}
.wrap[data-style="apple"][data-scheme="light"] .surf{background:rgba(255,255,255,.55)}
.wrap[data-style="apple"] .surf.on{background:rgba(255,255,255,.94);color:#16181d}
.wrap[data-style="glass"] .surf.on{background:color-mix(in srgb,var(--c) 16%,rgba(255,255,255,.08));border-color:color-mix(in srgb,var(--c) 40%,transparent);color:inherit}
.wrap[data-style="glass"] .surf.on .v{color:var(--gh-mut)}
.wrap[data-style="theme"] .surf{background:var(--ha-card-background,var(--card-background-color));border:var(--ha-card-border-width,1px) solid var(--ha-card-border-color,var(--divider-color));backdrop-filter:none;-webkit-backdrop-filter:none;box-shadow:var(--ha-card-box-shadow,none)}
.wrap[data-style="theme"] .surf.on{background:color-mix(in srgb,var(--c) 12%,var(--ha-card-background,var(--card-background-color)));color:inherit}
.wrap[data-style="theme"] .surf.on .v{color:var(--gh-mut)}

/* clima animato */
.term .merc{transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(.55)}
.term .hw,.term .sf{opacity:0}
.tile[data-hv="heat"] .term .merc{animation:gh-up 2.4s ease-in-out infinite}
.tile[data-hv="heat"] .term .hw{animation:gh-wave 1.8s ease-out infinite}
.tile[data-hv="heat"] .term .hw:nth-of-type(2){animation-delay:.6s}
.tile[data-hv="heat"] .term .hw:nth-of-type(3){animation-delay:1.2s}
.tile[data-hv="cool"] .term .merc{animation:gh-down 2.4s ease-in-out infinite}
.tile[data-hv="cool"] .term .sf{opacity:1;transform-box:fill-box;transform-origin:center;animation:gh-spin 6s linear infinite}
/* fotovoltaico animato */
.sol .sun{opacity:0;transition:opacity .3s}
.sol .pan{fill:currentColor;fill-opacity:0}
.tile.on .sol .sun{opacity:1;transform-box:fill-box;transform-origin:center;animation:gh-spin 12s linear infinite}
.tile.on .sol .pan{animation:gh-glow 2.6s ease-in-out infinite}
@keyframes gh-up{0%,100%{transform:scaleY(.45)}50%{transform:scaleY(1)}}
@keyframes gh-down{0%,100%{transform:scaleY(.9)}50%{transform:scaleY(.3)}}
@keyframes gh-wave{0%{opacity:0;transform:translateY(3px)}30%{opacity:1}100%{opacity:0;transform:translateY(-5px)}}
@keyframes gh-spin{to{transform:rotate(360deg)}}
@keyframes gh-glow{0%,100%{fill-opacity:.05}50%{fill-opacity:.35}}

/* persone */
.ee{display:flex;align-items:center;gap:10px;padding:10px 10px 10px 12px;border-radius:var(--gh-r)}
.ppl{display:flex;gap:6px}
.ppl .av{position:relative}
.ppl .av.front{z-index:2}
.ppl .av.behind{margin-left:-18px;z-index:1}
.av{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-weight:600;font-size:14px;color:#fff;cursor:pointer;background:linear-gradient(135deg,#6b8cff,#8b5cf6) center/cover;box-shadow:0 0 0 2.5px rgba(255,255,255,.7),0 0 0 4.5px var(--ring);-webkit-tap-highlight-color:transparent}
.wrap[data-scheme="dark"] .av{box-shadow:0 0 0 2.5px rgba(0,0,0,.5),0 0 0 4.5px var(--ring)}
.av.p2{background-image:linear-gradient(135deg,#f59e9e,#e06c9f)}
.eeb{display:flex;gap:6px;flex:1;justify-content:flex-end}
.run{position:relative;flex:none;width:40px;height:40px;border-radius:50%;border:0;padding:0;display:grid;place-items:center;cursor:pointer;color:var(--c);background:color-mix(in srgb,var(--c) 16%,rgba(127,127,140,.12));-webkit-tap-highlight-color:transparent;animation:run-in .4s cubic-bezier(.2,1.4,.4,1) both}
.run ha-icon{--mdc-icon-size:22px;position:relative;z-index:1}
.ee .run{margin:0 auto}
.run+.eeb{flex:none}
.run .dash{stroke-dasharray:3 3;animation:run-dash .9s linear infinite}
.run i{position:absolute;inset:0;border-radius:50%;border:2px solid var(--c);opacity:0;animation:run-ring 1.8s ease-out infinite}
.run.press{transform:scale(.94)}
@keyframes run-dash{to{stroke-dashoffset:-12}}
@keyframes run-ring{0%{transform:scale(1);opacity:.7}100%{transform:scale(1.55);opacity:0}}
@keyframes run-in{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.run .dash,.run i{animation:none}}
.eeb button{font:600 13.5px inherit;font-family:inherit;height:40px;border-radius:14px;border:0;padding:0 13px;display:flex;align-items:center;gap:6px;cursor:pointer;background:rgba(127,127,140,.14);color:var(--c);transition:transform .12s;-webkit-tap-highlight-color:transparent}
.eeb button svg{width:18px;height:18px}

/* scenari */
.scen{display:grid;gap:var(--gh-tg,8px)}
.sc{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;height:68px;padding:0 4px;border-radius:18px;font-size:12px;font-weight:500;text-align:center;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;position:relative;transition:transform .12s}
.sc ha-icon{--mdc-icon-size:22px;color:var(--c)}
.sc.cur{box-shadow:inset 0 0 0 1.5px var(--c)}
.sc .lbl{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* pressione lunga: il tasto si riempie del suo colore, con un bordo di luce che avanza */
.sc{overflow:hidden;isolation:isolate}
.sc>ha-icon,.sc>.lbl{position:relative;z-index:1;transition:transform .6s cubic-bezier(.3,.7,.4,1)}
.fill{position:absolute;inset:0;z-index:0;border-radius:inherit;pointer-events:none;transform:scaleX(0);transform-origin:left center;
  background:linear-gradient(90deg,color-mix(in srgb,var(--c) 22%,transparent) 0%,color-mix(in srgb,var(--c) 38%,transparent) 88%,color-mix(in srgb,#fff 70%,var(--c)) 100%);
  transition:transform .22s cubic-bezier(.4,0,.2,1)}
.sc.holding .fill{transform:scaleX(1);transition:transform var(--hold,600ms) cubic-bezier(.35,.05,.6,1)}
.sc.holding>ha-icon{transform:scale(1.18)}
.sc.holding>.lbl{transform:translateY(1px)}
.sc.sent{animation:gh-sent 1.1s ease-in-out infinite}
.sc.sent .fill{transform:scaleX(1);transition:none;background:color-mix(in srgb,var(--c) 30%,transparent)}
@keyframes gh-sent{0%,100%{box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--c) 70%,transparent)}50%{box-shadow:inset 0 0 0 1.5px var(--c),0 0 14px color-mix(in srgb,var(--c) 45%,transparent)}}
/* conferma: anello verde che si allarga, cerchio che rimbalza, spunta disegnata, scintille */
.ok{position:absolute;inset:0;z-index:2;border-radius:inherit;display:grid;place-items:center;pointer-events:none;animation:gh-okbox 2.2s ease forwards}
.ok .ring{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:2px solid var(--gh-ok);opacity:0;animation:gh-ring .7s .05s cubic-bezier(.2,.7,.3,1) forwards}
.ok .dot{position:relative;width:40px;height:40px;border-radius:50%;background:var(--gh-ok);color:#fff;display:grid;place-items:center;box-shadow:0 4px 16px color-mix(in srgb,var(--gh-ok) 55%,transparent);transform:scale(0);animation:gh-pop .55s cubic-bezier(.2,.9,.3,1.35) forwards}
.ok .dot svg{width:22px;height:22px;stroke-dasharray:24;stroke-dashoffset:24;animation:gh-draw .32s .28s ease-out forwards}
.ok i{position:absolute;left:50%;top:50%;width:5px;height:5px;margin:-2.5px;border-radius:50%;background:var(--gh-ok);opacity:0;animation:gh-spark .6s .2s ease-out forwards}
.ok i:nth-child(3){--a:0deg}.ok i:nth-child(4){--a:60deg}.ok i:nth-child(5){--a:120deg}.ok i:nth-child(6){--a:180deg}.ok i:nth-child(7){--a:240deg}.ok i:nth-child(8){--a:300deg}
.ok{animation-delay:var(--d,0ms)}
.ok .dot{animation-delay:var(--d,0ms)}
.ok .ring{animation-delay:calc(var(--d,0ms) + 50ms)}
.ok .dot svg{animation-delay:calc(var(--d,0ms) + 280ms)}
.ok i{animation-delay:calc(var(--d,0ms) + 200ms)}
.sc:has(.ok)>ha-icon,.sc:has(.ok)>.lbl{opacity:0;transition:opacity .15s}
.sc:has(.ok){box-shadow:inset 0 0 0 1.5px var(--gh-ok)}
@keyframes gh-okbox{0%,82%{opacity:1}100%{opacity:0}}
@keyframes gh-pop{0%{transform:scale(0)}100%{transform:scale(1)}}
@keyframes gh-ring{0%{opacity:.9;transform:scale(.6)}100%{opacity:0;transform:scale(2.6)}}
@keyframes gh-draw{to{stroke-dashoffset:0}}
@keyframes gh-spark{0%{opacity:1;transform:rotate(var(--a)) translateY(0) scale(1)}100%{opacity:0;transform:rotate(var(--a)) translateY(-34px) scale(.4)}}
/* saluto */
.hi{cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
.hi h2{margin:0;font-size:28px;font-weight:700;letter-spacing:-.02em;line-height:1.12;text-wrap:balance}
.hi p{margin:4px 0 0;color:var(--gh-mut);font-size:14.5px;line-height:1.35}
.hi p[data-fit]{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hi p.alert{color:#e53935;font-weight:600}
.hi p.accent{color:var(--gh-orange);font-weight:600}
.hi p .s1{color:#e53935;font-weight:600}
.hi{position:relative}
.hi.open{z-index:6}
.sumbox{position:absolute;left:-4px;right:-4px;top:calc(100% + 6px);border-radius:18px;padding:8px 12px;display:flex;flex-direction:column;gap:2px;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.18)}
.wrap[data-scheme="light"] .sumbox{background:rgba(255,255,255,.88)}
.wrap[data-scheme="dark"] .sumbox{background:rgba(40,42,50,.9)}
.sumbox .si{display:flex;align-items:center;gap:9px;font-size:14px;line-height:1.3;padding:5px 0;color:var(--gh-mut)}
.sumbox .si i{width:7px;height:7px;border-radius:50%;flex:none;background:currentColor;opacity:.7}
.sumbox .si.s1{color:#e53935;font-weight:600}
.sumbox .si.s2{color:var(--gh-fg)}
.hi p .s2{color:var(--gh-fg)}
.wrap[data-scheme="dark"] .hi p.alert{color:#ff7a75}
/* pillole */
.pills{display:flex;gap:8px;flex-wrap:wrap}
/* con sei pillole: sempre su una riga, si accorcia il testo più lungo */
.pills.many{gap:6px;flex-wrap:nowrap}.pills.many .pill{flex:none;padding:0 10px 0 8px}.pills.many .pill.long{min-width:0;flex:0 1 auto}.pills.many .pill.solo{padding:0}.pills.many ha-icon{flex:none}.pills.many span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ringing{animation:gh-ringing 1s ease-in-out infinite}@keyframes gh-ringing{50%{opacity:.5}}
@media (prefers-reduced-motion:reduce){.ringing{animation:none}}
.pill{display:flex;align-items:center;gap:6px;height:34px;padding:0 12px 0 9px;border-radius:17px;font-size:13.5px;font-weight:500;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .12s;box-sizing:border-box}
.pill.solo{padding:0;width:38px;justify-content:center}
.pill ha-icon{--mdc-icon-size:19px;color:var(--c)}
.pill.alert{background:#e53935!important;border-color:#e53935!important;color:#fff}
.pill.alert ha-icon{color:#fff}
.pill.press{transform:scale(.95)}
/* meteo */
.wx{position:relative;border-radius:28px;overflow:hidden;isolation:isolate;transform:translateZ(0)}
.wx .slot{position:absolute;inset:0}
.wx.surf{padding:0;transition:background .45s,border-color .45s}
.wx.surf:has(.slot.in){background:none;border-color:transparent;box-shadow:none}
.wx .slot,.cal .slot{opacity:0}
.wx .snap{position:absolute;inset:0;pointer-events:none}
.wx:has(.slot.in) .snap{opacity:0}
.wx .slot.in,.cal .slot.in{opacity:1}
.wx .slot:not(.in)~.tip{opacity:0}
.wx .tip{transition:opacity .45s ease}
.wx .slot>*{display:block;height:100%;--ha-card-border-radius:28px;--ha-card-border-width:0;--ha-card-backdrop-filter:none;--ha-card-box-shadow:none}
.cal{border-radius:var(--gh-r);overflow:hidden;padding:4px 2px}
.duo{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--gh-tg,var(--gh-gap))}
/* meteo affiancato: la fila delle ore della card meteo resta (serve per aprire le previsioni) ma non si vede */
.duo .wx.side .slot .awc-rail,.duo .wx.side .slot [class^="fc-"],.duo .wx.side .slot [class*=" fc-"]{display:none!important}
.duo .wx.side .hl{position:absolute;left:14px;bottom:12px;z-index:3;color:#fff;font-size:15px;font-weight:600;font-variant-numeric:tabular-nums;text-shadow:0 1px 6px rgba(0,0,0,.3);pointer-events:none;white-space:nowrap}
.duo>*{aspect-ratio:1/1;max-width:100%;min-width:0}
.duo .wx.side{height:auto}
.duo .wx.side .slot>*{--ha-card-border-radius:var(--gh-r)}
.duo .wx.side,.duo .calw{border-radius:var(--gh-r)}
.duo .wx.side .tip{left:14px;right:10px;top:auto;bottom:38px;width:auto;height:auto;padding:0;background:none;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none;border-radius:0;justify-content:flex-start;gap:5px;font-size:13px;font-weight:600}
.duo .wx.side .tip ha-icon{--mdc-icon-size:16px;flex:none}
.duo .wx.side .tip>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.duo .wx.side .tip{align-items:center;z-index:10;transition:none;text-shadow:0 1px 6px rgba(0,0,0,.35);right:6px;gap:4px;font-size:12px}
.duo .wx.side .tip ha-icon{--mdc-icon-size:14px}
.duo .wx.side .hl{z-index:10}
.duo .wx.side .slot:not(.in)~.tip{opacity:1}
/* nel riquadro quadrato «Parzialmente nuvoloso» non sta su una riga: va a capo (al massimo due righe) */
.duo .wx.side .slot .weather-desc{white-space:normal;line-height:1.1;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-wrap:balance}
/* la riga che la contiene è alta 22 px fissi e taglia la seconda riga */
.duo .wx.side .slot .awc-desc-row{height:auto!important;max-height:none!important;overflow:visible!important}
.duo .wx.side .tip ha-icon{margin-top:-1px}
.calw{display:flex;flex-direction:column;gap:2px;padding:13px 13px 11px;box-sizing:border-box;overflow:hidden;cursor:pointer}
.calw .wd{font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#e5484d}
.wrap[data-scheme="dark"] .calw .wd{color:#ff6369}
.calw .dn{font-size:42px;font-weight:300;line-height:1;letter-spacing:-.02em;margin-bottom:8px;font-variant-numeric:tabular-nums}
.calw .evs{display:flex;flex-direction:column;gap:4px;min-width:0}
.calw .ev{display:grid;grid-template-columns:4px minmax(0,1fr);column-gap:7px;padding:4px 8px 4px 4px;border-radius:10px;min-width:0;background:color-mix(in srgb,var(--c) 16%,transparent)}
.calw .ev i{grid-row:1/3;border-radius:2px;background:var(--c)}
.calw .ev span{font-size:12.5px;font-weight:600;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.calw .ev small{font-size:11.5px;line-height:1.2;color:var(--gh-mut);font-variant-numeric:tabular-nums}
.calw .ev0{font-size:13px;color:var(--gh-mut)}
.calw .more{font-size:11.5px;color:var(--gh-mut);margin-top:auto}
.cal .slot>*{display:block;--ha-card-background:transparent;--card-background-color:transparent;--ha-card-box-shadow:none;--ha-card-border-width:0;--ha-card-border-color:transparent;--ha-card-backdrop-filter:none}
.wx .tip{position:absolute;right:14px;top:14px;z-index:3;color:#fff;font-size:12.5px;text-shadow:0 1px 6px rgba(0,0,0,.25);pointer-events:none;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 11px 0 9px;border-radius:14px;background:rgba(255,255,255,.22);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font-weight:600;box-shadow:inset 0 0 0 1px rgba(255,255,255,.3);opacity:1}
.wx .tip ha-icon{--mdc-icon-size:15px}
@media (prefers-reduced-motion:reduce){.term *,.sol *,.ok,.ok *,.sc.sent{animation:none!important}.ok .dot{transform:none}.ok .dot svg{stroke-dashoffset:0}.ok .ring,.ok i{display:none}}
/* riga elettrodomestici: alta come Clima, a destra le icone tonde con l'anello */
.tile.appl .t{flex:1}
.tile.appl.on-ico .ico{color:var(--c)}
.tile.appl .minis{display:flex;gap:5px;flex:none;margin-left:auto}
.tile .v.alert{color:#e53935;font-weight:600}
.wrap[data-scheme="dark"] .tile .v.alert{color:#ff7a75}
`;

  const num = (hass, id) => {
    const s = id && hass.states[id];
    if (!s || ["unknown", "unavailable", ""].includes(s.state)) return null;
    const n = parseFloat(s.state);
    return isNaN(n) ? null : n;
  };
  /* impegni già letti, per calendario, in comune fra le card: la Home li legge all'avvio e la pagina personale
     li trova pronti. Restano anche nel telefono per la volta dopo */
  let CAL = null;
  const calKey = (h) => `glass-home-card:events:${h.user?.id || ""}`;
  const savedCal = (h) => {
    if (!CAL || CAL.user !== h.user?.id) {
      let ev = null;
      try { ev = JSON.parse(localStorage.getItem(calKey(h)) || "null"); } catch (_e) { /* niente memoria */ }
      CAL = { user: h.user?.id, ev: ev && typeof ev === "object" ? ev : {} };
    }
    return CAL.ev;
  };
  const keepCal = (h, resp) => {
    const ev = savedCal(h);
    Object.entries(resp).forEach(([id, r]) => { ev[id] = (r?.events || []).map((x) => ({ summary: x.summary, start: x.start, end: x.end })); });
    try { localStorage.setItem(calKey(h), JSON.stringify(ev)); } catch (_e) { /* niente memoria */ }
  };
  const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ================= elettrodomestici (per ora il forno) =================
     Le entità del forno si ricavano da un prefisso (integrazione LocalThings, nomi in italiano):
     sensor.<prefisso>_stato_macchina, … ; il vano inferiore del Dual Cook è <prefisso>_subdevice_1_… .
     Ogni entità si può indicare a mano con oven_entities / oven_lower_entities. */
  const OVEN_KEYS = {
    job: "sensor:stato_camera_di_cottura", machine: "sensor:stato_macchina", progress: "sensor:avanzamento_percentuale",
    duration: "sensor:tempo_di_funzionamento", end: "sensor:fine_stimata", alarm: "sensor:codice_allarme", temp: "sensor:temperatura",
    door: "binary_sensor:sportello", lock: "binary_sensor:blocco_bambini", remote: "binary_sensor:smart_control",
    setpoint: "number:valore_impostato", cook_time: "number:tempo_di_cottura", mode: "select:modalita_di_cottura",
    start: "button:avvia_cottura", stop: "button:arresto", light: "switch:lampada", cloud: "binary_sensor:connesso_al_cloud",
  };
  const ovenIds = (c, lower) => {
    const p = String(c.oven_prefix || "").trim(), over = (lower ? c.oven_lower_entities : c.oven_entities) || {};
    const out = {};
    Object.entries(OVEN_KEYS).forEach(([k, v]) => {
      const [d, s] = v.split(":");
      out[k] = over[k] || (p ? `${d}.${p}${lower ? "_subdevice_1" : ""}_${s}` : "");
    });
    if (!lower) out.divider = c.oven_divider_entity || (p ? `binary_sensor.${p}_subdevice_1_divisorio` : "");
    return out;
  };
  const hasOven = (c) => !!(c.oven_prefix || c.oven_entities);
  /* nomi delle modalità dei forni Samsung, nell'ordine dell'app */
  const OVEN_MODES = [
    ["convection", "Ventilato", "Convection"], ["Conventional", "Statico", "Conventional"], ["Large Grill", "Grill grande", "Large grill"],
    ["Small Grill", "Grill Eco", "Eco grill"], ["Fan Grill", "Grill ventilato", "Fan grill"], ["Top Heat Pluse Convection", "Ventilato + sopra", "Top heat + convection"],
    ["Bottom Heat Pluse Convection", "Ventilato + sotto", "Bottom heat + convection"], ["Bottom", "Riscaldamento inferiore", "Bottom heat"],
    ["Eco Convection", "Ventilato Eco", "Eco convection"], ["Air Sousvide", "Air Sous Vide", "Air sous vide"], ["keep_warm", "Mantieni caldo", "Keep warm"],
    ["plate_warm", "Riscalda piatto", "Plate warm"], ["Defrost", "Scongelamento", "Defrost"],
    ["Upper Convection", "Ventilato", "Convection"], ["Upper Top Convection", "Ventilato + sopra", "Top heat + convection"], ["Upper Large Grill", "Grill", "Grill"],
    ["Lower Convection", "Ventilato", "Convection"], ["Lower Bottom Convection", "Ventilato + sotto", "Bottom heat + convection"], ["Lower Bottom", "Riscaldamento inferiore", "Bottom heat"],
  ];
  const OVEN_HIDDEN = ["no_operation", "Steam Clean", "Autocook", "Upper Autocook", "Lower Autocook"];
  const AST = {
    it: {
      appliances: "Elettrodomestici", allIdle: "Tutto fermo", oven: "Forno", ovenAlarm: "Forno in allarme", upper: "sopra", lower: "sotto", upperT: "Sopra", lowerT: "Sotto",
      off: "Spento", pre: "Preriscalda", cook: "In cottura", free: "In cottura", pause: "In pausa", done: "Pronto", unav: "Non raggiungibile", alarm: "Allarme", both: "Due vani",
      readyShort: "pronto", lineOff: "Scegli modalità e temperatura, poi Avvia", noTimerStart: "Parte senza timer: lo metti quando inforni, a forno acceso.", noTimerFail: "Avvio senza timer non riuscito, il forno non è partito", linePre: (t, s) => `Sta scaldando: ${t}° su ${s}°`,
      lineCook: (l, e) => `Mancano ${l} · finisce alle ${e}`, lineFree: (m) => `Acceso da ${m} · senza timer`, linePause: "In pausa", lineDone: "Finito", lineUnav: "Il forno non risponde",
      inside: "dentro", target: "obiettivo", isOff: "spento", lock: "Blocco bambini", doorLate: (m) => `Sportello aperto da ${m} con il forno acceso`, alarmLine: (c) => `Il forno segnala un allarme (${c})`,
      mode: "Modalità", temp: "Temperatura", timer: "Timer", noTimer: "Senza timer", smartOnS: "Smart Control acceso", lightS: "Luce", smartOffS: "Smart Control spento · solo luce e Ferma", lightIsOn: "Accesa", lightIsOff: "Spenta", lightBtnOn: "Accendi", lightBtnOff: "Spegni", timerAfterS: "dopo l'avvio", change: "Cambia", pickS: "Scegli", start: "Avvia", stop: "Ferma", lightOn: "Accendi luce", lightOff: "Spegni luce",
      remoteOff: "Smart Control è spento sul forno: per scegliere modalità, temperatura e timer e per avviarlo da qui, accendilo dal pannello. Luce e Ferma funzionano sempre.", lightGoingOn: "Accendo…", lightGoingOff: "Spengo…", tapToSet: "Tocca per impostare", locked: "Comandi bloccati", unlocked: "Comandi attivi: si ribloccano da soli", edit: "Modifica", relock: "Blocca", doorBrief: (m) => `Sportello aperto da ${m}`, briefPre: (t, s) => `${t}° → ${s}°`, briefLeft: (l) => `mancano ${l}`, briefSince: (m) => `da ${m}`, both2: "Sopra e sotto", onlyLow: "Vano sotto", onlyUp: "Vano sopra",
      min: (n) => (n < 60 ? `${n} min` : `${Math.floor(n / 60)} h ${String(n % 60).padStart(2, "0")}`), door: "Sportello aperto", err: "Comando non riuscito",
    },
    en: {
      appliances: "Appliances", allIdle: "All idle", oven: "Oven", ovenAlarm: "Oven alarm", upper: "top", lower: "bottom", upperT: "Top", lowerT: "Bottom",
      off: "Off", pre: "Preheating", cook: "Cooking", free: "Cooking", pause: "Paused", done: "Done", unav: "Unavailable", alarm: "Alarm", both: "Both cavities",
      readyShort: "done", lineOff: "Pick mode and temperature, then Start", noTimerStart: "Starts without a timer: set one when the food goes in.", noTimerFail: "Could not start without a timer, the oven did not start", linePre: (t, s) => `Heating: ${t}° of ${s}°`,
      lineCook: (l, e) => `${l} left · ends at ${e}`, lineFree: (m) => `On for ${m} · no timer`, linePause: "Paused", lineDone: "Finished", lineUnav: "The oven does not answer",
      inside: "inside", target: "target", isOff: "off", lock: "Child lock", doorLate: (m) => `Door open for ${m} with the oven on`, alarmLine: (c) => `The oven reports an alarm (${c})`,
      mode: "Mode", temp: "Temperature", timer: "Timer", noTimer: "No timer", smartOnS: "Smart Control on", lightS: "Light", smartOffS: "Smart Control off · light and Stop only", lightIsOn: "On", lightIsOff: "Off", lightBtnOn: "Turn on", lightBtnOff: "Turn off", timerAfterS: "after start", change: "Change", pickS: "Choose", start: "Start", stop: "Stop", lightOn: "Light on", lightOff: "Light off",
      remoteOff: "Smart Control is off on the oven: turn it on at the panel to pick mode, temperature and timer and to start it from here. Light and Stop always work.", lightGoingOn: "Turning on…", lightGoingOff: "Turning off…", tapToSet: "Tap to set up", locked: "Controls locked", unlocked: "Controls on: they lock again by themselves", edit: "Edit", relock: "Lock", doorBrief: (m) => `Door open for ${m}`, briefPre: (t, s) => `${t}° → ${s}°`, briefLeft: (l) => `${l} left`, briefSince: (m) => `for ${m}`, both2: "Top and bottom", onlyLow: "Bottom cavity", onlyUp: "Top cavity",
      min: (n) => (n < 60 ? `${n} min` : `${Math.floor(n / 60)} h ${String(n % 60).padStart(2, "0")}`), door: "Door open", err: "Command failed",
    },
  };
  const astr = (h) => AST[(h?.locale?.language || h?.language || "en").slice(0, 2)] || AST.en;
  const modeLabel = (h, code) => { const m = OVEN_MODES.find((x) => x[0] === code); return m ? m[astr(h) === AST.it ? 1 : 2] : code; };
  const SVG_OVEN = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M3 7.5h18"/><rect x="6.5" y="10.5" width="11" height="7" rx="1.5"/></svg>';
  const SVG_DOOR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="8" rx="2"/><path d="M3 11l-1 9a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1l-1-9"/><path d="M8 15h8"/></svg>';
  const BAD = ["unknown", "unavailable", "", undefined, null];

  /* stato di un vano, dalle entità di LocalThings */
  const ovenCav = (h, ids, now) => {
    const st = (id) => h.states[id]?.state;
    if (!h.states[ids.job] && !h.states[ids.machine]) return null;
    const job = st(ids.job), mach = st(ids.machine);
    const temp = num(h, ids.temp), set = num(h, ids.setpoint), dur = num(h, ids.duration) || 0, prog = num(h, ids.progress);
    const endS = st(ids.end), endT = BAD.includes(endS) ? null : new Date(endS);
    const left = endT && !isNaN(endT) ? Math.max(0, Math.round((endT - now) / 60000)) : null;
    const ms = h.states[ids.machine];
    const since = ms && mach && mach !== "idle" ? Math.max(0, Math.round((now - new Date(ms.last_changed)) / 60000)) : null;
    let k;
    if (BAD.includes(job) && BAD.includes(mach)) k = "unav";
    else if (job === "finish") k = "done";
    else if (mach === "pause") k = "pause";
    else if (job === "preheat") k = "pre";
    else if (job === "cooking" || mach === "active") k = dur > 0 || left != null ? "cook" : "free";
    else k = "off";
    let p = 0;
    if (k === "pre") p = set ? Math.min(1, Math.max(0, (temp || 0) / set)) : 0;
    else if (k === "cook") p = prog != null && prog > 0 ? prog / 100 : dur && left != null ? Math.min(1, Math.max(0, 1 - left / dur)) : 0;
    else if (k === "done") p = 1;
    const on = ["pre", "cook", "free", "pause"].includes(k);
    const color = k === "done" ? "var(--gh-ok)" : on ? "var(--gh-heat)" : "var(--gh-mut)";
    return { k, on, temp, set, dur, left, end: endT, since, p, color, mode: st(ids.mode), noring: k === "free" || !on && k !== "done", glow: k === "pre" };
  };

  /* il forno intero: vano sopra, vano sotto col divisorio, sportello, allarme */
  const ovenModel = (h, c, now) => {
    const T = astr(h), ids = ovenIds(c, false), lids = ovenIds(c, true);
    const up = ovenCav(h, ids, now);
    if (!up) return null;
    const dual = h.states[ids.divider]?.state === "on";
    const lo = dual ? ovenCav(h, lids, now) : null;
    const anyOn = up.on || !!(lo && lo.on);
    const door = h.states[ids.door];
    const thr = (Number(c.door_alert_minutes ?? 1) || 0) * 60000;
    const doorOpen = door?.state === "on";
    const doorAge = doorOpen ? now - new Date(door.last_changed).getTime() : 0;
    const doorLate = doorOpen && anyOn && doorAge >= thr;
    const codes = [up, lo].filter(Boolean).map((_, i) => h.states[(i ? lids : ids).alarm]?.state).filter((s) => !BAD.includes(s) && s !== "none");
    const alarm = codes.length > 0;
    /* testo corto per la barra della Home */
    const deg = (v) => (v.temp != null ? `${Math.round(v.temp)}°` : "");
    const short1 = (v) => !v ? "" : { pre: `${v.temp != null ? Math.round(v.temp) : "–"}°/${v.set ?? "–"}°`, cook: [deg(v), v.left != null ? T.min(v.left) : ""].filter(Boolean).join(" · ") || `${v.set ?? ""}°`, free: deg(v) || `${v.set ?? ""}°`, pause: T.pause.toLowerCase(), done: T.readyShort }[v.k] || "";
    const sU = short1(up), sL = short1(lo);
    let short = "";
    if (!dual) short = sU ? `${c.oven_name || T.oven} ${sU}` : "";
    else if (sU || sL) short = `${c.oven_name || T.oven} ` + [sU && `${T.upper} ${sU}`, sL && `${T.lower} ${sL}`].filter(Boolean).join(" · ");
    if (alarm && !short) short = T.ovenAlarm;
    /* anello: il vano più indietro */
    const head = !lo || !lo.on ? up : !up.on ? lo : (up.p <= lo.p ? up : lo);
    const st = alarm ? T.alarm : up.on && lo && lo.on ? T.both : T[head.k];
    /* quando ridisegnare: allo scadere della soglia dello sportello, e ogni minuto mentre è acceso */
    let wake = anyOn ? 60000 - (now % 60000) + 500 : 0;
    if (doorOpen && anyOn && !doorLate) wake = Math.min(wake || Infinity, thr - doorAge + 300);
    return { ids, lids, up, lo, dual, anyOn, doorOpen, doorAge, doorLate, alarm, codes, alert: doorLate || alarm, short, head, st, mini: anyOn || up.k === "done" || doorLate || alarm, wake,
      ring: { ...head, color: alarm && !anyOn ? "#e53935" : head.color, noring: head.noring || (alarm && !anyOn), alert: doorLate || alarm } };
  };
  const ringHtml = (r, size) => {
    const rad = size / 2 - 2, C = 2 * Math.PI * rad, cx = size / 2;
    const pr = r.noring ? "" : `<svg class="r" viewBox="0 0 ${size} ${size}"><circle class="tr" cx="${cx}" cy="${cx}" r="${rad}"/><circle class="pr" cx="${cx}" cy="${cx}" r="${rad}" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - (r.p || 0))).toFixed(1)}"/></svg>`;
    const off = !r.on && r.k !== "done" && !r.alert;
    return `<div class="ring${off ? " off" : ""}${r.alert ? " alert" : ""}" style="--s:${size}px;--c:${r.color}">${pr}<div class="bg"></div>${(r.svg || SVG_OVEN).replace('class="i"', `class="i${r.glow ? " glow" : ""}"`)}</div>`;
  };

  /* ================= frigo (integrazione hOn locale «addhon», nomi in italiano) =================
     Entità ricavate da fridge_prefix (es. «frigo» → sensor.frigo_errori, …), oppure a mano con fridge_entities. */
  const FRIDGE_KEYS = {
    set1: "number:temperatura_impostata_zona_1", set2: "number:temperatura_impostata_zona_2",
    door_a: "binary_sensor:porta_zona_1", door_b: "binary_sensor:porta_2_zona_1", door_f: "binary_sensor:porta_zona_2",
    myzone: "select:modalita_my_zone", auto: "switch:auto_set", cool: "switch:super_cool", freeze: "switch:super_freeze", holiday: "switch:modalita_vacanza",
    errors: "sensor:errori", conn: "binary_sensor:connettivita",
    p_daily: "button:applica_uso_quotidiano", p_cold: "button:applica_extra_freddo", p_ice: "button:applica_extra_ghiaccio",
    p_eff: "button:applica_alta_efficienza", p_special: "button:applica_alimenti_speciali",
  };
  const hasFridge = (c) => !!(c.fridge_prefix || c.fridge_entities);
  const fridgeIds = (c) => {
    const p = String(c.fridge_prefix || "").trim(), over = c.fridge_entities || {};
    const out = {};
    Object.entries(FRIDGE_KEYS).forEach(([k, v]) => { const [d, s] = v.split(":"); out[k] = over[k] || (p ? `${d}.${p}_${s}` : ""); });
    return out;
  };
  const FSTR = {
    it: {
      fridge: "Frigo", freezer: "Freezer", auto: "Auto-Set", cool: "Super Cool", holiday: "Vacanza", man: "Manuale", sf: "Super Freeze",
      error: "Errore", offline: "Offline", open: "aperta", closed: "chiusa", set: "impostata", doors: "Porte", myzone: "My Zone", presets: "Profili",
      line: (a, b) => `Frigo ${a} · Freezer ${b}`, doorLate: (n, m) => `${n} aperta da ${m}`, errLine: (e) => `Il frigo segnala l'errore ${e}: controlla il display`,
      offLine: "Il frigo non risponde", zone: (z) => `My Zone: ${z}`, lockNote: "In Auto-Set e nelle altre modalità le temperature le regola il frigo: scegli «Manuale» per cambiarle.",
      presetNote: "I profili cambiano più impostazioni insieme e non restano accesi.", applied: (p) => `Profilo «${p}» inviato al frigo.`,
      homeOpen: "Frigo aperto", homeErr: "Frigo in errore", homeOff: "Frigo non risponde", unknownState: "stato non letto",
      doorNames: ["Sinistra", "Destra", "Freezer"], justNow: "adesso",
      zones: { zero_fresh: "Zero Fresh 0°", quick_cool: "Raffreddamento rapido", fruit_and_veg: "Frutta e verdura" },
      presetNames: { p_daily: "Uso quotidiano", p_cold: "Extra freddo", p_ice: "Extra ghiaccio", p_eff: "Alta efficienza", p_special: "Alimenti speciali" },
    },
    en: {
      fridge: "Fridge", freezer: "Freezer", auto: "Auto-Set", cool: "Super Cool", holiday: "Holiday", man: "Manual", sf: "Super Freeze",
      error: "Error", offline: "Offline", open: "open", closed: "closed", set: "set", doors: "Doors", myzone: "My Zone", presets: "Presets",
      line: (a, b) => `Fridge ${a} · Freezer ${b}`, doorLate: (n, m) => `${n} open for ${m}`, errLine: (e) => `The fridge reports error ${e}: check its display`,
      offLine: "The fridge does not answer", zone: (z) => `My Zone: ${z}`, lockNote: "In Auto-Set and the other modes the fridge sets the temperatures: pick «Manual» to change them.",
      presetNote: "Presets change several settings at once and do not stay on.", applied: (p) => `Preset «${p}» sent to the fridge.`,
      homeOpen: "Fridge open", homeErr: "Fridge error", homeOff: "Fridge not answering", unknownState: "state not read",
      doorNames: ["Left", "Right", "Freezer"], justNow: "just now",
      zones: { zero_fresh: "Zero Fresh 0°", quick_cool: "Quick cool", fruit_and_veg: "Fruit & veg" },
      presetNames: { p_daily: "Daily use", p_cold: "Extra cold", p_ice: "Extra ice", p_eff: "High efficiency", p_special: "Special food" },
    },
  };
  const fstr = (h) => FSTR[(h?.locale?.language || h?.language || "en").slice(0, 2)] || FSTR.en;
  const SVG_FRIDGE = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5.5" y="2.5" width="13" height="19" rx="2.5"/><path d="M5.5 10h13M8.5 5.5v2M8.5 12.5v3"/></svg>';
  const degTxt = (n) => (n == null ? "–" : `${n < 0 ? "−" : ""}${Math.abs(Math.round(n))}°`);

  /* stato del frigo; pend = scelte appena fatte dalla card (il frigo le conferma in ritardo, Super Cool non lo conferma mai) */
  const fridgeModel = (h, c, now, pend = {}) => {
    const T = fstr(h), ids = fridgeIds(c);
    if (!h.states[ids.set1] && !h.states[ids.set2]) return null;
    const st = (k) => h.states[ids[k]]?.state;
    const on = (k) => st(k) === "on";
    const offline = st("conn") === "off" || (BAD.includes(st("set1")) && BAD.includes(st("set2")));
    const err = st("errors");
    const hasErr = !BAD.includes(err) && err !== "0" && err !== "none";
    let mode = on("cool") ? "cool" : on("holiday") ? "holiday" : on("auto") ? "auto" : "man";
    let fz = on("freeze") ? "sf" : on("auto") ? "auto" : "man";
    if (pend.fmode) mode = pend.fmode.v;
    if (pend.fzmode) fz = pend.fzmode.v;
    const names = String(c.fridge_door_names || "").split(",").map((x) => x.trim()).filter(Boolean);
    const doors = ["door_a", "door_b", "door_f"].map((k, i) => {
      const s = h.states[ids[k]];
      const open = s?.state === "on";
      return { k, name: names[i] || T.doorNames[i], open, age: open ? now - new Date(s.last_changed).getTime() : 0, exists: !!s };
    }).filter((d) => d.exists);
    const thr = (Number(c.fridge_door_alert_minutes ?? 2) || 0) * 60000;
    const late = doors.filter((d) => d.open && d.age >= thr).sort((a, b) => b.age - a.age)[0] || null;
    const anyOpen = doors.some((d) => d.open);
    const alert = !!late || hasErr || offline;
    const set1 = num(h, ids.set1), set2 = num(h, ids.set2);
    const chip = offline ? T.offline : hasErr ? T.error : fz === "sf" ? T.sf : T[mode];
    const color = alert ? "#e53935" : fz === "sf" || mode === "cool" ? "var(--gh-ice,#5a6fd6)" : mode === "holiday" ? "var(--gh-ok)" : "var(--gh-cool)";
    const special = fz === "sf" || mode === "cool" || mode === "holiday";
    const short = late ? T.homeOpen : hasErr ? T.homeErr : offline ? T.homeOff : special ? `${T.fridge} ${chip}` : "";
    let wake = 0;
    doors.forEach((d) => { if (d.open && d.age < thr) wake = Math.min(wake || Infinity, thr - d.age + 300); });
    if (anyOpen) wake = Math.min(wake || Infinity, 60000 - (now % 60000) + 500);
    return { ids, T, mode, fz, doors, late, anyOpen, alert, offline, hasErr, err, set1, set2, chip, color, special, short, wake: wake || 0,
      zone: st("myzone"), zoneOpts: h.states[ids.myzone]?.attributes.options || [], coolKnown: !BAD.includes(st("cool")),
      idleText: set1 != null ? `${T.fridge.toLowerCase()} ${degTxt(set1)}` : "",
      ring: { color, noring: true, on: !offline, alert, svg: SVG_FRIDGE, k: "fridge" } };
  };

  /* ================= robot (integrazione Dreame «dreame_vacuum») =================
     robot_entity: vacuum.xxx; le altre entità si ricavano dal suo nome (select.xxx_cleangenius, …) o da robot_entities. */
  const ROBOT_KEYS = {
    genius: "select:cleangenius", gmode: "select:cleangenius_mode", cmode: "select:cleaning_mode",
    empty: "button:start_auto_empty", dry: "button:manual_drying", history: "sensor:cleaning_history", lowwater: "sensor:low_water_warning", tank: "sensor:clean_water_tank_status",
  };
  const hasRobot = (c) => !!c.robot_entity;
  const robotIds = (c) => {
    const oid = String(c.robot_entity || "").split(".")[1] || "", over = c.robot_entities || {};
    const out = { vac: c.robot_entity };
    Object.entries(ROBOT_KEYS).forEach(([k, v]) => { const [d, s] = v.split(":"); out[k] = over[k] || (oid ? `${d}.${oid}_${s}` : ""); });
    return out;
  };
  const ROBOT_STR = {
    it: {
      robot: "Robot", docked: "In base", cleaning: "Pulisce", paused: "In pausa", returning: "Torna", washing: "Lava panni", drying: "Asciuga",
      error: "Errore", water: "Acqua", idle: "Fermo", offline: "Offline", emptying: "Svuota",
      battery: "Batteria", last: "Ultima", parts: "Ricambi", where: "Dove", mode: "Modalità", whole: "Tutta la casa",
      genius: "CleanGenius", custom: "Personalizzata", deep: "Pulizia profonda", start: "Avvia", pause: "Pausa", resume: "Riprendi", home: "Torna alla base", stop: "Ferma", empty: "Svuota", dry: "Asciuga",
      cmodes: { sweeping: "Aspirazione", mopping: "Lavaggio", sweeping_and_mopping: "Aspirazione e lavaggio", mopping_after_sweeping: "Lavaggio dopo aspirazione" },
      gmodes: { vacuum_and_mop: "Aspirazione e lavaggio", mop_after_vacuum: "Lavaggio dopo aspirazione" },
      lineClean: (r, a, t) => `Sta pulendo${r ? ` ${r}` : ""} · ${a} m² in ${t} min`, linePause: (r) => `In pausa${r ? ` · ${r}` : ""}`, lineBack: "Torna alla base",
      lineWash: "La base lava i panni", lineDry: (m) => `Asciuga i panni${m ? ` · mancano ${m}` : ""}`, lineEmpty: "La base svuota il robot",
      lineErr: (e) => `Il robot segnala: ${e}`, lineWater: "Riempi il serbatoio dell'acqua pulita nella base", lineOff: "Il robot non risponde",
      dockDetail: (b, l) => `Batteria ${b}%${l ? ` · pulito ${l}` : ""}`, partsOk: "ok", partsAll: "tutti ok", geniusSub: "il robot sceglie da solo come pulire ogni stanza", deepSub: "più passaggi, più lenta", geniusModes: "Modalità CleanGenius", partsLow: (n, p) => `${n} ${p}%`,
      partNames: { main_brush_left: "spazzola", side_brush_left: "spazz. laterale", filter_left: "filtro", sensor_dirty_left: "sensori", wheel_dirty_left: "ruote" },
      homeClean: (r) => `Robot${r ? ` in ${r}` : " pulisce"}`, homePause: "Robot in pausa", homeBack: "Robot torna alla base", homeWash: "Robot lava i panni", homeErr: "Robot in errore", homeWater: "Robot senza acqua",
      noGeniusMode: "Le modalità di CleanGenius compaiono quando è acceso.", detailsHint: "Mappa e tutte le impostazioni in «Dettagli ›».",
    },
    en: {
      robot: "Robot", docked: "Docked", cleaning: "Cleaning", paused: "Paused", returning: "Returning", washing: "Washing", drying: "Drying",
      error: "Error", water: "Water", idle: "Idle", offline: "Offline", emptying: "Emptying",
      battery: "Battery", last: "Last", parts: "Parts", where: "Where", mode: "Mode", whole: "Whole home",
      genius: "CleanGenius", custom: "Custom", deep: "Deep cleaning", start: "Start", pause: "Pause", resume: "Resume", home: "Back to dock", stop: "Stop", empty: "Empty", dry: "Dry",
      cmodes: { sweeping: "Vacuum", mopping: "Mop", sweeping_and_mopping: "Vacuum and mop", mopping_after_sweeping: "Mop after vacuum" },
      gmodes: { vacuum_and_mop: "Vacuum and mop", mop_after_vacuum: "Mop after vacuum" },
      lineClean: (r, a, t) => `Cleaning${r ? ` ${r}` : ""} · ${a} m² in ${t} min`, linePause: (r) => `Paused${r ? ` · ${r}` : ""}`, lineBack: "Going back to the dock",
      lineWash: "The dock is washing the mops", lineDry: (m) => `Drying the mops${m ? ` · ${m} left` : ""}`, lineEmpty: "The dock is emptying the robot",
      lineErr: (e) => `The robot reports: ${e}`, lineWater: "Refill the clean water tank in the dock", lineOff: "The robot does not answer",
      dockDetail: (b, l) => `Battery ${b}%${l ? ` · cleaned ${l}` : ""}`, partsOk: "ok", partsAll: "all ok", geniusSub: "the robot picks how to clean each room", deepSub: "more passes, slower", geniusModes: "CleanGenius modes", partsLow: (n, p) => `${n} ${p}%`,
      partNames: { main_brush_left: "brush", side_brush_left: "side brush", filter_left: "filter", sensor_dirty_left: "sensors", wheel_dirty_left: "wheels" },
      homeClean: (r) => `Robot${r ? ` in ${r}` : " cleaning"}`, homePause: "Robot paused", homeBack: "Robot going back", homeWash: "Robot washing mops", homeErr: "Robot error", homeWater: "Robot out of water",
      noGeniusMode: "CleanGenius modes appear when it is on.", detailsHint: "Map and all settings in «Details ›».",
    },
  };
  const rstr = (h) => ROBOT_STR[(h?.locale?.language || h?.language || "en").slice(0, 2)] || ROBOT_STR.en;
  const SVG_ROBOT = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M8 6.5h8"/></svg>';
  /* stanze: dalla mappa del robot, con i nomi di robot_room_names («1=Sala da pranzo, 2=Sala, …») */
  const robotRooms = (h, c) => {
    const a = h.states[c.robot_entity]?.attributes || {};
    const map = a.rooms && (a.rooms[a.selected_map] || Object.values(a.rooms)[0]) || [];
    const names = Object.fromEntries(String(c.robot_room_names || "").split(",").map((p) => { const i = p.indexOf("="); return i < 0 ? [] : [p.slice(0, i).trim(), p.slice(i + 1).trim()]; }).filter((p) => p.length === 2));
    return map.map((r) => ({ id: Number(r.id), name: names[r.id] || r.name }));
  };
  /* zone: robot_zones come elenco [{name, rooms: [1, 2]}] oppure testo «Zona giorno=1 2 9; Zona notte=6 8» */
  const robotZones = (c) => {
    const z = c.robot_zones;
    if (Array.isArray(z)) return z.map((x) => ({ name: x.name, rooms: (x.rooms || []).map(Number) })).filter((x) => x.name && x.rooms.length);
    return String(z || "").split(";").map((p) => { const i = p.indexOf("="); return i < 0 ? null : { name: p.slice(0, i).trim(), rooms: p.slice(i + 1).split(/[\s,]+/).filter(Boolean).map(Number) }; }).filter((x) => x && x.name && x.rooms.length);
  };

  const robotModel = (h, c, now, pend = {}) => {
    const T = rstr(h), ids = robotIds(c), v = h.states[ids.vac];
    if (!v) return null;
    const a = v.attributes || {}, st = v.state;
    const rooms = robotRooms(h, c);
    const roomName = (id) => rooms.find((r) => r.id === Number(id))?.name || "";
    const offline = BAD.includes(st);
    const hasErr = st === "error" || a.has_error === true;
    /* il promemoria dell'acqua resta acceso anche a serbatoio riempito: se il serbatoio risulta a posto vince lui */
    const tank = h.states[ids.tank]?.state, tankOk = tank === "installed";
    const lowWater = !tankOk && (a.low_water === true || (!BAD.includes(h.states[ids.lowwater]?.state) && h.states[ids.lowwater]?.state !== "no_warning"));
    let k;
    if (offline) k = "offline";
    else if (hasErr) k = "error";
    else if (lowWater) k = "water";
    else if (a.washing || a.returning_to_wash) k = "washing";
    else if (st === "paused" || a.paused) k = "paused";
    else if (st === "returning" || a.returning) k = "returning";
    else if (st === "cleaning" || a.running) k = "cleaning";
    else if (a.drying) k = "drying";
    else if (a.returning_to_empty || h.states[ids.vac]?.attributes.auto_empty_status === "Emptying") k = "emptying";
    else k = st === "docked" || a.docked ? "docked" : "idle";
    const running = ["cleaning", "paused", "returning", "washing"].includes(k);
    const alert = ["error", "water", "offline"].includes(k);
    const prog = Number(a.cleaning_progress) || 0;
    const room = running ? roomName(a.current_segment) : "";
    const area = a.cleaned_area ?? 0, mins = a.cleaning_time ?? 0, bat = a.battery ?? a.battery_level;
    const dryLeft = Number(a.drying_left) || 0;
    const hist = h.states[ids.history]?.state;
    const lastD = BAD.includes(hist) ? null : new Date(hist);
    const lang = h.locale?.language || h.language || "it";
    const lastTxt = lastD && !isNaN(lastD) ? `${lastD.toLocaleDateString(lang, { weekday: "short" })} ${lastD.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" })}` : "";
    /* ricambi: il più consumato */
    const parts = Object.keys(T.partNames).map((p) => [p, Number(a[p])]).filter(([, x]) => !isNaN(x)).sort((x, y) => x[1] - y[1]);
    const worst = parts[0];
    const color = alert ? "#e53935" : k === "paused" ? "var(--gh-heat)" : k === "drying" ? "var(--gh-ok)" : running ? "var(--gh-blue)" : k === "emptying" ? "var(--gh-blue)" : "var(--gh-mut)";
    const errTxt = a.error && a.error !== "No error" ? a.error : T.error;
    const min = (n) => (n < 60 ? `${n} min` : `${Math.floor(n / 60)} h ${String(n % 60).padStart(2, "0")}`);
    const detail = {
      offline: T.lineOff, error: T.lineErr(errTxt), water: T.lineWater,
      cleaning: [room, `${prog}%`, `${area} m²`].filter(Boolean).join(" · "), paused: T.linePause(room) + ` · ${prog}%`, returning: `${T.lineBack} · ${prog}%`,
      washing: T.lineWash, drying: T.lineDry(dryLeft ? min(dryLeft) : ""), emptying: T.lineEmpty,
      docked: T.dockDetail(bat ?? "–", lastTxt), idle: T.dockDetail(bat ?? "–", lastTxt),
    }[k];
    const line = {
      cleaning: T.lineClean(room, area, mins) + (bat != null ? ` · ${T.battery.toLowerCase()} ${bat}%` : ""), paused: T.linePause(room), returning: T.lineBack,
      washing: T.lineWash, drying: T.lineDry(dryLeft ? min(dryLeft) : ""), emptying: T.lineEmpty, error: T.lineErr(errTxt), water: T.lineWater, offline: T.lineOff,
    }[k] || "";
    const short = { cleaning: T.homeClean(room), paused: T.homePause, returning: T.homeBack, washing: T.homeWash, error: T.homeErr, water: T.homeWater }[k] || "";
    /* modalità: CleanGenius (select cleangenius ≠ off) oppure Personalizzata (cleaning_mode) */
    const gs = h.states[ids.genius]?.state, gm = h.states[ids.gmode], cm = h.states[ids.cmode];
    const snake = (x) => String(x || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "_");
    /* durante la pulizia le select del robot sono «non disponibili»: la modalità in uso si legge dagli attributi */
    const modeRO = running || (BAD.includes(gs) && BAD.includes(cm?.state));
    let genius = !BAD.includes(gs) ? gs !== "off" : a.cleangenius_cleaning === true || (!!a.cleangenius && snake(a.cleangenius) !== "off");
    let deep = !BAD.includes(gs) ? gs === "deep_cleaning" : snake(a.cleangenius) === "deep_cleaning";
    const gmNow = !BAD.includes(gm?.state) ? gm?.state : snake(a.cleangenius_mode), cmNow = !BAD.includes(cm?.state) ? cm?.state : snake(a.cleaning_mode);
    if (pend.rgenius) genius = pend.rgenius.v;
    if (pend.rdeep) deep = pend.rdeep.v;
    const p = running && k !== "washing" ? Math.min(1, prog / 100) : k === "drying" && a.drying_progress ? Math.min(1, Number(a.drying_progress) / 100) : 0;
    return { ids, T, k, running, alert, prog, room, rooms, zones: robotZones(c), bat, lastTxt, worst, detail, line, short, color, genius, deep,
      gmode: pend.rgmode?.v ?? gmNow, gmodeOpts: BAD.includes(gm?.state) ? [] : gm?.attributes.options || [],
      cmode: pend.rcmode?.v ?? cmNow, cmodeOpts: BAD.includes(cm?.state) ? Object.keys(T.cmodes) : cm?.attributes.options || Object.keys(T.cmodes), offline, modeRO,
      wake: running ? 30000 : 0,
      ring: { color, noring: !(running && k !== "washing") && k !== "drying", p, on: k !== "docked" && k !== "idle", alert, svg: SVG_ROBOT, k: "robot" } };
  };

  /* ================= lavatrice (integrazione hOn, nomi in italiano) =================
     washer_prefix: es. «hw80_b14979tu1it» → sensor.hw80_b14979tu1it_stato, …; oppure a mano con washer_entities.
     Da spenta la lavatrice non è in rete: tutte le entità sono «non disponibili». */
  const WASHER_KEYS = {
    conn: "binary_sensor:connettivita", remote: "binary_sensor:controllo_remoto", door: "binary_sensor:porta", doorlock: "binary_sensor:oblo_bloccato",
    state: "sensor:stato", phase: "sensor:fase", prog: "sensor:programma", left: "sensor:tempo_rimanente", rinses: "sensor:risciacqui_rimanenti",
    weight: "sensor:peso_stimato", errors: "sensor:errori", energy: "sensor:consumo_energetico_attuale", delayLeft: "sensor:ritardo_avvio",
    sprog: "select:programma", stemp: "select:temperatura", sspin: "select:centrifuga", delay: "number:partenza_ritardata",
    start: "button:avvia_programma", stop: "button:ferma_programma", pause: "switch:pausa",
  };
  const hasWasher = (c) => !!(c.washer_prefix || c.washer_entities);
  const washerIds = (c) => {
    const p = String(c.washer_prefix || "").trim(), over = c.washer_entities || {};
    const out = {};
    Object.entries(WASHER_KEYS).forEach(([k, v]) => { const [d, s] = v.split(":"); out[k] = over[k] || (p ? `${d}.${p}_${s}` : ""); });
    return out;
  };
  const WSTR = {
    it: {
      washer: "Lavatrice", off: "Spenta", ready: "Accesa", readyR: "Pronta", delayed: "Programmata", weigh: "Pesa", wash: "Lava", rinse: "Risciacqua", spin: "Centrifuga",
      paused: "In pausa", done: "Finita", error: "Errore", run: "Lava",
      phases: ["Pesa", "Lava", "Risciacqua", "Centrifuga"],
      prog: "Programma", temp: "Temperatura", spinL: "Centrifuga", delayL: "Partenza", load: "Bucato", tempSpin: "Temp. · giri", energy: "Energia",
      cold: "Freddo", noSpin: "No", rpm: "giri", remoteShort: "Remote spento sulla lavatrice", endL: "Fine", startL: "Partenza", lastW: "Ultimo lavaggio", doneL: "Finita", now: "subito", inT: (t) => `tra ${t}`, more: "Altri…",
      start: "Avvia", pause: "Pausa", resume: "Riprendi", stop: "Ferma",
      offLine: "Spenta: accendila per vedere programma e comandi", offHint: "Accendila per scegliere il programma", left: (t) => `mancano ${t}`, endsAt: (t) => `finisce alle ${t}`, doneAt: (t) => `alle ${t}`,
      detailRun: (ph, t) => `${ph} · mancano ${t}`, detailRinse: (n, m, t) => `Risciacquo ${n} di ${m} · ${t}`, detailDone: (t) => `Finita alle ${t} · da svuotare`,
      detailDelay: (t) => `Parte tra ${t}`, detailErr: (e) => `Errore ${e}: controlla il display`, sum: (p, t, g) => [p, t, g].filter(Boolean).join(" · "),
      remoteOff: "Comandi dall'app spenti: per usarli premi «Remote» sulla lavatrice.",
      homeRun: (ph, t) => `Lavatrice · ${ph.toLowerCase()} · ${t}`, homeDone: "Lavatrice finita · da svuotare", homeErr: "Lavatrice in errore", homePause: "Lavatrice in pausa", homeDelay: (t) => `Lavatrice parte tra ${t}`,
      detailsHint: "Consumi e tutti i programmi in «Dettagli ›».",
    },
    en: {
      washer: "Washer", off: "Off", ready: "On", readyR: "Ready", delayed: "Scheduled", weigh: "Weighing", wash: "Washing", rinse: "Rinsing", spin: "Spinning",
      paused: "Paused", done: "Done", error: "Error", run: "Washing",
      phases: ["Weigh", "Wash", "Rinse", "Spin"],
      prog: "Program", temp: "Temperature", spinL: "Spin", delayL: "Start", load: "Load", tempSpin: "Temp · rpm", energy: "Energy",
      cold: "Cold", noSpin: "No", rpm: "rpm", remoteShort: "Remote off on the washer", endL: "Ends", startL: "Start", lastW: "Last wash", doneL: "Done", now: "now", inT: (t) => `in ${t}`, more: "More…",
      start: "Start", pause: "Pause", resume: "Resume", stop: "Stop",
      offLine: "Off: turn it on to see program and controls", offHint: "Turn it on to pick a program", left: (t) => `${t} left`, endsAt: (t) => `ends at ${t}`, doneAt: (t) => `at ${t}`,
      detailRun: (ph, t) => `${ph} · ${t} left`, detailRinse: (n, m, t) => `Rinse ${n} of ${m} · ${t}`, detailDone: (t) => `Done at ${t} · unload it`,
      detailDelay: (t) => `Starts in ${t}`, detailErr: (e) => `Error ${e}: check the display`, sum: (p, t, g) => [p, t, g].filter(Boolean).join(" · "),
      remoteOff: "App control is off: press «Remote» on the washer to use these controls.",
      homeRun: (ph, t) => `Washer · ${ph.toLowerCase()} · ${t}`, homeDone: "Washer done · unload it", homeErr: "Washer error", homePause: "Washer paused", homeDelay: (t) => `Washer starts in ${t}`,
      detailsHint: "Energy and all programs in «Details ›».",
    },
  };
  const wstr = (h) => WSTR[(h?.locale?.language || h?.language || "en").slice(0, 2)] || WSTR.en;
  const SVG_WASHER = '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="2.5" width="17" height="19" rx="2.5"/><path d="M3.5 7h17M7 4.8h.01M10 4.8h.01"/><circle cx="12" cy="14" r="4.6"/><path d="M9.5 14.6c.9-.8 1.8.6 2.7-.2s1.6-.5 2.2-.5"/></svg>';
  /* programmi in testa (gli altri dietro «Altri…»), se la lavatrice li ha */
  const WASHER_FAV = ["Eco 40-60", "Cotone", "Misti", "Rapido 57'", "Express 15'", "Delicati"];
  /* durata totale del lavaggio: il tempo rimanente più alto visto da quando è partito (serve per l'anello) */
  const WASH_MAX = {};
  /* premuto Avvia la lavatrice rimanda per un paio di secondi il programma di prima: si tiene quello scelto
     finché non è partita davvero con quello (al massimo WASH_HOLD_MS) */
  const WASH_HOLD = {}, WASH_HOLD_MS = 15000;
  const washerModel = (h, c, now) => {
    const T = wstr(h), ids = washerIds(c);
    const st = (k) => h.states[ids[k]]?.state;
    if (!h.states[ids.state] && !h.states[ids.conn]) return null;
    const state = st("state"), phase = st("phase");
    const offline = BAD.includes(state) || st("conn") === "off";
    const errCode = st("errors");
    const hasErr = !offline && !BAD.includes(errCode) && errCode !== "0" && String(errCode).toLowerCase() !== "none";
    const left = num(h, ids.left), rinses = num(h, ids.rinses), delayLeft = num(h, ids.delayLeft);
    const paused = st("pause") === "on" || ["pause", "paused"].includes(state);
    let k;
    if (offline) k = "off";
    else if (hasErr) k = "error";
    else if (state === "finished") k = "done";
    else if (paused) k = "paused";
    else if (state === "running") k = "run";
    else if (["scheduled", "delayed"].includes(state) || (delayLeft || 0) > 0) k = "delayed";
    else k = "ready";
    const running = ["run", "paused"].includes(k);
    /* fase: pesa, lava, risciacqua (anche le centrifughe fra un risciacquo e l'altro), centrifuga finale */
    const phIdx = k === "done" ? 4 : phase === "weighing" ? 0 : ["washing", "prewash", "heating"].includes(phase) ? 1 : phase === "rinsing" ? 2 : phase === "spinning" ? ((rinses || 0) > 0 ? 2 : 3) : ["drying", "steam"].includes(phase) ? 3 : running ? 1 : -1;
    const phName = phase === "spinning" ? T.spin : phIdx >= 0 && phIdx < 4 ? [T.weigh, T.wash, T.rinse, T.spin][phIdx] : T.run;
    const key = ids.state;
    if (running && left != null) WASH_MAX[key] = Math.max(WASH_MAX[key] || 0, left);
    else if (!running && k !== "done") delete WASH_MAX[key];
    const tot = WASH_MAX[key] || 0;
    const p = k === "done" ? 1 : running && tot && left != null ? Math.min(1, Math.max(0.02, 1 - left / tot)) : 0;
    const lang = h.locale?.language || h.language || "it";
    const hhmm = (d) => d.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" });
    const AT = astr(h);
    const leftTxt = left != null ? AT.min(Math.round(left)) : "";
    const end = running && left != null && k !== "paused" ? new Date(now + left * 60000) : null;
    const doneAt = k === "done" && h.states[ids.state] ? hhmm(new Date(h.states[ids.state].last_changed)) : "";
    const held = WASH_HOLD[key];
    if (held && (now >= held.until || offline || (running && st("sprog") === held.prog))) delete WASH_HOLD[key];
    const hold = WASH_HOLD[key]?.prog;
    const tempV = st("stemp"), spinV = st("sspin"), prog = hold ?? (BAD.includes(st("sprog")) ? st("prog") : st("sprog"));
    const tempTxt = BAD.includes(tempV) ? "" : tempV === "0" ? T.cold : `${tempV}°`;
    const spinTxt = BAD.includes(spinV) ? "" : spinV === "0" ? T.noSpin : spinV;
    const remote = st("remote") === "on";
    const color = k === "error" ? "#e53935" : k === "done" ? "var(--gh-ok)" : k === "paused" ? "var(--gh-heat)" : running ? (phIdx >= 2 ? "var(--gh-cool)" : "var(--gh-blue)") : k === "delayed" || (k === "ready" && remote) ? "var(--gh-blue)" : "var(--gh-mut)";
    const chip = { off: T.off, error: T.error, done: T.done, paused: T.paused, run: phName, delayed: T.delayed, ready: remote ? T.readyR : T.ready }[k];
    /* risciacqui: i rimanenti scendono (2 → 1 → 0); il totale è il più alto visto in questo lavaggio */
    if (running && rinses != null) WASH_MAX[key + ":r"] = Math.max(WASH_MAX[key + ":r"] || 0, rinses);
    else if (!running) delete WASH_MAX[key + ":r"];
    const rinseTot = Math.max(WASH_MAX[key + ":r"] || 0, rinses || 0, 1);
    const detail = {
      off: T.offHint, error: T.detailErr(errCode), done: T.detailDone(doneAt), paused: `${T.paused} · ${T.left(leftTxt)}`,
      run: phIdx === 2 && phase === "rinsing" && rinses != null ? T.detailRinse(rinseTot - rinses + 1 > rinseTot ? rinseTot : rinseTot - rinses + 1, rinseTot, leftTxt) : T.detailRun(phName, leftTxt),
      delayed: T.detailDelay(delayLeft ? AT.min(Math.round(delayLeft)) : ""),
      ready: T.sum(prog && !BAD.includes(prog) ? prog : "", tempTxt, spinTxt ? (spinV === "0" ? T.noSpin : `${spinV} ${T.rpm}`) : "") + (leftTxt ? ` · ${leftTxt}` : ""),
    }[k];
    const short = { run: T.homeRun(phName, leftTxt), paused: T.homePause, done: T.homeDone, error: T.homeErr, delayed: T.homeDelay(delayLeft ? AT.min(Math.round(delayLeft)) : "") }[k] || "";
    const alert = k === "error";
    return { ids, T, k, running, offline, alert, remote, phIdx, phName, left, leftTxt, end: end ? hhmm(end) : "", doneAt, rinses, prog, hold, tempV, spinV, tempTxt, spinTxt,
      weight: num(h, ids.weight), energy: num(h, ids.energy), detail, short, chip, color,
      mini: running || k === "done" || k === "error" || k === "delayed",
      wake: running ? 60000 - (now % 60000) + 500 : 0,
      ring: { color, noring: !(running || k === "done"), p, on: k !== "off" && !(k === "ready" && !remote), alert, svg: SVG_WASHER, k: "washer" } };
  };
  const RING_CSS = `
.ring{position:relative;width:var(--s,34px);height:var(--s,34px);flex:none;display:grid;place-items:center}
.ring svg.r{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.ring .tr{fill:none;stroke:rgba(127,127,140,.28);stroke-width:2.6}
.ring .pr{fill:none;stroke:var(--c);stroke-width:2.6;stroke-linecap:round;transition:stroke-dashoffset .6s ease}
.ring .bg{position:absolute;inset:3.5px;border-radius:50%;background:color-mix(in srgb,var(--c) 15%,transparent)}
.ring.off .bg{background:rgba(127,127,140,.16)}
.ring.alert .tr{stroke:#e53935}
.ring.alert .bg{background:color-mix(in srgb,#e53935 18%,transparent)}
.ring.alert svg.i{color:#e53935}
.ring svg.i{position:relative;width:calc(var(--s,34px) * .5);height:calc(var(--s,34px) * .5);color:var(--c)}
.ring.off svg.i{color:var(--gh-mut,rgba(127,127,140,.9))}
.ring .glow{animation:gh-ovglow 1.8s ease-in-out infinite}
@keyframes gh-ovglow{50%{opacity:.45}}
@media (prefers-reduced-motion:reduce){.ring .glow{animation:none}}
`;

  class GlassHomeCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this._sig = "";
      this._acts = {};
      this._timer = null;
      this._played = {};
      this._sent = {};
    }

    setConfig(config) {
      if (!config) throw new Error("Invalid configuration");
      this._config = { ...DEFAULTS, ...config };
      this._sig = "";
      this._prep("weather", this._config.weather_card);
      this._prep("calendar", this._config.calendar_card);
      if (this.isConnected) { if (this._config.lock_scroll || this._config.debug_fit) this._lock(); else this._unlock(); }
      if (this._hass) this._render();
    }

    set hass(hass) {
      this._hass = hass;
      Object.values(this._emb || {}).forEach((e) => { if (e.el) e.el.hass = hass; });
      const sig = this._signature();
      if (sig !== this._sig) { this._sig = sig; this._render(); }
    }

    /* «niente scorrimento»: la pagina non viene bloccata (così il trascina-giù dell'app ricarica ancora);
       la card misura quanto la pagina sfora lo schermo e se lo toglie con un margine negativo in fondo */
    connectedCallback() {
      this._lock();
      /* tornando sulla vista la card meteo resta com'era (nasconderla la faceva lampeggiare: riquadro vuoto,
         poi di nuovo la card); solo se si rimette davvero a caricare, fotografia finché non è pronta */
      const e = this._emb?.weather, cfg = this._config?.weather_card;
      if (e && e.el && e.shown && cfg) {
        const reload = () => {
          if (!e.shown || !e.el.querySelector(".animated-weather-card.loading")) return;
          e.shown = false;
          e.readyAt = 0;
          const slot = this.shadowRoot && this.shadowRoot.querySelector('[data-slot="weather"]');
          if (slot) slot.classList.remove("in");
          this._showSnap(cfg);
          this._embed("weather", cfg);
        };
        requestAnimationFrame(reload);
        setTimeout(reload, 120);
      }
    }
    disconnectedCallback() { this._unlock(); this._subRO?.disconnect(); clearTimeout(this._sumTimer); }
    _lock() {
      if (!(this._config?.lock_scroll || this._config?.debug_fit) || this._locked) return;
      this._locked = true;
      this._onResize = () => this._fit();
      window.addEventListener("resize", this._onResize);
      this._fitTimer = setInterval(() => this._fit(), 2000);
      requestAnimationFrame(() => this._fit());
    }
    _unlock() {
      if (!this._locked) return;
      this._locked = false;
      window.removeEventListener("resize", this._onResize);
      clearInterval(this._fitTimer);
      this._setFit(0);
    }
    _fit() {
      const w = this.shadowRoot?.querySelector(".wrap");
      if (!w || !this._locked) return;
      if (!this._config.lock_scroll || !window.matchMedia("(max-width: 767px)").matches) {
        this._setFit(0);
        if (this._config.debug_fit) this._debug(document.scrollingElement || document.documentElement, 0);
        return;
      }
      const doc = document.scrollingElement || document.documentElement;
      /* quanto sfora la pagina con l'accorciamento attuale, più l'accorciamento stesso = sforamento vero */
      const natural = w.offsetHeight;
      const over = doc.scrollHeight - window.innerHeight + (this._fitPx || 0);
      const px = Math.max(0, Math.min(Math.ceil(over), Math.max(0, natural - 200)));
      if (px !== this._fitPx) this._setFit(px);
      if (this._config.debug_fit) this._debug(doc, over);
    }
    /* la card dichiara un'altezza più bassa del contenuto: il contenuto si vede tutto,
       ma la griglia della vista usa l'altezza dichiarata e la pagina si accorcia davvero */
    _setFit(px) {
      const w = this.shadowRoot?.querySelector(".wrap");
      this._fitPx = px;
      if (!px || !w) { this.style.height = ""; this.style.overflow = ""; return; }
      this.style.display = "block";
      this.style.overflow = "visible";
      this.style.height = `${w.offsetHeight - px}px`;
    }

    /* diagnosi: chi scorre davvero e con quali misure */
    _debug(doc, over) {
      let box = this.shadowRoot.querySelector(".dbg");
      if (!box) { box = document.createElement("div"); box.className = "dbg"; this.shadowRoot.querySelector(".wrap")?.appendChild(box); }
      if (!box.isConnected) return;
      const scrollers = [];
      let n = this;
      for (let i = 0; i < 40 && n; i++) {
        n = n.parentNode || n.host;
        if (n instanceof Element) {
          const cs = getComputedStyle(n);
          if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1)
            scrollers.push(`${n.tagName.toLowerCase()}${n.id ? "#" + n.id : ""} ${n.scrollHeight}/${n.clientHeight} y${Math.round(n.scrollTop)}`);
        }
      }
      const r = this.getBoundingClientRect(), vv = window.visualViewport;
      box.textContent = `v${VERSION} doc ${doc.scrollHeight}/${window.innerHeight} vv ${vv ? Math.round(vv.height) : "-"} y${Math.round(window.scrollY)} · fit ${this._fitPx || 0} over ${Math.round(over)} · card ${Math.round(r.top)}→${Math.round(r.bottom)} · scorrono: ${scrollers.join(" | ") || "nessuno"}`;
    }

    getCardSize() { return 6; }
    getGridOptions() { return { columns: "full", rows: "auto" }; }

    _t(k) {
      const lang = (this._hass?.locale?.language || this._hass?.language || "en").slice(0, 2);
      return (STR[lang] || STR.en)[k];
    }

    _ids() {
      const c = this._config, ids = [...(c.climate_entities || [])];
      ["temperature_entity", "humidity_entity", "covers_open_entity", "covers_slit_entity", "solar_power_entity", "solar_energy_entity", "person_1", "person_2"].forEach((k) => c[k] && ids.push(c[k]));
      for (let i = 1; i <= 4; i++) ["script", "name_entity"].forEach((k) => c[`scene_${i}_${k}`] && ids.push(c[`scene_${i}_${k}`]));
      (c.calendar_card?.entities || []).forEach((e) => ids.push(typeof e === "string" ? e : e.entity));
      ["tip_1_entity", "tip_2_entity", "greeting_entity", "alarm_entity", "scenes_active_since", "power_fail_entity", "ups_status_entity", "ups_runtime_entity", "lights_entity", "doorbell_entity"].forEach((k) => c[k] && ids.push(c[k]));
      (c.alert_entities || []).forEach((e) => ids.push(e));
      this._list(c.activity_entities).forEach((e) => ids.push(e));
      if (c.activity_owner_entity) ids.push(c.activity_owner_entity);
      ["subtitle_entity", "subtitle_accent_entity", "alarm_memory_entity", "alarm_active_entity"].forEach((k) => c[k] && ids.push(c[k]));
      Object.values(this._map(c.activity_texts)).forEach((e) => ids.push(e));
      if (hasOven(c)) { const o = ovenIds(c, false), l = ovenIds(c, true); ids.push(...Object.values(o), ...Object.values(l)); }
      if (hasFridge(c)) ids.push(...Object.values(fridgeIds(c)));
      if (hasRobot(c)) ids.push(...Object.values(robotIds(c)));
      if (hasWasher(c)) ids.push(...Object.values(washerIds(c)));
      for (let i = 1; i <= 6; i++) if (c[`pill_${i}_passthrough_entity`]) ids.push(c[`pill_${i}_passthrough_entity`]);
      const lg = c.lights_entity && this._hass.states[c.lights_entity];
      if (lg && Array.isArray(lg.attributes.entity_id)) ids.push(...lg.attributes.entity_id);
      for (let i = 1; i <= 6; i++) this._list(c[`pill_${i}_entity`]).forEach((e) => {
        ids.push(e);
        const s = this._hass.states[e];
        if (e.startsWith("light.") && Array.isArray(s?.attributes.entity_id)) ids.push(...s.attributes.entity_id);
      });
      return ids;
    }
    _signature() {
      const h = this._hass;
      return (h.themes?.darkMode ? "d" : "l") + (h.user?.id || "") + new Date().getHours() + this._ids().map((id) => {
        const s = h.states[id];
        if (!s) return "-";
        const a = s.attributes;
        const extra = "";
        return `${s.state}|${a.hvac_action || ""}|${a.last_triggered || ""}|${a.entity_picture || ""}|${extra}`;
      }).join(";");
    }
    _list(v) { return !v ? [] : Array.isArray(v) ? v : [v]; }
    _map(s) {
      return Object.fromEntries(String(s || "").split(",").map((p) => { const i = p.indexOf("="); return i < 0 ? [] : [p.slice(0, i).trim(), p.slice(i + 1).trim()]; }).filter((p) => p.length === 2 && p[0]));
    }
    _first(name) { return String(name || "").split(/\s+/)[0]; }
    /* alarm_active_entity: sensore «allarme in corso» per le centrali che, mentre suonano, lasciano
       il pannello sulla modalità inserita. Acceso, l'antifurto si mostra come «triggered» */
    _alarmSensor() { const s = this._hass.states[this._config.alarm_active_entity]; return s && s.state === "on" ? s : null; }
    _alarmShown(al) {
      const c = this._config;
      return al && this._alarmSensor() && (!c.alarm_entity || al.entity_id === c.alarm_entity) ? { ...al, state: "triggered" } : al;
    }


    _fmt(n, d = 1) {
      if (n == null) return "–";
      return n.toLocaleString(this._hass.locale?.language || this._hass.language || "en", { maximumFractionDigits: d });
    }

    _room(id) {
      const h = this._hass, ent = h.entities?.[id];
      let area = ent?.area_id;
      if (!area && ent?.device_id) area = h.devices?.[ent.device_id]?.area_id;
      if (area && h.areas?.[area]) return h.areas[area].name;
      return h.states[id]?.attributes.friendly_name || id;
    }

    /* ---------- dati ---------- */
    _climate() {
      const h = this._hass, c = this._config;
      const act = { heating: [], cooling: [], drying: [] };
      (c.climate_entities || []).forEach((id) => {
        const a = h.states[id]?.attributes.hvac_action;
        if (act[a]) act[a].push(this._room(id));
      });
      const mode = act.heating.length ? "heat" : act.cooling.length ? "cool" : act.drying.length ? "dry" : "idle";
      /* nomi a mano («Camera Matrimoniale=Camera»), altrimenti con due stanze lunghe la prima parola */
      const ren = Object.fromEntries(String(c.room_names || "").split(",").map((p) => p.split("=").map((x) => x.trim())).filter((p) => p.length === 2 && p[0]));
      let list = [...new Set(mode === "heat" ? act.heating : mode === "cool" ? act.cooling : act.drying)].map((n) => ren[n] || n);
      if (list.length === 2 && list.join("").length > 20) list = [...new Set(list.map((n) => n.split(/\s+/)[0]))];
      let what = "";
      if (mode !== "idle") {
        const verb = this._t(mode === "heat" ? "heats" : mode === "cool" ? "cools" : "dries");
        what = list.length === 1 ? `${verb} ${list[0]}` : list.length === 2 ? `${verb} ${list[0]} ${this._t("and")} ${list[1]}` : `${verb} ${list.length} ${this._t("rooms")}`;
      } else if ((c.climate_entities || []).length) what = this._t("idle");
      const parts = [];
      const t = num(h, c.temperature_entity), hu = num(h, c.humidity_entity);
      if (t != null) parts.push(`${this._fmt(t)} °C`);
      if (hu != null && !(c.humidity_tap_action && c.humidity_tap_action.action !== "none")) parts.push(`${this._fmt(hu, 0)}%`);
      this._hum = hu;
      if (what) parts.push(what);
      return { mode, text: parts.join(" · ") };
    }

    _viewer() {
      const h = this._hass, c = this._config, uid = h.user?.id;
      const ps = [c.person_1, c.person_2].filter(Boolean);
      return ps.find((p) => h.states[p]?.attributes.user_id === uid) || null;
    }

    /* ---------- disegno ---------- */
    _render() {
      const h = this._hass, c = this._config;
      if (!h || !c) return;
      this._acts = {};
      const scheme = h.themes?.darkMode ? "dark" : "light";
      const out = [];
      const act = (key, tap, hold, entity) => { this._acts[key] = { tap, hold, entity }; return `data-k="${key}"`; };
      const title = (txt, extra = "") => (c.show_titles ? `<div class="sect"><span>${esc(txt)}</span>${extra}</div>` : "");

      /* saluto */
      if (c.show_greeting) {
        const g = this._greeting();
        /* mentre suona il citofono la riga sotto dice solo quello e il tocco porta a rispondere */
        const ring = this._ringing();
        if (ring) Object.assign(g, { sub: c.doorbell_text || this._t("doorbell"), fits: [], html: null, alert: true });
        this._fits = g.fits.length > 1 ? g.fits : null;
        this._fitsHtml = this._fits && g.html ? g.html : null;
        const list = !ring && g.all?.length ? g.all : null;
        if (!list) this._sumOpen = false;
        const sumTap = list ? { action: "gh-summary" } : null;
        const sumBox = list && this._sumOpen ? `<div class="sumbox surf" data-k="sumclose">${list.map((x) => `<div class="si s${x.tier}"><i></i><span>${esc(x.t)}</span></div>`).join("")}</div>` : "";
        if (list) this._acts.sumclose = { tap: { action: "gh-summary" } };
        out.push(`<div class="hi${sumBox ? " open" : ""}" ${act("greeting", (ring && c.doorbell_tap_action) || sumTap || c.greeting_tap_action, ring ? null : c.greeting_hold_action)}><h2>${esc(g.title)}</h2>${g.sub ? `<p${this._fits || g.fits?.length === 1 ? " data-fit" : ""}${g.alert ? ` class="alert${ring ? " ringing" : ""}"` : g.accent ? ' class="accent"' : ""}>${g.html ? g.html[0] : esc(g.sub)}</p>` : ""}${sumBox}</div>`);
      }
      /* pillole */
      const pills = [];
      for (let i = 1; i <= 6; i++) {
        const p = this._pill(i);
        if (p) pills.push(`<div class="pill surf${p.text === "" ? " solo" : ""}${p.alert ? " alert" : ""}${p.ring ? " ringing" : ""}${String(p.text).length > 3 ? " long" : ""}" style="--c:${p.color}" ${act("pill" + i, c[`pill_${i}_tap_action`] || { action: "more-info" }, null, p.entity)}><ha-icon icon="${esc(p.icon)}"></ha-icon>${p.text !== "" ? `<span>${esc(p.text)}</span>` : ""}</div>`);
      }
      if (pills.length) out.push(`<div class="pills${pills.length > 5 ? " many" : ""}">${pills.join("")}</div>`);
      /* meteo */
      /* meteo: una card esterna (di solito la Animated Weather Card) incorporata così com'è;
         la card decide altezza e angoli e ci appoggia sopra il consiglio del momento */
      /* «side»: come i widget dell'iPhone, calendario (disegnato qui) a sinistra e meteo a destra, quadrati */
      if (c.weather_layout === "side" && c.weather_card?.type && c.calendar_card) {
        const tip = this._tip();
        const hl = this._hiLo();
        out.push(`<div class="duo">${this._calTile(act)}<div class="wx surf side"><div class="snap"></div><div class="slot${this._emb?.weather?.shown ? " in" : ""}" data-slot="weather"></div>${hl ? `<div class="hl">${hl}</div>` : ""}${tip ? `<span class="tip" title="${esc(tip.text)}" aria-label="${esc(tip.text)}"><ha-icon icon="${esc(tip.icon)}"></ha-icon><span>${esc(tip.text)}</span></span>` : ""}</div></div>`);
      } else {
      if (c.calendar_card?.type && (!c.calendar_hide_empty || this._calendarHasEvents())) out.push(`<div class="cal surf"><div class="slot${this._emb?.calendar?.shown ? " in" : ""}" data-slot="calendar"></div></div>`);
      if (c.weather_card?.type) {
        const tip = this._tip();
        out.push(`<div class="wx surf" style="height:${Number(c.weather_height) || 160}px"><div class="snap"></div><div class="slot${this._emb?.weather?.shown ? " in" : ""}" data-slot="weather"></div>${tip ? `<span class="tip"><ha-icon icon="${esc(tip.icon)}"></ha-icon>${esc(tip.text)}</span>` : ""}</div>`);
      }
      }

      /* riquadri */
      const tiles = [], top = [];
      if ((c.climate_entities || []).length || c.temperature_entity) {
        const cl = this._climate();
        const col = cl.mode === "heat" ? "var(--gh-heat)" : cl.mode === "cool" ? "var(--gh-cool)" : cl.mode === "dry" ? "var(--gh-blue)" : "var(--gh-mut)";
        top.push(`<div class="tile wide surf${cl.mode !== "idle" ? " on" : ""}" data-hv="${cl.mode}" style="--c:${col}" ${act("climate", c.climate_tap_action, c.climate_hold_action, (c.climate_entities || [])[0])}>
          <div class="ico">${SVG.thermo}</div><div class="t"><div class="n">${esc(c.climate_name || this._t("climate"))}</div><div class="v">${esc(cl.text)}</div></div>${this._hum != null && c.humidity_tap_action && c.humidity_tap_action.action !== "none" ? `<div class="hum" ${act("humidity", c.humidity_tap_action, null, c.humidity_entity)}>${SVG.drop}${this._fmt(this._hum, 0)}%</div>` : ""}</div>`);
      }
      /* elettrodomestici: sempre visibile, sotto Clima; l'icona del forno solo se va o c'è un problema */
      clearTimeout(this._applTimer);
      if (hasOven(c) || hasFridge(c) || hasRobot(c) || hasWasher(c)) {
        const T = astr(h), now = Date.now();
        const m = hasOven(c) ? ovenModel(h, c, now) : null;
        const f = hasFridge(c) ? fridgeModel(h, c, now) : null;
        const r = hasRobot(c) ? robotModel(h, c, now) : null;
        const w = hasWasher(c) ? washerModel(h, c, now) : null;
        /* frigo, lavatrice, robot, forno; compaiono solo quando lavorano, hanno finito o hanno un problema */
        const rMini = r && (r.running || r.alert);
        const minis = (f && (f.alert || f.special) ? ringHtml(f.ring, 34) : "") + (w && w.mini ? ringHtml(w.ring, 34) : "") + (rMini ? ringHtml(r.ring, 34) : "") + (m && m.mini ? ringHtml(m.ring, 34) : "");
        const busy = [f?.short, w?.short, r?.short, m?.short].filter(Boolean);
        const alert = !!(m?.alert || f?.alert || r?.alert || w?.alert);
        const text = busy.length ? busy.join(" · ") : [T.allIdle, f?.idleText].filter(Boolean).join(" · ");
        /* icona a sinistra come gli altri riquadri: grigia se tutto è fermo, del colore di chi lavora, rossa se c'è un problema */
        const icol = alert ? "#e53935" : m?.anyOn ? "var(--gh-heat)" : r?.running ? "var(--gh-blue)" : w?.running ? w.color : w?.k === "done" || m?.up.k === "done" ? "var(--gh-ok)" : f?.special ? f.color : "";
        top.push(`<div class="tile wide surf appl${icol ? " on-ico" : ""}" style="--c:${icol || "var(--gh-mut)"}" ${act("appliances", c.appliances_tap_action || { action: "none" }, null, m?.ids.job || f?.ids.set1 || r?.ids.vac || w?.ids.state)}><div class="ico">${SVG.appliances}</div><div class="t"><div class="n">${esc(c.appliances_name || T.appliances)}</div><div class="v${alert ? " alert" : ""}">${esc(text)}</div></div><div class="minis">${minis}</div></div>`);
        const wake = Math.min(m?.wake || Infinity, f?.wake || Infinity, r?.wake || Infinity, w?.wake || Infinity);
        if (wake !== Infinity) this._applTimer = setTimeout(() => { this._sig = ""; this._render(); }, wake);
      }
      if (c.covers_open_entity) {
        const n = num(h, c.covers_open_entity) || 0, sl = num(h, c.covers_slit_entity) || 0;
        let v = n > 0 ? `${n} ${this._t(n === 1 ? "openOne" : "open")}` : this._t("allClosed");
        if (sl > 0) v += ` · ${sl} ${this._t("slit")}`;
        tiles.push(`<div class="tile surf${n > 0 ? " on" : ""}" style="--c:var(--gh-blue)" ${act("covers", c.covers_tap_action, c.covers_hold_action, c.covers_open_entity)}>
          <div class="ico">${n > 0 ? SVG.shutter : SVG.shutterClosed}</div><div class="t"><div class="n">${esc(c.covers_name || this._t("covers"))}</div><div class="v">${esc(v)}</div></div></div>`);
      }
      if (c.solar_power_entity) {
        const p = num(h, c.solar_power_entity), e = num(h, c.solar_energy_entity);
        const unit = h.states[c.solar_power_entity]?.attributes.unit_of_measurement || "W";
        const on = p != null && p * (unit === "kW" ? 1000 : 1) > (c.solar_min_power ?? 10);
        const kwh = e != null ? `${this._fmt(e, 2)} kWh` : "";
        /* corto (riquadri stretti): mentre produce la potenza, da fermo i kWh di oggi; lo stato lo dice l'icona */
        const v = c.solar_compact
          ? on ? `${this._fmt(p, unit === "kW" ? 2 : 0)} ${unit}` : e != null ? `${this._fmt(e, 1)} kWh ${this._t("today")}` : this._t("stopped")
          : on ? [`${this._fmt(p, unit === "kW" ? 2 : 0)} ${unit}`, kwh].filter(Boolean).join(" · ") : [this._t("stopped"), kwh].filter(Boolean).join(" · ");
        tiles.push(`<div class="tile surf${on ? " on" : ""}" style="--c:var(--gh-sun)" ${act("solar", c.solar_tap_action, c.solar_hold_action, c.solar_power_entity)}>
          <div class="ico">${SVG.solar}</div><div class="t"><div class="n">${esc(c.solar_name || this._t("solar"))}</div><div class="v">${esc(v)}</div></div></div>`);
      }
      /* climate_last: prima i riquadri piccoli (tapparelle, fotovoltaico), sotto Clima ed elettrodomestici */
      const allTiles = c.climate_last ? [...tiles, ...top] : [...top, ...tiles];
      if (allTiles.length) out.push(title(c.title_home || this._t("home")) + `<div class="grid">${allTiles.join("")}</div>`);

      /* persone + entra/esci */
      const ppl = [c.person_1, c.person_2].filter((p) => p && h.states[p]);
      if (ppl.length) {
        const viewer = this._viewer();
        const atHome = viewer ? h.states[viewer].state === "home" : false;
        /* giro in corso (Entra/Esci, box) e chi l'ha lanciato: dal nome nell'entita (box_fase_federico)
           o dal testo che comincia col nome (casa_descrizione: «Denise · Rientro a piedi») */
        const idle = this._list(c.activity_idle_state);
        const running = this._list(c.activity_entities).filter((e) => { const s = h.states[e]; return s && !idle.includes(s.state) && !["unavailable", "unknown", ""].includes(s.state); });
        const owners = new Set();
        const ownerFor = this._list(c.activity_owner_for);
        running.forEach((e) => {
          const p = ppl.find((pp) => e.includes(pp.split(".")[1]));
          if (p) { owners.add(p); return; }
          if (ownerFor.length && !ownerFor.includes(e)) return;
          const txt = String(h.states[c.activity_owner_entity]?.state || "").toLowerCase();
          const q = ppl.find((pp) => { const n = String(h.states[pp].attributes.friendly_name || "").toLowerCase(); return n && txt.startsWith(n); });
          if (q) owners.add(q);
        });
        /* chi guarda davanti, gli altri dietro e un po' sovrapposti */
        const order = ppl.map((p, i) => [p, i]).sort((a, b) => (b[0] === viewer) - (a[0] === viewer));
        const avs = order.map(([p, i], k) => {
          const s = h.states[p], pic = s.attributes.entity_picture;
          const ring = owners.has(p) ? "var(--gh-orange)" : s.state === "home" ? "var(--gh-ok)" : "rgba(127,127,140,.55)";
          const ini = (s.attributes.friendly_name || p).split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
          return `<div class="av p${i + 1} ${k === 0 ? "front" : "behind"}" style="--ring:${ring};${pic ? `background-image:url('${esc(pic)}')` : ""}" title="${esc(s.attributes.friendly_name)}" ${act("person" + (i + 1), c[`person_${i + 1}_tap_action`] || { action: "more-info" }, null, p)}>${pic ? "" : esc(ini)}</div>`;
        }).join("");
        const b1 = atHome
          ? `<button style="--c:var(--gh-orange)" ${act("enter", c.enter_tap_action, null)}>${SVG.leave}${esc(this._t("leave"))}</button>`
          : `<button style="--c:var(--gh-ok)" ${act("enter", c.enter_tap_action, null)}>${SVG.enter}${esc(this._t("enter"))}</button>`;
        const b2 = c.show_box ? `<button style="--c:var(--gh-blue)" ${act("box", c.box_tap_action, null)}>${SVG.garage}${esc(this._t(atHome ? "leaveBox" : "enterBox"))}</button>` : "";
        /* icona del giro tra le foto e i tasti: apre il pop-up delle attivita */
        const run = running.length
          ? `<button class="run" style="--c:var(--gh-orange)" title="${esc(this._t("running"))}" ${act("activity", c.activity_tap_action, null)}><i></i><ha-icon icon="mdi:history"></ha-icon></button>`
          : "";
        out.push(title(c.title_people || this._t("people")) + `<div class="ee surf"><div class="ppl">${avs}</div>${run}<div class="eeb">${b1}${b2}</div></div>`);
      }

      /* scenari */
      const viewer = this._viewer();
      const atHome = viewer ? h.states[viewer].state === "home" : true;
      const scenes = [];
      let nextExpiry = 0;
      for (let i = 1; i <= 4; i++) {
        let script = c[`scene_${i}_script`];
        if (!script && !c[`scene_${i}_name`]) continue;
        if (c[`scene_${i}_only_home`] && !atHome) continue;
        let name = c[`scene_${i}_name`] || "";
        let icon = c[`scene_${i}_icon`] || "mdi:palette-outline", swap = false;
        const ne = c[`scene_${i}_name_entity`] && h.states[c[`scene_${i}_name_entity`]];
        /* scene_N_home_map: «notte=script.x|Nome|mdi:icona, …» → a chi è a casa, in quello stato,
           il tasto diventa un altro script (fuori casa resta quello normale) */
        if (ne && atHome && c[`scene_${i}_home_map`]) {
          const hm = String(c[`scene_${i}_home_map`]).split(",").map((p) => p.split("=").map((x) => x.trim())).find((p) => p.length === 2 && p[0] === ne.state);
          if (hm) {
            const [s2, n2, i2] = hm[1].split("|").map((x) => x.trim());
            if (s2 && h.states[s2]) { script = s2; name = n2 || h.states[s2].attributes.friendly_name || s2; if (i2) icon = i2; swap = !!i2; }
          }
        }
        if (ne && !swap) {
          const f = h.formatEntityState ? h.formatEntityState(ne) : ne.state;
          name = name || f.charAt(0).toUpperCase() + f.slice(1);
          /* «mattino=mdi:weather-sunset-up, giorno=mdi:weather-sunny» */
          const map = Object.fromEntries(String(c[`scene_${i}_icon_map`] || "").split(",").map((p) => p.split("=").map((x) => x.trim())).filter((p) => p.length === 2 && p[0]));
          if (map[ne.state]) icon = map[ne.state];
          else if (ne.attributes.icon) icon = ne.attributes.icon;
        }
        name = name || h.states[script]?.attributes.friendly_name || script;
        const runAct = script ? { action: "perform-action", perform_action: "script.turn_on", target: { entity_id: script } } : null;
        const tap = c.scene_trigger === "tap" ? runAct : { action: "none" };
        const hold = c.scene_trigger === "tap" ? null : runAct;
        /* la spunta parte quando lo script risulta avviato (last_triggered), una volta sola:
           se la card si ridisegna a metà, l'animazione riprende dal punto giusto */
        let ok = "", sent = "";
        const lt = script && h.states[script]?.attributes.last_triggered;
        const key = "scene" + i;
        if (lt && Date.now() - new Date(lt).getTime() < 10000) {
          const p = this._played[script];
          if (!p || p.lt !== lt) this._played[script] = { lt, at: Date.now() };
          const age = Date.now() - this._played[script].at;
          if (age < 2200) {
            ok = `<div class="ok" style="--d:-${age}ms"><span class="ring"></span><span class="dot">${SVG.check}</span><i></i><i></i><i></i><i></i><i></i><i></i></div>`;
            nextExpiry = nextExpiry ? Math.min(nextExpiry, 2250 - age) : 2250 - age;
          }
          delete this._sent[key];
        }
        if (!ok && this._sent[key] && Date.now() - this._sent[key] < 5000) {
          sent = " sent";
          const left = 5000 - (Date.now() - this._sent[key]);
          nextExpiry = nextExpiry ? Math.min(nextExpiry, left) : left;
        }
        const col = c[`scene_${i}_color`] || ["var(--gh-sun)", "var(--gh-violet)", "var(--gh-blue)", "var(--gh-ok)"][i - 1];
        /* attivo = lanciato dopo l'ultimo cambio dell'entità di riferimento (per esempio la fascia oraria) */
        const ref = c.scenes_active_since && h.states[c.scenes_active_since];
        const on = !!(lt && ref?.last_changed && new Date(lt) > new Date(ref.last_changed)) ? " on" : "";
        scenes.push(`<div class="sc surf${on}${c[`scene_${i}_highlight`] ? " cur" : ""}${sent}" style="--c:${col};--hold:${HOLD_MS}ms" ${act(key, tap, hold, script)}><span class="fill"></span><ha-icon icon="${esc(icon)}"></ha-icon><span class="lbl">${esc(name)}</span>${ok}</div>`);
      }
      if (scenes.length) {
        const all = c.all_tap_action && c.all_tap_action.action !== "none" ? `<span class="all" ${act("all", c.all_tap_action, null)}>${esc(this._t("all"))} ›</span>` : "";
        out.push(title(c.title_scenes || this._t("scenes"), all) + `<div class="scen" style="grid-template-columns:repeat(${scenes.length},1fr)">${scenes.join("")}</div>`);
      }

      const mt = Number(c.margin_top) || 0;
      // inset 0 conta come impostato (riquadri compatti, margine dato dal tema)
      const hasInset = c.inset != null && c.inset !== "";
      /* card_css: ritocchi di stile dalla configurazione, senza una nuova versione del file */
      this.shadowRoot.innerHTML = `<style>${CSS}${hasOven(c) || hasFridge(c) || hasRobot(c) || hasWasher(c) ? RING_CSS.replace(/\.ring/g, ".minis .ring") : ""}${c.card_css ? String(c.card_css).replace(/<\/style/gi, "") : ""}</style><div class="wrap" data-style="${esc(c.style)}" data-scheme="${scheme}"${c.compact ? " data-compact" : ""}${c.big_enter_buttons ? " data-bigee" : ""}${hasInset ? " data-inset" : ""} style="${mt ? `margin-top:${mt}px;` : ""}${hasInset ? `--gh-in:${Number(c.inset)}px;` : ""}${c.tile_gap ? `--gh-tg:${Number(c.tile_gap)}px;` : ""}${c.row_gap != null && c.row_gap !== "" ? `--gh-rg:${Number(c.row_gap)}px;` : ""}">${out.join("")}</div>`;
      this._wire();
      this._fitSub();
      this._attachWeather();
      if (this._locked && this._fitPx) this._setFit(this._fitPx);
      clearTimeout(this._timer);
      if (nextExpiry) this._timer = setTimeout(() => { this._sig = ""; this._render(); }, nextExpiry + 50);
    }

    /* ---------- saluto, pillole, meteo ---------- */
    _greeting() {
      const h = this._hass, c = this._config;
      const ge = c.greeting_entity && h.states[c.greeting_entity];
      let sal = ge ? this._map(c.greeting_map)[ge.state] : "";
      if (!sal) {
        const hr = new Date().getHours();
        sal = this._t(hr >= 22 || hr < 6 ? "gNight" : hr < 13 ? "gMorning" : hr < 18 ? "gAfternoon" : "gEvening");
      }
      const viewer = this._viewer();
      const name = this._first(viewer ? h.states[viewer].attributes.friendly_name : h.user?.name);
      if (c.subtitle_mode === "summary" && !c.title) return { title: name ? `${sal}, ${name}` : sal, ...this._summary() };
      /* ogni avviso: t = testo intero, s = testo corto, p = priorità (si toglie prima la più bassa) */
      const parts = [];
      const add = (t, sh, p) => parts.push({ t, s: sh || t, p });
      const on = (s) => s && ["on", "open", "unlocked", "problem"].includes(s.state);
      const ppl = [c.person_1, c.person_2].filter((p) => p && h.states[p]);
      const empty = ppl.length > 0 && ppl.every((p) => h.states[p].state !== "home");
      /* 1. manca la corrente: rete giù oppure UPS non più «online» */
      const fail = c.power_fail_entity && h.states[c.power_fail_entity];
      const ups = c.ups_status_entity && h.states[c.ups_status_entity];
      const upsBad = ups && !["unknown", "unavailable"].includes(ups.state) && String(ups.state).toLowerCase() !== String(c.ups_ok_state || "Online").toLowerCase();
      if (on(fail) || upsBad) {
        const run = num(h, c.ups_runtime_entity);
        const rt = run != null ? `, ${this._t("runtime")} ${Math.round(run)} min` : "";
        add(this._t("powerOut") + rt, this._t("powerOutS") + (run != null ? `, ${Math.round(run)} min` : ""), 100);
      }
      /* 2. casa vuota con l'antifurto spento */
      const al = c.alarm_entity && h.states[c.alarm_entity];
      if (empty && al && al.state === "disarmed") add(this._t("emptyDisarmed"), this._t("emptyDisarmedS"), 90);
      /* 3. porte e box aperti, con il testo scelto */
      const names = this._map(c.alert_names), shorts = this._map(c.alert_short_names);
      (c.alert_entities || []).forEach((e, i) => {
        const s = h.states[e];
        if (on(s)) add(names[e] || s.attributes.friendly_name || e, shorts[e], 70 - i);
      });
      /* 4. luci accese a casa vuota */
      if (empty && c.lights_entity && h.states[c.lights_entity]) {
        const g = h.states[c.lights_entity], members = Array.isArray(g.attributes.entity_id) ? g.attributes.entity_id : [c.lights_entity];
        const n = members.filter((e) => h.states[e]?.state === "on").length;
        if (n > 0) add(n === 1 ? this._t("oneLightEmpty") : this._t("lightsEmpty").replace("{n}", n), n === 1 ? this._t("oneLightEmptyS") : this._t("lightsEmptyS").replace("{n}", n), 40);
      }
      /* 5. antifurto, sempre */
      if (al && !(empty && al.state === "disarmed")) {
        const sa = this._alarmShown(al), lab = this._map(c.alarm_names)[sa.state] || (h.formatEntityState ? h.formatEntityState(sa) : sa.state);
        add(`${c.alarm_prefix ?? this._t("alarm")} ${lab}`.trim(), null, 80);
      }
      /* 6. l'altra persona, solo se richiesto */
      if (c.subtitle_people) ppl.filter((p) => p !== viewer).forEach((p) => {
        const s = h.states[p];
        add(`${this._first(s.attributes.friendly_name)} ${this._t(s.state === "home" ? "athome" : "away")}`, null, 30);
      });
      const alertSub = parts.length > 0 && (c.alert_entities || []).some((e) => on(h.states[e]));
      const se = c.subtitle_entity && h.states[c.subtitle_entity];
      const seText = se && !["unknown", "unavailable", ""].includes(se.state) ? se.state : "";
      /* riga unica: prima i testi interi, poi i corti, poi via gli avvisi meno importanti con «+n»;
         la scelta la fa _fitSub misurando la larghezza vera */
      const fits = [];
      if (parts.length) {
        fits.push(parts.map((x) => x.t).join(" · "), parts.map((x) => x.s).join(" · "));
        const keep = [...parts];
        while (keep.length > 1) {
          keep.splice(keep.indexOf(keep.reduce((a, b) => (b.p < a.p ? b : a))), 1);
          fits.push(`${keep.map((x) => x.s).join(" · ")} · +${parts.length - keep.length}`);
        }
      }
      const sub = fits[0] || seText || c.subtitle_ok || "";
      const accent = !parts.length && !!seText && on(c.subtitle_accent_entity && h.states[c.subtitle_accent_entity]);
      return { title: c.title || (name ? `${sal}, ${name}` : sal), sub, fits, alert: alertSub && !!c.title, accent };
    }


    /* sottotitolo «riassunto» della Home: dice solo quello che le pillole non dicono.
       1 problemi (rosso), 2 cose in corso, 3 fatti degli ultimi minuti; se non c'è niente «Tutto regolare».
       Una riga sola: se non ci sta, prima i testi corti, poi via le voci meno importanti con «+n». */
    _summary() {
      const h = this._hass, c = this._config, now = Date.now(), t = (k) => this._t(k);
      const lang = h.locale?.language || h.language || "it";
      const hhmm = (d) => new Date(d).toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" });
      const age = (d) => now - new Date(d).getTime();
      const mins = (d) => Math.max(0, Math.floor(age(d) / 60000));
      let wake = Infinity;
      const soon = (ms) => { if (ms > 0) wake = Math.min(wake, ms); };
      const perMinute = (d) => soon(60000 - (age(d) % 60000) + 300);
      const items = [];
      const add = (tier, p, tx, sh) => items.push({ tier, p, t: tx, s: sh || tx });
      const ppl = [c.person_1, c.person_2].filter((p) => p && h.states[p]);
      const empty = ppl.length > 0 && ppl.every((p) => h.states[p].state !== "home");
      const al = c.alarm_entity && h.states[c.alarm_entity];
      const bad = (x) => x == null || ["", "unknown", "unavailable"].includes(x);

      /* giri in corso e chi li fa: «Denise · Rientro a piedi · 17:23» → «Denise: rientro a piedi dalle 17:23» */
      const idle = this._list(c.activity_idle_state || "nessuna");
      const texts = this._map(c.activity_texts), names = this._map(c.activity_names);
      const seen = new Set();
      let giro = false;
      this._list(c.activity_entities).forEach((e) => {
        const s = h.states[e], te = texts[e];
        if (!s || idle.includes(s.state) || bad(s.state) || !te) return;
        const txt = h.states[te]?.state;
        if (bad(txt)) return;
        giro = true;
        let bits = String(txt).split(" · ").map((x) => x.trim()).filter(Boolean);
        const who = names[e] || bits.shift();
        const what = (bits[0] || "").toLowerCase(), when = bits[1] || "";
        const full = `${who}: ${what}${when ? ` ${t("since")} ${when}` : ""}`;
        if (seen.has(full)) return;
        seen.add(full);
        add(2, 60, full, `${who}: ${what}`);
      });

      /* 1. problemi */
      const fail = c.power_fail_entity && h.states[c.power_fail_entity];
      const ups = c.ups_status_entity && h.states[c.ups_status_entity];
      const upsBad = ups && !bad(ups.state) && String(ups.state).toLowerCase() !== String(c.ups_ok_state || "Online").toLowerCase();
      if ((fail && fail.state === "on") || upsBad) {
        const since = fail && fail.state === "on" ? fail.last_changed : ups.last_changed, m = mins(since);
        const run = num(h, c.ups_runtime_entity);
        add(1, 100, t("powerSince")(m) + (run != null ? ` · ${t("ups")} ${Math.round(run)} min` : ""), t("powerSinceS")(m));
        perMinute(since);
      }
      const ringing = this._alarmSensor() || (al && al.state === "triggered" ? al : null);
      if (ringing) {
        const m = mins(ringing.last_changed);
        add(1, 99, m ? t("openFor")(t("alarmNow"), m) : t("alarmNow"), t("alarmNow"));
        perMinute(ringing.last_changed);
      }
      const mem = c.alarm_memory_entity && h.states[c.alarm_memory_entity]?.state;
      if (!bad(mem)) {
        const zones = String(mem).split(" · ").map((x) => x.trim()).filter(Boolean);
        add(1, 95, `${t("alarmMem")}: ${zones.map((z) => z.replace(/ (\d{1,2}:\d{2})$/, ` ${t("at")} $1`)).join(", ")}`,
          `${t("alarmMem")}: ${zones.map((z) => z.replace(/ \d{1,2}:\d{2}$/, "")).join(", ")}`);
      }
      /* durante un giro casa vuota, antifurto spento e box aperto sono normali: si vede il giro */
      if (!giro) {
        if (empty && al && al.state === "disarmed") add(1, 90, t("emptyDisarmed"), t("emptyDisarmedS"));
        const nm = this._map(c.alert_names), sh = this._map(c.alert_short_names);
        const after = (Number(c.alert_after_minutes ?? 1) || 0) * 60000;
        (c.alert_entities || []).forEach((e, i) => {
          const s = h.states[e];
          if (!s || !["on", "open", "unlocked", "problem"].includes(s.state)) return;
          const a = age(s.last_changed);
          if (a < after) { soon(after - a + 300); return; }
          const label = nm[e] || s.attributes.friendly_name || e, m = mins(s.last_changed);
          add(1, 70 - i, t("openFor")(label, m), t("openFor")(sh[e] || label, m));
          perMinute(s.last_changed);
        });
      }

      /* 2. cose in corso: lavatrice e robot */
      if (hasWasher(c)) {
        const w = washerModel(h, c, now);
        if (w && w.k === "run" && w.end) add(2, 50, t("washerEnd")(w.end), t("washerEndS")(w.end));
        else if (w && w.k === "paused") add(2, 50, t("washerPause"));
        if (w?.wake) soon(w.wake);
      }
      if (hasRobot(c)) {
        const r = robotModel(h, c, now);
        if (r && r.k === "cleaning") add(2, 45, t("robotClean")(r.room), t("robotCleanS")(r.room));
        else if (r && r.k === "paused") add(2, 45, t("robotPause"));
        if (r?.running) soon(30000);
      }

      /* 3. fatti degli ultimi minuti, dal registro (diario dei giri e dell'antifurto, persone, citofono) */
      const win = (Number(c.events_minutes ?? 15) || 15) * 60000;
      this._loadRecent(win);
      (this._events?.list || []).filter((x) => now - x.when < win).forEach((x, i) => {
        add(3, 30 - i, `${hhmm(x.when)} ${x.text}`, `${hhmm(x.when)} ${x.short || x.text}`);
        soon(win - (now - x.when) + 300);
      });

      clearTimeout(this._sumTimer);
      if (wake !== Infinity) this._sumTimer = setTimeout(() => { this._sig = ""; this._render(); }, Math.min(wake, 600000));
      if (!items.length) return { sub: c.subtitle_ok || t("allOk"), fits: [], alert: false, accent: false, all: [] };
      items.sort((a, b) => a.tier - b.tier || b.p - a.p);
      const all = [...items];
      if (items[0].tier === 1) items.splice(0, items.length, ...all.filter((x) => x.tier === 1));
      /* da togliere per prima: il livello più basso, e nel livello la priorità più bassa */
      const rank = (x) => x.tier * 1000 - x.p;
      const sep = '<span class="s3"> · </span>';
      const seg = (x, k) => `<span class="s${x.tier}">${esc(x[k])}</span>`;
      const fits = [items.map((x) => x.t).join(" · "), items.map((x) => x.s).join(" · ")];
      const html = [items.map((x) => seg(x, "t")).join(sep), items.map((x) => seg(x, "s")).join(sep)];
      const keep = [...items];
      while (keep.length > 1) {
        keep.splice(keep.indexOf(keep.reduce((a, b) => (rank(b) > rank(a) ? b : a))), 1);
        fits.push(`${keep.map((x) => x.s).join(" · ")} · +${items.length - keep.length}`);
        html.push(`${keep.map((x) => seg(x, "s")).join(sep)}${sep}<span class="s3">+${items.length - keep.length}</span>`);
      }
      return { sub: fits[0], fits, html, alert: false, accent: false, red: items[0].tier === 1, all };
    }

    /* registro degli ultimi minuti: si chiede al massimo una volta al minuto */
    _loadRecent(win) {
      const h = this._hass, c = this._config, now = Date.now();
      if (!h?.callWS || this._evBusy || (this._events && now - this._events.at < 60000)) return;
      const diary = c.events_entity, ppl = [c.person_1, c.person_2].filter(Boolean), bell = c.doorbell_entity;
      const ids = [diary, ...ppl, bell].filter(Boolean);
      if (!ids.length) return;
      this._evBusy = true;
      h.callWS({ type: "logbook/get_events", start_time: new Date(now - win).toISOString(), end_time: new Date(now).toISOString(), entity_ids: ids })
        .then((rows) => {
          const list = [];
          (rows || []).forEach((r) => {
            const when = (r.when > 1e12 ? r.when : r.when * 1000);
            if (r.entity_id === diary && r.message) {
              const msg = String(r.message), who = r.name && r.name !== h.states[diary]?.attributes.friendly_name ? `${r.name}: ` : "";
              const tail = msg.includes("→") ? msg.split("→").pop().trim() : msg;
              list.push({ when, text: who + msg, short: who + tail });
            } else if (ppl.includes(r.entity_id) && ["home", "not_home"].includes(r.state)) {
              const nm = this._first(h.states[r.entity_id]?.attributes.friendly_name || r.name || "");
              list.push({ when, text: `${nm} ${this._t(r.state === "home" ? "isHome" : "isAway")}` });
            } else if (r.entity_id === bell && r.state === "on") {
              list.push({ when, text: this._t("doorbellAt") });
            }
          });
          list.sort((a, b) => b.when - a.when);
          const sig = JSON.stringify(list);
          const changed = sig !== this._events?.sig;
          this._events = { at: Date.now(), list, sig };
          if (changed) { this._sig = ""; this._render(); }
        })
        .catch(() => { this._events = { at: Date.now(), list: [], sig: "[]" }; })
        .finally(() => { this._evBusy = false; });
    }

    /* sottotitolo su una riga sola: prova le versioni dalla più lunga e tiene la prima che entra;
       la riga è a una riga fissa, così la pagina non scende quando gli avvisi sono tanti */
    _fitSub() {
      const p = this.shadowRoot && this.shadowRoot.querySelector(".hi p[data-fit]");
      if (!p || !this._fits) return;
      if (!this._subRO) this._subRO = new ResizeObserver(() => { const q = this.shadowRoot.querySelector(".hi p[data-fit]"); if (q && q.clientWidth !== this._subW) this._fitSub(); });
      this._subRO.disconnect(); this._subRO.observe(p);
      this._subW = p.clientWidth;
      if (!p.clientWidth) return;
      const H = this._fitsHtml;
      for (let i = 0; i < this._fits.length; i++) { if (H) p.innerHTML = H[i]; else p.textContent = this._fits[i]; if (p.scrollWidth <= p.clientWidth + 1) return; }
    }

    _ringing() { const c = this._config; return !!c.doorbell_entity && this._hass.states[c.doorbell_entity]?.state === "on"; }
    _pill(i) {
      const h = this._hass, c = this._config;
      const ents = this._list(c[`pill_${i}_entity`]).filter((e) => h.states[e]);
      if (!ents.length) return null;
      /* citofono: solo l'icona, grigia a riposo e rossa che pulsa mentre suona */
      if (ents[0] === c.doorbell_entity) {
        const ring = this._ringing();
        return { entity: ents[0], icon: c[`pill_${i}_icon`] || "mdi:doorbell-video", text: "", color: "var(--gh-mut)", alert: ring, ring };
      }
      const s0 = h.states[ents[0]], dom = ents[0].split(".")[0], dc = s0.attributes.device_class;
      const grey = "var(--gh-mut)";
      let icon = c[`pill_${i}_icon`], text = c[`pill_${i}_text`] ?? null, color = grey, alert = false;
      if (dom === "light") {
        const members = ents.length === 1 && Array.isArray(s0.attributes.entity_id) ? s0.attributes.entity_id : ents;
        const n = members.filter((e) => h.states[e]?.state === "on").length;
        text = text ?? String(n); color = n > 0 ? "var(--gh-sun)" : grey; icon = icon || "mdi:lightbulb-group";
      } else if (dom === "alarm_control_panel") {
        const sa = this._alarmShown(s0), st = sa.state;
        text = text ?? (this._map(c.alarm_names)[st] || (h.formatEntityState ? h.formatEntityState(sa) : st));
        color = st === "disarmed" ? grey : ["armed_home", "armed_stay"].includes(st) ? "var(--gh-blue)" : ["arming", "pending", "disarming"].includes(st) ? "var(--gh-orange)" : "#e53935";
        alert = st === "triggered";
        icon = icon || (st === "disarmed" ? "mdi:shield-off-outline" : alert ? "mdi:shield-alert" : "mdi:shield-lock-outline");
      } else if (["binary_sensor", "cover", "lock"].includes(dom)) {
        const open = ents.some((e) => ["on", "open", "opening", "unlocked", "unlocking"].includes(h.states[e].state));
        if (open && c[`pill_${i}_icon_on`]) icon = c[`pill_${i}_icon_on`];
        color = open ? "#e53935" : "var(--gh-ok)";
        const kind = dom === "lock" ? "lock" : dc === "garage_door" || dc === "garage" ? "garage" : dc === "window" ? "window" : "door";
        icon = icon || { lock: open ? "mdi:lock-open-variant" : "mdi:lock", garage: open ? "mdi:garage-open-variant" : "mdi:garage-variant", window: open ? "mdi:window-open-variant" : "mdi:window-closed-variant", door: open ? "mdi:door-open" : "mdi:door-closed" }[kind];
        const openEnts = ents.filter((e) => ["on", "open", "opening", "unlocked", "unlocking"].includes(h.states[e].state));
        // pill_N_names: "entità=F, entità=D" → mostra le sigle di quelle aperte (niente se tutto chiuso) invece del numero
        const names = this._map(c[`pill_${i}_names`]);
        if (Object.keys(names).length) text = text ?? openEnts.map((e) => names[e] ?? (h.states[e].attributes.friendly_name || e)).join(" ");
        text = text ?? (ents.length > 1 ? String(openEnts.length) : "");
      } else if (["media_player", "switch", "input_boolean", "fan"].includes(dom)) {
        // acceso/spento: colorata da accesa; per i media player accanto c'è l'app o l'ingresso
        const isOn = (e) => !["off", "unavailable", "unknown", "standby"].includes(h.states[e].state);
        const onE = ents.find(isOn);
        if (onE && c[`pill_${i}_icon_on`]) icon = c[`pill_${i}_icon_on`];
        color = onE ? (c[`pill_${i}_color`] || "var(--gh-blue)") : grey;
        const so = onE && h.states[onE];
        let src = so && dom === "media_player" ? (so.attributes.app_name || so.attributes.source || "") : "";
        // ingresso che passa da un altro apparecchio (es. TV su «Samsung Soundbar» → la PS5 collegata alla soundbar)
        const pe = c[`pill_${i}_passthrough_entity`] && h.states[c[`pill_${i}_passthrough_entity`]];
        if (pe && src && src === c[`pill_${i}_passthrough_source`] && pe.attributes.source) src = pe.attributes.source;
        text = text ?? (onE ? (c[`pill_${i}_text_on`] ?? src) : "");
        icon = icon || s0.attributes.icon || (dom === "media_player" ? "mdi:television" : "mdi:power");
      } else {
        const v = num(h, ents[0]);
        const dec = Number(c[`pill_${i}_decimals`]) || 0, suf = c[`pill_${i}_suffix`] || "";
        text = text ?? (v != null ? this._fmt(v, dec) + suf : (h.formatEntityState ? h.formatEntityState(s0) : s0.state));
        color = v != null && v > 0 ? (c[`pill_${i}_color`] || "var(--gh-blue)") : grey;
        icon = icon || s0.attributes.icon || "mdi:information-outline";
      }
      return { entity: ents[0], icon, text, color, alert };
    }

    /* il prossimo impegno lo dice già l'entità calendario (attributi start_time/message);
       si contano solo i calendari visibili a chi guarda (condizioni «user») */
    _calendarHasEvents() {
      const h = this._hass, cc = this._config.calendar_card;
      const days = Number(cc.days_to_show) || 7, limit = Date.now() + days * 86400000;
      return (cc.entities || []).some((e) => {
        const id = typeof e === "string" ? e : e.entity;
        const vis = (typeof e === "object" && e.visibility) || [];
        if (vis.some((v) => v.condition === "user" && !(v.users || []).includes(h.user?.id))) return false;
        const s = h.states[id];
        if (!s) return false;
        if (s.state === "on") return true;
        const t = s.attributes.start_time ? new Date(String(s.attributes.start_time).replace(" ", "T")).getTime() : NaN;
        return !isNaN(t) && t <= limit;
      });
    }

    /* calendari che chi guarda può vedere (condizioni «user» della card calendario), col loro colore */
    _calEntities() {
      const h = this._hass, cc = this._config.calendar_card || {};
      return (cc.entities || []).map((e) => (typeof e === "string" ? { entity: e } : e)).filter((e) => {
        const vis = e.visibility || [];
        return h.states[e.entity] && !vis.some((v) => v.condition === "user" && !(v.users || []).includes(h.user?.id));
      }).map((e) => ({ id: e.entity, color: e.color || "var(--gh-blue)" }));
    }

    /* prossimi impegni dei calendari (calendar.get_events), riletti quando un calendario cambia
       o ogni 10 minuti; se il servizio non risponde bastano gli attributi del prossimo evento */
    _loadEvents() {
      const h = this._hass, cc = this._config.calendar_card || {};
      const ents = this._calEntities();
      const key = ents.map((e) => { const s = h.states[e.id]; return `${e.id}:${s?.state}:${s?.attributes.start_time || ""}`; }).join("|") + ":" + Math.floor(Date.now() / 600000);
      if (key === this._calKey) return;
      this._calKey = key;
      const parse = (v) => (String(v).length <= 10 ? new Date(`${v}T00:00:00`) : new Date(String(v).replace(" ", "T")));
      const done = (list) => {
        const raw = list.map((x) => ({ summary: x.summary, start: x.start, end: x.end, color: x.color }));
        try { localStorage.setItem(this._calStoreKey(), JSON.stringify(raw)); } catch (_e) { /* niente memoria */ }
        const ev = this._parseEvents(raw);
        if (JSON.stringify(ev.map((x) => [x.summary, x.start])) === JSON.stringify((this._calEvents || []).map((x) => [x.summary, x.start])) && this._calEvents) return;
        this._calEvents = ev;
        this._render();
      };
      const fallback = () => done(ents.map((e) => { const a = h.states[e.id].attributes; return a.start_time ? { summary: a.message, start: a.all_day ? String(a.start_time).slice(0, 10) : a.start_time, end: a.all_day ? String(a.end_time).slice(0, 10) : a.end_time, color: e.color } : null; }).filter(Boolean));
      if (!ents.length) { this._calEvents = []; return; }
      h.callWS({ type: "call_service", domain: "calendar", service: "get_events", target: { entity_id: ents.map((e) => e.id) }, service_data: { duration: { days: Number(cc.days_to_show) || 7 } }, return_response: true })
        .then((r) => {
          const resp = (r && r.response) || {}, list = [];
          keepCal(h, resp);
          ents.forEach((e) => (resp[e.id]?.events || []).forEach((ev) => list.push({ ...ev, color: e.color })));
          done(list);
        })
        .catch(fallback);
    }

    /* massima e minima di oggi dalle previsioni giornaliere del meteo (una sola iscrizione) */
    _hiLo() {
      const h = this._hass, id = this._config.weather_card?.entity;
      if (!id || !h.connection?.subscribeMessage) return "";
      if (this._fcFor !== id) {
        this._fcFor = id;
        if (this._fcUnsub) { this._fcUnsub.then((u) => typeof u === "function" && u()).catch(() => {}); }
        this._fcUnsub = h.connection.subscribeMessage((m) => {
          const d = (m && m.forecast && m.forecast[0]) || null;
          const v = d && d.temperature != null ? `↑ ${Math.round(d.temperature)}° ↓ ${d.templow != null ? Math.round(d.templow) + "°" : "–"}` : "";
          if (v !== this._hl) { this._hl = v; try { localStorage.setItem("glass-home-card:hl:" + id, v); } catch (_e) { /* niente memoria */ } this._render(); }
        }, { type: "weather/subscribe_forecast", forecast_type: "daily", entity_id: id });
        this._fcUnsub.catch(() => {});
      }
      if (this._hl == null) { try { this._hl = localStorage.getItem("glass-home-card:hl:" + id) || ""; } catch (_e) { this._hl = ""; } }
      return this._hl || "";
    }

    _calStoreKey() { return "glass-home-card:cal:" + (this._hass?.user?.id || "") + ":" + this._calEntities().map((e) => e.id).join(","); }
    _parseEvents(list) {
      const parse = (v) => (String(v).length <= 10 ? new Date(`${v}T00:00:00`) : new Date(String(v).replace(" ", "T")));
      const now = Date.now();
      return list
        .map((x) => ({ ...x, s: parse(x.start), e: x.end ? parse(x.end) : parse(x.start), all: String(x.start).length <= 10 }))
        .filter((x) => !isNaN(x.s) && x.e.getTime() > now)
        .sort((a, b) => a.s - b.s);
    }

    _calTile(act) {
      const c = this._config, cc = c.calendar_card || {};
      const lang = this._hass.locale?.language || this._hass.language || "it";
      const now = new Date();
      this._loadEvents();
      if (!this._calEvents) {
        try { const raw = JSON.parse(localStorage.getItem(this._calStoreKey()) || "null"); if (raw) this._calEvents = this._parseEvents(raw); } catch (_e) { /* niente memoria */ }
      }
      const evs = this._calEvents || [];
      const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      const today = day(now), tomorrow = today + 86400000;
      const when = (x) => {
        const d = day(x.s) < today ? today : day(x.s);
        if (d === today) return x.all ? this._t("allday") : x.s.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" });
        if (d === tomorrow) return this._t("tomorrow");
        return x.s.toLocaleDateString(lang, { weekday: "short" });
      };
      const shown = evs.slice(0, 2);
      const rows = shown.length
        ? `<div class="evs">${shown.map((x) => `<div class="ev" style="--c:${esc(x.color)}"><i></i><span>${esc(x.summary || "")}</span><small>${esc(when(x))}</small></div>`).join("")}</div>`
        : `<div class="ev0">${this._calEvents ? this._t("noevents") : ""}</div>`;
      const more = evs.length - shown.length;
      const wd = now.toLocaleDateString(lang, { weekday: "long" });
      return `<div class="calw surf" ${act("calendar", c.calendar_tap_action || cc.tap_action || { action: "none" })}>
        <div class="wd">${esc(wd)}</div><div class="dn">${now.getDate()}</div>${rows}
        ${more > 0 && shown.length < 2 ? `<div class="more">${esc(this._t("more").replace("%s", more))}</div>` : ""}</div>`;
    }

    _tip() {
      const h = this._hass, c = this._config;
      for (const j of [1, 2]) {
        const t = c[`tip_${j}_entity`] && h.states[c[`tip_${j}_entity`]];
        if (t && t.state === "on") return { text: c[`tip_${j}_text`] || t.attributes.friendly_name, icon: c[`tip_${j}_icon`] || t.attributes.icon || "mdi:lightbulb-on-outline" };
      }
      return null;
    }

    /* le card incorporate (meteo, calendario) vengono create una volta sola
       e rimesse al loro posto a ogni ridisegno, così non ripartono da zero */
    _attachWeather() {
      if (this._config.weather_card?.type) this._showSnap(this._config.weather_card);
      this._embed("weather", this._config.weather_card);
      this._embed("calendar", this._config.calendar_card);
    }
    /* crea la card incorporata (una volta per configurazione); se il suo file non e ancora
       caricato HA da un segnaposto che chiede di essere ricreato (ll-rebuild) */
    _prep(name, cfg) {
      this._emb = this._emb || {};
      if (!cfg?.type) { delete this._emb[name]; return null; }
      const key = JSON.stringify(cfg);
      let e = this._emb[name];
      if (e && e.key === key) return e;
      e = this._emb[name] = { key, el: null, shown: false };
      (async () => {
        let el;
        try {
          const helpers = window.loadCardHelpers ? await window.loadCardHelpers() : null;
          el = helpers ? helpers.createCardElement(cfg) : document.createElement(String(cfg.type).replace(/^custom:/, ""));
          if (!helpers && el.setConfig) el.setConfig(cfg);
        } catch (err) {
          el = document.createElement("div");
          el.textContent = String(err?.message || err);
        }
        if (this._emb[name] !== e) return;
        el.addEventListener("ll-rebuild", (ev) => {
          ev.stopPropagation();
          if (this._emb[name] !== e) return;
          delete this._emb[name];
          this._prep(name, cfg);
        }, { once: true });
        e.el = el;
        if (this._hass) el.hass = this._hass;
        this._embed(name, cfg);
      })();
      return e;
    }
    _snapKey(cfg) { return "glass-home-card:weather:" + (cfg?.entity || ""); }
    _saveSnap(e, cfg) {
      try {
        if (!e.el || e.el.shadowRoot || !/\S/.test(e.el.innerText || "") || e.el.querySelector(".animated-weather-card.loading")) return;
        const html = e.el.innerHTML;
        if (html.length < 400000) localStorage.setItem(this._snapKey(cfg), html);
        e.savedAt = Date.now();
      } catch (_e) { /* memoria piena o non disponibile: niente fotografia */ }
    }
    _showSnap(cfg) {
      try {
        const e = this._emb?.weather;
        const holder = this.shadowRoot && this.shadowRoot.querySelector(".wx .snap");
        if (!holder || (e && e.shown)) return;
        const html = localStorage.getItem(this._snapKey(cfg));
        if (!html) return;
        const root = holder.shadowRoot || holder.attachShadow({ mode: "open" });
        /* le regole scritte per il tag della card valgono per il contenitore della fotografia */
        /* la fotografia è in un contenitore a parte: le regole della card (meteo affiancato senza la riga
           delle ore) non ci arrivano, vanno ripetute qui, se no all'apertura si vede un'altra impaginazione */
        const side = this._config?.weather_layout === "side";
        const fix = side ? `<style>.awc-rail,[class^="fc-"],[class*=" fc-"]{display:none!important}.weather-desc{white-space:normal;line-height:1.1;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-wrap:balance}.awc-desc-row{height:auto!important;max-height:none!important;overflow:visible!important}</style>` : "";
        root.innerHTML = `${fix}<div class="awc-snap-root" style="display:block;height:100%${side ? ";--ha-card-border-radius:var(--gh-r)" : ""}">${html.replace(/(^|[\s,}])animated-weather-card(?=[\s{.:\[>])/g, "$1.awc-snap-root")}</div>`;
      } catch (_e) { /* niente fotografia */ }
    }
    _embed(name, cfg) {
      const e = this._prep(name, cfg);
      if (!e || !e.el || !this.shadowRoot) return;
      const now = this.shadowRoot.querySelector(`[data-slot="${name}"]`);
      if (!now) return;
      if (this._hass) e.el.hass = this._hass;
      if (e.el.parentElement !== now) { now.textContent = ""; now.appendChild(e.el); }
      if (e.shown) {
        now.classList.add("in");
        if (name === "weather" && Date.now() - (e.savedAt || 0) > 600000) this._saveSnap(e, cfg);
        return;
      }
      /* dissolvenza quando la card ha disegnato qualcosa (o al massimo dopo 1,5 s) */
      const t0 = performance.now();
      const check = () => {
        if (this._emb[name] !== e || e.shown) return;
        const sr = e.el.shadowRoot;
        /* la Animated Weather Card passa da uno stato «loading» (blocchi grigi) e poi accende cielo e animazioni */
        const awc = !sr && e.el.querySelector(".animated-weather-card");
        let drawn = e.el.offsetHeight > 0 && (sr ? (sr.textContent.trim() || sr.querySelector("canvas, svg, img")) : /\S/.test(e.el.innerText || ""));
        if (awc) drawn = drawn && !awc.classList.contains("loading");
        if (drawn && !e.readyAt) e.readyAt = performance.now();
        if (!drawn) e.readyAt = 0;
        const settled = drawn && performance.now() - e.readyAt > (awc ? 150 : 0);
        if (settled || performance.now() - t0 > 4000) {
          e.shown = true;
          if (name === "weather") setTimeout(() => this._saveSnap(e, cfg), 3000);
          const slot = this.shadowRoot.querySelector(`[data-slot="${name}"]`);
          if (slot) slot.classList.add("in");
        } else setTimeout(check, 60);
      };
      setTimeout(check, 30);
    }

    _fire(key, kind) {
      const a = this._acts[key];
      if (!a) return;
      const action = kind === "hold" ? a.hold : a.tap;
      if (!action || action.action === "none") return;
      if (action.action === "gh-summary") { this._sumOpen = !this._sumOpen; this._sig = ""; this._render(); return; }
      this.dispatchEvent(new CustomEvent("hass-action", {
        bubbles: true, composed: true,
        detail: { config: { entity: a.entity, tap_action: action, hold_action: action }, action: kind },
      }));
      if (kind === "hold") this.dispatchEvent(new CustomEvent("haptic", { bubbles: true, composed: true, detail: "heavy" }));
    }

    _wire() {
      this.shadowRoot.querySelectorAll("[data-k]").forEach((el) => {
        const key = el.dataset.k;
        let timer = null, held = false, moved = false, start = null;
        const cancel = () => { clearTimeout(timer); timer = null; el.classList.remove("press", "holding"); };
        el.addEventListener("pointerdown", (e) => {
          if (e.target.closest?.("[data-k]") !== el) return;
          held = false; moved = false; start = [e.clientX, e.clientY];
          const a = this._acts[key];
          const long = a?.hold && a.hold.action !== "none";
          void el.offsetWidth; /* parte la transizione anche se il tasto è appena stato disegnato */
          el.classList.add(long ? "holding" : "press");
          if (long) timer = setTimeout(() => {
            held = true; timer = null;
            this._sent[key] = Date.now();
            this._fire(key, "hold");
            this._sig = ""; this._render();
          }, HOLD_MS);
        });
        el.addEventListener("pointermove", (e) => { if (start && !moved && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 10) { moved = true; cancel(); } });
        el.addEventListener("pointerup", () => { const go = start && !held && !moved; cancel(); start = null; if (go) this._fire(key, "tap"); });
        el.addEventListener("pointercancel", () => { moved = true; cancel(); });
        el.addEventListener("pointerleave", () => { if (start) { moved = true; cancel(); } });
        el.addEventListener("contextmenu", (e) => e.preventDefault());
      });
    }

    /* ---------- editor ---------- */
    static getConfigElement() { return document.createElement(TAG + "-editor"); }

    static getConfigForm() {
      const scene = (i) => ({
        type: "expandable", name: "", title: `Scena ${i} / Scene ${i}`, schema: [
          { name: `scene_${i}_script`, selector: { entity: { domain: "script" } } },
          { name: `scene_${i}_name`, selector: { text: {} } },
          { name: `scene_${i}_name_entity`, selector: { entity: {} } },
          { name: `scene_${i}_icon`, selector: { icon: {} } },
          { name: `scene_${i}_color`, selector: { text: {} } },
          { name: `scene_${i}_icon_map`, selector: { text: {} } },
          { name: `scene_${i}_only_home`, selector: { boolean: {} } },
          { name: `scene_${i}_home_map`, selector: { text: {} } },
          { name: `scene_${i}_highlight`, selector: { boolean: {} } },
        ],
      });
      return {
        schema: [
          { name: "style", selector: { select: { mode: "dropdown", options: [
            { value: "glass_light", label: "Vetro chiaro / Frosted glass" },
            { value: "apple", label: "Apple Home" },
            { value: "glass", label: "Vetro / Glass" },
            { value: "theme", label: "Tema / Theme" },
          ] } } },
          { name: "show_titles", selector: { boolean: {} } },
          { name: "compact", selector: { boolean: {} } },
          { name: "inset", selector: { number: { min: 0, max: 40, step: 1, unit_of_measurement: "px", mode: "box" } } },
          { name: "tile_gap", selector: { number: { min: 0, max: 40, step: 1, unit_of_measurement: "px", mode: "box" } } },
          { name: "row_gap", selector: { number: { min: 0, max: 40, step: 1, unit_of_measurement: "px", mode: "box" } } },
          { name: "solar_compact", selector: { boolean: {} } },
          { name: "card_css", selector: { text: { multiline: true } } },
          { name: "lock_scroll", selector: { boolean: {} } },
          { name: "debug_fit", selector: { boolean: {} } },
          { name: "margin_top", selector: { number: { min: -80, max: 40, step: 2, unit_of_measurement: "px", mode: "box" } } },
          { type: "expandable", name: "", title: "Saluto / Greeting", schema: [
            { name: "show_greeting", selector: { boolean: {} } },
            { name: "title", selector: { text: {} } },
            { name: "subtitle_ok", selector: { text: {} } },
            { name: "subtitle_entity", selector: { entity: {} } },
            { name: "subtitle_accent_entity", selector: { entity: {} } },
            { name: "greeting_entity", selector: { entity: {} } },
            { name: "greeting_map", selector: { text: {} } },
            { name: "alarm_entity", selector: { entity: { domain: "alarm_control_panel" } } },
            { name: "alarm_active_entity", selector: { entity: { domain: "binary_sensor" } } },
            { name: "alarm_names", selector: { text: {} } },
            { name: "alert_entities", selector: { entity: { multiple: true } } },
            { name: "alert_names", selector: { text: {} } },
            { name: "alert_short_names", selector: { text: {} } },
            { name: "subtitle_mode", selector: { select: { mode: "dropdown", options: [{ value: "", label: "Avvisi / Alerts" }, { value: "summary", label: "Riassunto / Summary" }] } } },
            { name: "alert_after_minutes", selector: { number: { min: 0, max: 30, mode: "box" } } },
            { name: "alarm_memory_entity", selector: { entity: {} } },
            { name: "activity_texts", selector: { text: {} } },
            { name: "activity_names", selector: { text: {} } },
            { name: "events_entity", selector: { entity: {} } },
            { name: "events_minutes", selector: { number: { min: 1, max: 120, mode: "box" } } },
            { name: "doorbell_entity", selector: { entity: { domain: "binary_sensor" } } },
            { name: "doorbell_text", selector: { text: {} } },
            { name: "doorbell_tap_action", selector: { ui_action: {} } },
            { name: "lights_entity", selector: { entity: { domain: "light" } } },
            { name: "power_fail_entity", selector: { entity: { domain: "binary_sensor" } } },
            { name: "ups_status_entity", selector: { entity: { domain: "sensor" } } },
            { name: "ups_runtime_entity", selector: { entity: { domain: "sensor" } } },
            { name: "subtitle_people", selector: { boolean: {} } },
            { name: "greeting_tap_action", selector: { ui_action: {} } },
            { name: "greeting_hold_action", selector: { ui_action: {} } },
          ] },
          { type: "expandable", name: "", title: "Distintivi / Pills", schema: [1, 2, 3, 4, 5, 6].flatMap((i) => [
            { name: `pill_${i}_entity`, selector: { entity: { multiple: true } } },
            { name: `pill_${i}_icon`, selector: { icon: {} } },
            { name: `pill_${i}_names`, selector: { text: {} } },
            { name: `pill_${i}_tap_action`, selector: { ui_action: {} } },
          ]) },
          { type: "expandable", name: "", title: "Meteo / Weather", schema: [
            { name: "weather_card", selector: { object: {} } },
            { name: "calendar_card", selector: { object: {} } },
            { name: "calendar_hide_empty", selector: { boolean: {} } },
            { name: "weather_height", selector: { number: { min: 110, max: 260, step: 5, unit_of_measurement: "px", mode: "box" } } },
          { name: "weather_layout", selector: { select: { mode: "dropdown", options: [{ value: "stack", label: "Calendario sopra, meteo largo / Stacked" }, { value: "side", label: "Affiancati, calendario a sinistra / Side by side" }] } } },
            { name: "tip_1_entity", selector: { entity: { domain: ["binary_sensor", "input_boolean"] } } },
            { name: "tip_1_text", selector: { text: {} } },
            { name: "tip_2_entity", selector: { entity: { domain: ["binary_sensor", "input_boolean"] } } },
            { name: "tip_2_text", selector: { text: {} } },
          ] },
          { type: "expandable", name: "", title: "Clima / Climate", schema: [
            { name: "climate_entities", selector: { entity: { domain: "climate", multiple: true } } },
            { name: "temperature_entity", selector: { entity: { domain: "sensor" } } },
            { name: "humidity_entity", selector: { entity: { domain: "sensor" } } },
            { name: "room_names", selector: { text: {} } },
            { name: "humidity_tap_action", selector: { ui_action: {} } },
            { name: "climate_tap_action", selector: { ui_action: {} } },
          ] },
          { type: "expandable", name: "", title: "Elettrodomestici / Appliances", schema: [
            { name: "climate_last", selector: { boolean: {} } },
            { name: "appliances_name", selector: { text: {} } },
            { name: "oven_prefix", selector: { text: {} } },
            { name: "oven_divider_entity", selector: { entity: { domain: "binary_sensor" } } },
            { name: "fridge_prefix", selector: { text: {} } },
            { name: "fridge_door_names", selector: { text: {} } },
            { name: "fridge_door_alert_minutes", selector: { number: { min: 0, max: 30, step: 0.5, unit_of_measurement: "min", mode: "box" } } },
            { name: "robot_entity", selector: { entity: { domain: "vacuum" } } },
            { name: "washer_prefix", selector: { text: {} } },
            { name: "door_alert_minutes", selector: { number: { min: 0, max: 30, step: 0.5, unit_of_measurement: "min", mode: "box" } } },
            { name: "appliances_tap_action", selector: { ui_action: {} } },
          ] },
          { type: "expandable", name: "", title: "Tapparelle / Covers", schema: [
            { name: "covers_open_entity", selector: { entity: { domain: "sensor" } } },
            { name: "covers_slit_entity", selector: { entity: { domain: "sensor" } } },
            { name: "covers_tap_action", selector: { ui_action: {} } },
          ] },
          { type: "expandable", name: "", title: "Fotovoltaico / Solar", schema: [
            { name: "solar_power_entity", selector: { entity: { domain: "sensor" } } },
            { name: "solar_energy_entity", selector: { entity: { domain: "sensor" } } },
            { name: "solar_min_power", selector: { number: { min: 0, max: 500, step: 5, unit_of_measurement: "W", mode: "box" } } },
            { name: "solar_tap_action", selector: { ui_action: {} } },
          ] },
          { type: "expandable", name: "", title: "Persone / People", schema: [
            { name: "person_1", selector: { entity: { domain: "person" } } },
            { name: "person_1_tap_action", selector: { ui_action: {} } },
            { name: "person_2", selector: { entity: { domain: "person" } } },
            { name: "person_2_tap_action", selector: { ui_action: {} } },
            { name: "big_enter_buttons", selector: { boolean: {} } },
            { name: "enter_tap_action", selector: { ui_action: {} } },
            { name: "show_box", selector: { boolean: {} } },
            { name: "box_tap_action", selector: { ui_action: {} } },
            { name: "activity_entities", selector: { entity: { multiple: true } } },
            { name: "activity_idle_state", selector: { text: {} } },
            { name: "activity_owner_entity", selector: { entity: {} } },
            { name: "activity_owner_for", selector: { entity: { multiple: true } } },
            { name: "activity_tap_action", selector: { ui_action: {} } },
          ] },
          { type: "expandable", name: "", title: "Scenari / Scenes", schema: [
            { name: "scenes_active_since", selector: { entity: {} } },
            { name: "scene_trigger", selector: { select: { options: [{ value: "hold", label: "Tieni premuto / Hold" }, { value: "tap", label: "Tocco / Tap" }] } } },
            { name: "all_tap_action", selector: { ui_action: {} } },
            scene(1), scene(2), scene(3), scene(4),
          ] },
        ],
        computeLabel: (s) => LABELS[s.name] || s.name,
      };
    }

    static getStubConfig(hass) {
      const first = (d) => Object.keys(hass.states).find((e) => e.startsWith(d + "."));
      return { style: "glass_light", climate_entities: Object.keys(hass.states).filter((e) => e.startsWith("climate.")).slice(0, 3), person_1: first("person") || "" };
    }
  }

  const LABELS = {
    style: "Stile / Style", show_titles: "Titoli delle sezioni / Section titles",
    climate_entities: "Termostati e condizionatori / Climate entities", temperature_entity: "Temperatura media / Indoor temperature",
    humidity_entity: "Umidità media / Indoor humidity", humidity_tap_action: "Pillola umidità: tocco / Humidity chip tap", room_names: "Nomi corti: Stanza lunga=Corta, … / Short room names",climate_tap_action: "Tocco / Tap",
    covers_open_entity: "Sensore «quante aperte» / Open count sensor", covers_slit_entity: "Sensore «a fessura» / Ajar count sensor", covers_tap_action: "Tocco / Tap",
    solar_power_entity: "Potenza / Power", solar_energy_entity: "Energia di oggi / Energy today", solar_min_power: "Acceso sopra / On above", solar_tap_action: "Tocco / Tap",
    person_1: "Persona 1 / Person 1", person_2: "Persona 2 / Person 2", person_1_tap_action: "Tocco persona 1", person_2_tap_action: "Tocco persona 2",
    big_enter_buttons: "Tasti Entra/Esci grandi (per la macchina) / Big Enter/Leave buttons", enter_tap_action: "Tasto Entra-Esci / Enter-Leave", activity_entities: "Giri in corso (icona animata) / Running trips", activity_idle_state: "Stato a riposo / Idle state", activity_owner_entity: "Testo che comincia con chi ha lanciato il giro / Text starting with who started it", activity_owner_for: "Giri a cui si riferisce quel testo / Trips that text describes", activity_tap_action: "Tocco sull icona del giro / Trip icon tap", show_box: "Tasto box / Car button", box_tap_action: "Tasto box: tocco",
    scenes_active_since: "Scenario attivo fino al cambio di / Active until this changes", margin_top: "Margine in alto / Top margin", compact: "Compatta (per stare in uno schermo) / Compact", inset: "Rientro dai lati / Side inset", tile_gap: "Spazio fra riquadri affiancati / Gap between tiles", row_gap: "Spazio fra le righe di riquadri / Gap between tile rows", solar_compact: "Fotovoltaico con testo corto / Short solar text", card_css: "Ritocchi di stile (CSS) / Extra CSS", debug_fit: "Diagnosi adattamento (riga di misure) / Fit diagnostics", lock_scroll: "Niente scorrimento sul telefono (la pagina si adatta allo schermo) / No scrolling on phones", calendar_hide_empty: "Nascondi il calendario se non ci sono impegni / Hide when empty",
    scene_trigger: "Avvio / Run with", all_tap_action: "«Tutti» / «All»",
    show_greeting: "Mostra il saluto / Show greeting", title: "Titolo fisso al posto del saluto (altre viste) / Fixed title instead of the greeting", subtitle_ok: "Sottotitolo quando non c'è niente da dire / Subtitle when all is fine", subtitle_entity: "Sottotitolo preso da un sensore / Subtitle from a sensor", subtitle_accent_entity: "Sottotitolo in arancio quando è acceso / Orange subtitle while on", greeting_entity: "Fascia oraria / Time-of-day entity",
    greeting_map: "Saluto per stato: mattino=Buongiorno, … / Greeting per state", alarm_entity: "Antifurto / Alarm",
    alarm_active_entity: "Sensore «allarme in corso», se il pannello non lo dice / Alarm going off sensor, if the panel does not report it",
    alarm_names: "Nomi antifurto: armed_home=No Box, … / Alarm state names", alert_entities: "Avvisi nel sottotitolo / Alerts in the subtitle", alert_names: "Testi avvisi: entità=Testo, … / Alert texts", alert_short_names: "Testi corti quando la riga è piena: entità=Testo, … / Short alert texts", subtitle_mode: "Sottotitolo del saluto / Greeting subtitle", alert_after_minutes: "Avvisi porte dopo (min) / Door alerts after (min)", alarm_memory_entity: "Elenco memoria allarme / Alarm memory list", activity_texts: "Testo di ogni giro: giro=testo, … / Text of each trip", activity_names: "Chi fa ogni giro: giro=Nome, … / Who runs each trip", events_entity: "Diario (registro) / Diary", events_minutes: "Fatti recenti: minuti / Recent events: minutes", doorbell_entity: "Citofono che suona / Ringing doorbell", doorbell_text: "Testo mentre suona / Text while ringing", doorbell_tap_action: "Tocco del saluto mentre suona / Greeting tap while ringing", lights_entity: "Gruppo luci (accese a casa vuota) / Lights group", power_fail_entity: "Guasto rete / Power failure", ups_status_entity: "Stato UPS / UPS status", ups_runtime_entity: "Autonomia UPS / UPS runtime", subtitle_people: "Mostra l'altra persona / Show the other person",
    greeting_tap_action: "Tocco / Tap", greeting_hold_action: "Pressione lunga / Hold",
    weather_card: "Card meteo (configurazione) / Weather card config", calendar_card: "Card calendario, sopra il meteo / Calendar card, above the weather", weather_height: "Altezza / Height", weather_layout: "Disposizione di meteo e calendario / Weather and calendar layout",
    climate_last: "Clima ed elettrodomestici sotto gli altri riquadri / Climate and appliances below the other tiles", appliances_name: "Nome della riga / Row name",
    oven_prefix: "Forno: prefisso delle entità LocalThings (es. samsung_oven_…) / Oven entity prefix", oven_divider_entity: "Forno: divisorio Dual Cook / Dual Cook divider",
    door_alert_minutes: "Sportello aperto: avviso dopo / Door open alert after", appliances_tap_action: "Tocco sulla riga (pop-up) / Row tap",
    tip_1_entity: "Consiglio 1 (quando è acceso) / Tip 1", tip_1_text: "Testo consiglio 1", tip_2_entity: "Consiglio 2 / Tip 2", tip_2_text: "Testo consiglio 2",
  };
  for (let i = 1; i <= 6; i++) Object.assign(LABELS, { [`pill_${i}_entity`]: `Distintivo ${i} / Pill ${i}`, [`pill_${i}_icon`]: "Icona / Icon", [`pill_${i}_names`]: "Sigle di chi è aperto (entità=F, entità=D) / Short names of open ones", [`pill_${i}_tap_action`]: "Tocco / Tap" });
  for (let i = 1; i <= 4; i++) Object.assign(LABELS, {
    [`scene_${i}_script`]: "Script", [`scene_${i}_name`]: "Nome / Name", [`scene_${i}_name_entity`]: "Nome da entità / Name from entity",
    [`scene_${i}_icon`]: "Icona / Icon", [`scene_${i}_color`]: "Colore (#e53935, red…) / Color", [`scene_${i}_icon_map`]: "Icona per stato: stato=mdi:icona, … / Icon per state",[`scene_${i}_only_home`]: "Solo a chi è a casa / Only when at home", [`scene_${i}_home_map`]: "A chi è a casa: stato=script.x|Nome|mdi:icona, … / For people at home", [`scene_${i}_highlight`]: "In evidenza / Highlight",
  });


  /* ---------- editor a schede ----------
     «Generale» è il modulo di sempre (ha-form); «Meteo» e «Calendario» caricano l'editor visuale
     della card incorporata con hui-card-element-editor, come fanno le pile di HA. Se quel pezzo
     interno non c'è (o cambia), si torna al riquadro YAML. */
  class GlassHomeCardEditor extends HTMLElement {
    constructor() { super(); this.attachShadow({ mode: "open" }); this._tab = "main"; }
    setConfig(config) {
      this._config = { ...config };
      if (this._built !== this._tab) { this._render(); return; }
      this.shadowRoot.querySelectorAll("ha-form").forEach((f) => { f.data = this._config; });
      this.shadowRoot.querySelectorAll("hui-card-element-editor").forEach((ed) => {
        const want = this._config[ed.dataset.key];
        if (want && JSON.stringify(want) !== JSON.stringify(ed.value)) ed.value = want;
      });
    }
    set hass(h) {
      const first = !this._hass;
      this._hass = h;
      if (first && this._config) { this._built = null; this._render(); return; }
      this.shadowRoot.querySelectorAll("ha-form, hui-card-element-editor").forEach((el) => { el.hass = h; });
    }
    set lovelace(l) { this._lovelace = l; }
    _changed(cfg) {
      this._config = cfg;
      this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: cfg }, bubbles: true, composed: true }));
    }
    _subEditorReady() {
      if (customElements.get("hui-card-element-editor")) return Promise.resolve(true);
      if (!this._ready) {
        const tryLoad = (async () => {
          const helpers = await window.loadCardHelpers();
          const stack = await helpers.createCardElement({ type: "vertical-stack", cards: [] });
          await stack.constructor.getConfigElement();
          await customElements.whenDefined("hui-card-element-editor");
          return true;
        })().catch(() => false);
        this._ready = Promise.race([tryLoad, new Promise((r) => setTimeout(() => r(false), 4000))])
          .then((ok) => ok && !!customElements.get("hui-card-element-editor"));
      }
      return this._ready;
    }
    _form(schema) {
      const f = document.createElement("ha-form");
      f.hass = this._hass;
      f.data = this._config;
      f.schema = schema;
      f.computeLabel = (x) => LABELS[x.name] || x.name;
      f.addEventListener("value-changed", (e) => { e.stopPropagation(); this._changed({ ...this._config, ...e.detail.value }); });
      return f;
    }
    _sub(key, defType) {
      const box = document.createElement("div");
      const cfg = this._config[key] || { type: defType };
      this._yaml = this._yaml || {};
      const bar = document.createElement("div");
      bar.className = "bar";
      const btn = document.createElement("button");
      btn.className = "mode";
      bar.appendChild(btn);
      box.appendChild(bar);
      const slot = document.createElement("div");
      box.appendChild(slot);
      const showYaml = (label) => {
        slot.replaceChildren(this._form([{ name: key, selector: { object: {} } }]));
        btn.textContent = label;
      };
      btn.addEventListener("click", () => { this._yaml[key] = !this._yaml[key]; this._built = null; this._render(); });
      showYaml(this._yaml[key] ? "Editor visuale" : "Caricamento editor…");
      if (this._yaml[key] || !this._hass) { if (!this._hass) btn.textContent = "Editor visuale"; return box; }
      this._subEditorReady().then((ok) => {
        if (!box.isConnected || this._yaml[key]) return;
        if (!ok) { btn.textContent = "Editor visuale non disponibile"; btn.disabled = true; return; }
        const ed = document.createElement("hui-card-element-editor");
        ed.dataset.key = key;
        ed.hass = this._hass;
        if (this._lovelace) ed.lovelace = this._lovelace;
        ed.value = cfg;
        ed.addEventListener("config-changed", (e) => {
          e.stopPropagation();
          if (e.detail?.config) this._changed({ ...this._config, [key]: e.detail.config });
        });
        slot.replaceChildren(ed);
        btn.textContent = "Modifica in YAML";
        setTimeout(() => {
          if (!ed.isConnected) return;
          if (!(ed.shadowRoot && ed.shadowRoot.childElementCount) || ed.offsetHeight < 8) { this._yaml[key] = true; this._built = null; this._render(); }
        }, 4000);
      });
      return box;
    }
    async _render() {
      if (!this._config) return;
      const root = this.shadowRoot;
      this._built = this._tab;
      const all = GlassHomeCard.getConfigForm().schema;
      const strip = (list) => list.filter((x) => !["weather_card", "calendar_card"].includes(x.name)).map((x) => (x.schema ? { ...x, schema: strip(x.schema) } : x));
      const tabs = [["main", "Generale"], ["weather", "Meteo"], ["calendar", "Calendario"]];
      root.innerHTML = `<style>
        .tabs{display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap}
        .tabs button{font:500 14px var(--ha-font-family-body,system-ui);padding:7px 14px;border-radius:18px;border:1px solid var(--divider-color);background:none;color:var(--primary-text-color);cursor:pointer}
        .tabs button.on{background:var(--primary-color);border-color:var(--primary-color);color:var(--text-primary-color,#fff)}
        .note{font-size:12.5px;color:var(--secondary-text-color);margin:0 0 10px}
        .bar{display:flex;justify-content:flex-end;margin:10px 0 6px}
        .bar .mode:disabled{color:var(--secondary-text-color);cursor:default}
        .bar .mode{font:500 13px var(--ha-font-family-body,system-ui);padding:5px 12px;border-radius:14px;border:1px solid var(--divider-color);background:none;color:var(--primary-color);cursor:pointer}
      </style><div class="tabs">${tabs.map(([k, l]) => `<button data-t="${k}" class="${this._tab === k ? "on" : ""}">${l}</button>`).join("")}</div><div class="body"></div>`;
      root.querySelectorAll(".tabs button").forEach((b) => b.addEventListener("click", () => { this._tab = b.dataset.t; this._render(); }));
      const body = root.querySelector(".body");
      const tab = this._tab;
      if (tab === "main") {
        body.appendChild(this._form(strip(all)));
      } else if (tab === "weather") {
        body.appendChild(this._form([
          { name: "weather_height", selector: { number: { min: 110, max: 260, step: 5, unit_of_measurement: "px", mode: "box" } } },
          { name: "weather_layout", selector: { select: { mode: "dropdown", options: [{ value: "stack", label: "Calendario sopra, meteo largo / Stacked" }, { value: "side", label: "Affiancati, calendario a sinistra / Side by side" }] } } },
          { name: "tip_1_entity", selector: { entity: { domain: ["binary_sensor", "input_boolean"] } } },
          { name: "tip_1_text", selector: { text: {} } },
          { name: "tip_2_entity", selector: { entity: { domain: ["binary_sensor", "input_boolean"] } } },
          { name: "tip_2_text", selector: { text: {} } },
        ]));
        body.appendChild(this._sub("weather_card", "custom:animated-weather-card"));
      } else {
        body.appendChild(this._form([{ name: "calendar_hide_empty", selector: { boolean: {} } }]));
        body.appendChild(this._sub("calendar_card", "custom:calendar-card-pro"));
      }
    }
  }
  if (!customElements.get(TAG + "-editor")) customElements.define(TAG + "-editor", GlassHomeCardEditor);

  if (!customElements.get(TAG)) customElements.define(TAG, GlassHomeCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: TAG, name: "Glass Home Card", description: "Climate, covers and solar tiles, Enter/Leave buttons and scenes in one glass card.", preview: false });

  /* ================= glass-room-card: una stanza, nello stesso vetro della Home ================= */
  const RTAG = "glass-room-card";
  const RSTR = {
    it: { lights_on: (n) => (n === 1 ? "1 luce accesa" : `${n} luci accese`), on: "Accesa", off: "Spenta", all_off: "Luci spente",
      covers_closed: (n) => (n > 1 ? "Tapparelle giù" : "Tapparella giù"), open: (name) => `${name} aperta`,
      unavailable: "Non disponibile", n_lights: (n) => (n === 1 ? "1 luce" : `${n} luci`), n_covers: (n) => (n === 1 ? "1 tapparella" : `${n} tapparelle`) },
    en: { lights_on: (n) => (n === 1 ? "1 light on" : `${n} lights on`), on: "On", off: "Off", all_off: "Lights off",
      covers_closed: (n) => (n > 1 ? "Covers closed" : "Cover closed"), open: (name) => `${name} open`,
      unavailable: "Unavailable", n_lights: (n) => (n === 1 ? "1 light" : `${n} lights`), n_covers: (n) => (n === 1 ? "1 cover" : `${n} covers`) },
  };
  const RCSS = `
:host{display:block;font-family:var(--ha-font-family-body,-apple-system,system-ui,sans-serif);
  --r-fg:#f5f5f7;--r-mut:rgba(245,245,247,.62);--r-chip:rgba(127,127,140,.16);
  --r-sun:#f7d36b;--r-heat:#f3a76a;--r-cool:#7fb2ff;--r-red:#ff7a75;--r-blue:#7fb2ff}
.room[data-scheme="light"]{--r-fg:#16181d;--r-mut:rgba(22,24,29,.58);--r-sun:#c99a10;--r-heat:#d9772f;--r-cool:#2f72d9;--r-red:#e53935;--r-blue:#2f72d9}
.room{position:relative;box-sizing:border-box;border-radius:20px;padding:12px;min-height:118px;height:100%;display:flex;flex-direction:column;gap:10px;color:var(--r-fg);
  background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(22px) saturate(180%);-webkit-backdrop-filter:blur(22px) saturate(180%);box-shadow:inset 0 1px 0 rgba(255,255,255,.18);
  cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;transition:background .25s,color .25s,transform .12s;min-width:0}
.room[data-scheme="light"]{background:rgba(255,255,255,.38);border-color:rgba(255,255,255,.75)}
.room.press{transform:scale(.98)}
.top{display:flex;align-items:flex-start;gap:10px;min-width:0}
.q{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:var(--r-chip);color:var(--r-mut);transition:background .25s,color .25s,transform .12s;cursor:pointer}
.q.press{transform:scale(.92)}
.q ha-icon{--mdc-icon-size:22px}
.nm{min-width:0;flex:1}
.nm b{display:block;font-size:15px;font-weight:600;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nm span{display:block;font-size:13px;color:var(--r-mut);line-height:1.3;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bot{margin-top:auto;display:flex;align-items:flex-end;justify-content:space-between;gap:6px;min-width:0}
.temp{display:flex;align-items:baseline;gap:6px;font-variant-numeric:tabular-nums;min-width:0;white-space:nowrap}
.temp b{font-size:24px;font-weight:300;letter-spacing:-.02em}
.temp span{font-size:12.5px;color:var(--r-mut)}
.chips{display:flex;gap:4px;flex:none}
.chip{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--r-chip);color:var(--r-mut)}
.chip ha-icon{--mdc-icon-size:16px}
.chip.heat{color:var(--r-heat);background:color-mix(in srgb,var(--r-heat) 18%,transparent)}
.chip.cool{color:var(--r-cool);background:color-mix(in srgb,var(--r-cool) 18%,transparent)}
.chip.open{color:var(--r-red);background:color-mix(in srgb,var(--r-red) 16%,transparent)}
.chip.extra{color:var(--c,var(--r-blue));background:color-mix(in srgb,var(--c,var(--r-blue)) 16%,transparent)}
/* luci accese: bianca come i riquadri accesi della Home */
.room.on{background:rgba(236,236,242,.86);border-color:transparent;color:#16181d;--r-mut:rgba(22,24,29,.6);--r-chip:rgba(22,24,29,.07);--r-sun:#b07d00;--r-heat:#c4621d;--r-cool:#2f72d9;--r-red:#d23431;--r-blue:#2f72d9}
.room.on[data-scheme="light"]{background:rgba(255,255,255,.92)}
.room.on .q{background:rgba(201,154,16,.24);color:#b07d00}
/* variante ambra (on_style: amber) */
.room.on.amber{background:color-mix(in srgb,var(--r-sun) 22%,rgba(255,255,255,.08));border-color:color-mix(in srgb,var(--r-sun) 40%,transparent);color:var(--r-fg)}
.room.on.amber[data-scheme="light"]{background:color-mix(in srgb,#c99a10 18%,rgba(255,255,255,.45))}
.room.on.amber[data-scheme="dark"]{--r-mut:rgba(245,245,247,.62);--r-chip:rgba(127,127,140,.16);--r-sun:#f7d36b;--r-heat:#f3a76a;--r-cool:#7fb2ff;--r-red:#ff7a75;--r-blue:#7fb2ff}
.room.on.amber .q{background:var(--r-sun);color:#fff}
/* bassa: luci di passaggio */
.room.mini{min-height:0;padding:10px 12px 10px 10px;flex-direction:row;align-items:center}
.room.mini .top{align-items:center;flex:1}
.room.unav{opacity:.55}
@media (prefers-reduced-motion:reduce){.room,.q{transition:none}}
`;

  class GlassRoomCard extends HTMLElement {
    setConfig(config) {
      if (!config || !config.name) throw new Error("name is required");
      const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
      this._config = {
        size: "normal", on_style: "white", icon: "mdi:home-outline", ...config,
        lights: list(config.lights), climate: list(config.climate), covers: list(config.covers),
        contacts: list(config.contacts).map((x) => (typeof x === "string" ? { entity: x } : x)),
        extras: list(config.extras).map((x) => (typeof x === "string" ? { entity: x } : x)),
      };
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      this._sig = "";
      this._render();
    }
    set hass(h) { this._hass = h; this._render(); }
    getCardSize() { return this._config?.size === "mini" ? 1 : 2; }
    getGridOptions() { return { columns: this._config?.size === "wide" ? 12 : 6, rows: "auto" }; }

    _t() { const l = (this._hass?.locale?.language || this._hass?.language || "it").slice(0, 2); return RSTR[l] || RSTR.en; }
    _st(id) { return id && this._hass?.states[id]; }
    _ids() { const c = this._config; return [...c.lights, ...c.climate, ...c.covers, c.temperature, c.humidity, ...c.contacts.map((x) => x.entity), ...c.extras.map((x) => x.entity)].filter(Boolean); }

    _model() {
      const c = this._config, t = this._t(), h = this._hass;
      const isOn = (id) => this._st(id)?.state === "on";
      const lights = c.lights.filter((id) => this._st(id));
      const nOn = lights.filter(isOn).length;
      const allUnav = lights.length > 0 && lights.every((id) => ["unavailable", "unknown"].includes(this._st(id).state));
      const openContacts = c.contacts.filter((x) => ["on", "open"].includes(this._st(x.entity)?.state));
      const covers = c.covers.filter((id) => this._st(id));
      const closed = covers.filter((id) => this._st(id).state === "closed").length;
      let status;
      if (openContacts.length) {
        const x = openContacts[0];
        status = x.open_text || t.open(x.name || this._st(x.entity).attributes.friendly_name || x.entity);
      } else if (allUnav) status = t.unavailable;
      else if (nOn) status = lights.length === 1 ? t.on : t.lights_on(nOn);
      else if (covers.length && closed === covers.length) status = t.covers_closed(covers.length);
      else status = c.size === "mini" ? t.off : t.all_off;
      const chips = [];
      const act = c.climate.map((id) => this._st(id)?.attributes?.hvac_action).filter(Boolean);
      if (act.includes("heating")) chips.push({ cls: "heat", icon: "mdi:fire" });
      if (act.includes("cooling")) chips.push({ cls: "cool", icon: "mdi:snowflake" });
      if (act.includes("drying")) chips.push({ cls: "cool", icon: "mdi:water-percent" });
      openContacts.forEach((x) => chips.push({ cls: "open", icon: x.icon || "mdi:door-open" }));
      c.extras.forEach((x) => {
        const s = this._st(x.entity);
        if (!s) return;
        const active = x.active_state != null ? [].concat(x.active_state).includes(s.state) : ["on", "open", "heating", "cleaning", "playing"].includes(s.state);
        if (active) chips.push({ cls: "extra", icon: x.icon || s.attributes.icon || "mdi:information-outline", color: x.color });
      });
      const temp = num(h, c.temperature), hum = num(h, c.humidity);
      let foot = "";
      if (temp != null) foot = `<div class="temp"><b>${this._fmt(temp)}°</b>${hum != null ? `<span>${Math.round(hum)}%</span>` : ""}</div>`;
      else if (c.size !== "mini" && c.show_counts !== false) {
        const p = [];
        if (lights.length) p.push(t.n_lights(lights.length));
        if (covers.length) p.push(t.n_covers(covers.length));
        foot = `<div class="temp"><span>${esc(p.join(" · "))}</span></div>`;
      } else foot = "<div></div>";
      return { nOn, allUnav, status, chips, foot };
    }
    _fmt(v) { return (Math.round(v * 10) / 10).toLocaleString(this._hass?.locale?.language || "it", { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }

    _render() {
      if (!this._config || !this._hass || !this.shadowRoot) return;
      const h = this._hass, c = this._config;
      const scheme = h.themes?.darkMode ? "dark" : "light";
      const sig = scheme + c.on_style + this._ids().map((id) => { const s = h.states[id]; return s ? s.state + (s.attributes.hvac_action || "") : "-"; }).join("|");
      if (sig === this._sig) return;
      this._sig = sig;
      const m = this._model();
      const cls = ["room", m.nOn ? "on" : "", m.nOn && c.on_style === "amber" ? "amber" : "", c.size === "mini" ? "mini" : "", m.allUnav && !m.chips.length ? "unav" : ""].join(" ");
      const chips = m.chips.length ? `<div class="chips">${m.chips.map((x) => `<span class="chip ${x.cls}"${x.color ? ` style="--c:${esc(x.color)}"` : ""}><ha-icon icon="${esc(x.icon)}"></ha-icon></span>`).join("")}</div>` : "";
      const top = `<div class="top"><div class="q" data-k="q" role="button" aria-label="${esc(c.name)}"><ha-icon icon="${esc(m.nOn && c.icon_on ? c.icon_on : c.icon)}"></ha-icon></div><div class="nm"><b>${esc(c.name)}</b><span>${esc(m.status)}</span></div></div>`;
      const body = c.size === "mini" ? `${top}${chips}` : `${top}<div class="bot">${m.foot}${chips}</div>`;
      this.shadowRoot.innerHTML = `<style>${RCSS}</style><div class="${cls}" data-scheme="${scheme}" data-k="card" role="button" tabindex="0">${body}</div>`;
      this._wireRoom();
    }

    _iconAction() {
      const c = this._config;
      if (c.icon_tap_action) return c.icon_tap_action;
      const lights = c.lights.filter((id) => this._st(id));
      if (!lights.length) return null;
      const anyOn = lights.some((id) => this._st(id).state === "on");
      /* nell'elenco possono esserci anche prese (switch, es. luci natalizie): allora il comando generico */
      const dom = (ids) => (ids.every((id) => id.startsWith("light.")) ? "light" : "homeassistant");
      const onIds = c.toggle_on ? [].concat(c.toggle_on) : [lights[0]];
      return anyOn
        ? { action: "perform-action", perform_action: `${dom(lights)}.turn_off`, target: { entity_id: lights } }
        : { action: "perform-action", perform_action: `${dom(onIds)}.turn_on`, target: { entity_id: onIds } };
    }
    _fireRoom(action, kind) {
      if (!action || action.action === "none") return;
      this.dispatchEvent(new CustomEvent("hass-action", { bubbles: true, composed: true,
        detail: { config: { entity: this._config.lights[0], tap_action: action, hold_action: action }, action: kind } }));
      this.dispatchEvent(new CustomEvent("haptic", { bubbles: true, composed: true, detail: kind === "hold" ? "heavy" : "light" }));
    }
    _wireRoom() {
      const c = this._config;
      this.shadowRoot.querySelectorAll("[data-k]").forEach((el) => {
        const key = el.dataset.k;
        let timer = null, held = false, moved = false, start = null;
        const cancel = () => { clearTimeout(timer); timer = null; el.classList.remove("press"); };
        el.addEventListener("pointerdown", (e) => {
          if (e.target.closest?.("[data-k]") !== el) return;
          held = false; moved = false; start = [e.clientX, e.clientY];
          el.classList.add("press");
          const hold = key === "card" ? c.hold_action : null;
          if (hold && hold.action !== "none") timer = setTimeout(() => { held = true; timer = null; el.classList.remove("press"); this._fireRoom(hold, "hold"); }, HOLD_MS);
        });
        el.addEventListener("pointermove", (e) => { if (start && !moved && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 10) { moved = true; cancel(); } });
        el.addEventListener("pointerup", (e) => {
          const go = start && !held && !moved; cancel(); start = null;
          if (!go || e.target.closest?.("[data-k]") !== el) return;
          this._fireRoom(key === "q" ? this._iconAction() : (c.tap_action || { action: "none" }), "tap");
        });
        el.addEventListener("pointercancel", () => { moved = true; cancel(); });
        el.addEventListener("pointerleave", () => { if (start) { moved = true; cancel(); } });
        el.addEventListener("contextmenu", (e) => e.preventDefault());
        el.addEventListener("keydown", (e) => { if (key === "card" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); this._fireRoom(c.tap_action, "tap"); } });
      });
    }
    static getStubConfig() { return { name: "Sala", icon: "mdi:sofa-outline", lights: [] }; }
  }
  if (!customElements.get(RTAG)) customElements.define(RTAG, GlassRoomCard);
  window.customCards.push({ type: RTAG, name: "Glass Room Card", description: "One room in the same glass as the Home card: lights, temperature, climate, covers and alerts.", preview: false });
  /* ================= glass-appliances-card: un banner per apparecchio, da mettere nel pop-up ================= */
  const ATAG = "glass-appliances-card";
  const ACSS = `
:host{display:block;font-family:var(--ha-font-family-body,-apple-system,system-ui,sans-serif);
  --gh-fg:#f5f5f7;--gh-mut:rgba(245,245,247,.62);--a-chip:rgba(127,127,140,.18);--a-panel:rgba(255,255,255,.08);--a-line:rgba(255,255,255,.16);
  --gh-heat:#f3a76a;--gh-ok:#8fd18a;--gh-cool:#7fc4ff;--gh-ice:#a3b2ff;--gh-blue:#7fb2ff;--a-red:#ff7a75;--a-track:rgba(245,245,247,.16)}
.list[data-scheme="light"]{--gh-fg:#16181d;--gh-mut:rgba(22,24,29,.58);--a-panel:rgba(255,255,255,.45);--a-line:rgba(255,255,255,.75);--gh-heat:#d9772f;--gh-ok:#3f9b3a;--gh-cool:#2f8fd9;--gh-ice:#5a6fd6;--gh-blue:#2f72d9;--a-red:#e53935;--a-track:rgba(22,24,29,.13)}
.list{display:flex;flex-direction:column;gap:10px;color:var(--gh-fg)}
.ban{background:var(--a-panel);border:1px solid var(--a-line);border-radius:20px;padding:12px;display:flex;flex-direction:column;gap:10px;backdrop-filter:blur(22px) saturate(180%);-webkit-backdrop-filter:blur(22px) saturate(180%)}
.ban.alert{border-color:var(--a-red);box-shadow:0 0 0 1px var(--a-red)}
.bh{display:flex;align-items:center;gap:10px;min-width:0}
.bh .t{min-width:0;flex:1}
.n{font-size:15px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.v{font-size:13px;color:var(--gh-mut);line-height:1.3}
.v.alert{color:var(--a-red);font-weight:600}
.v.note{font-size:12px}
.st{font-size:12.5px;font-weight:600;padding:4px 9px;border-radius:12px;background:color-mix(in srgb,var(--c) 16%,transparent);color:var(--c);white-space:nowrap}
.st.alert{--c:var(--a-red)}
.door{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--a-chip);color:var(--gh-mut);flex:none}
.door svg{width:17px;height:17px}
.door.late{background:color-mix(in srgb,var(--a-red) 18%,transparent);color:var(--a-red)}
.bar{height:6px;border-radius:3px;background:var(--a-track);overflow:hidden}
.bar i{display:block;height:100%;border-radius:3px;background:var(--c);transition:width .6s ease}
.row2{display:flex;align-items:center;gap:8px;min-width:0}
.row2[hidden]{display:none}
.row2>label{font-size:12.5px;color:var(--gh-mut);width:84px;flex:none}
.big{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}
.big b{font-size:30px;font-weight:300;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.big span{font-size:13px;color:var(--gh-mut)}
.flags{display:flex;gap:6px;margin-left:auto}
.flags i{font-style:normal;font-size:11.5px;font-weight:600;padding:3px 8px;border-radius:10px;background:var(--a-chip);color:var(--gh-mut)}
.cavs{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.cavs button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:8px 11px;border-radius:14px;border:1px solid transparent;background:var(--a-chip);color:var(--gh-fg);font:inherit;cursor:pointer;text-align:left;min-width:0}
.cavs button b{font-size:13px}
.cavs button span{font-size:11.5px;color:var(--gh-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.cavs button[aria-pressed="true"]{border-color:color-mix(in srgb,var(--gh-heat) 55%,transparent);background:color-mix(in srgb,var(--gh-heat) 14%,transparent)}
.ctl{display:flex;flex-direction:column;gap:8px}
.modes{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none;min-width:0;flex:1}
.modes::-webkit-scrollbar{display:none}
.modes button{flex:none;height:32px;padding:0 11px;border-radius:16px;border:0;background:var(--a-chip);color:var(--gh-fg);font-size:12.5px;font-weight:600;font-family:inherit;cursor:pointer;white-space:nowrap}
.modes button[aria-pressed="true"]{background:color-mix(in srgb,var(--gh-heat) 22%,transparent);color:var(--gh-heat)}
/* frigo */
.modes[data-row="fm"] button[aria-pressed="true"],.modes[data-row="fz"] button[aria-pressed="true"],.modes[data-row="mz"] button[aria-pressed="true"]{background:color-mix(in srgb,var(--gh-cool) 22%,transparent);color:var(--gh-cool)}
.modes button.ice[aria-pressed="true"]{background:color-mix(in srgb,var(--gh-ice) 22%,transparent)!important;color:var(--gh-ice)!important}
.modes button.hol[aria-pressed="true"]{background:color-mix(in srgb,var(--gh-ok) 20%,transparent)!important;color:var(--gh-ok)!important}
.zones{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.zone{background:var(--a-chip);border-radius:16px;padding:10px 10px 8px;display:flex;flex-direction:column;gap:6px;min-width:0}
.zone small{font-size:12px;color:var(--gh-mut);font-weight:600;display:flex;justify-content:space-between;gap:6px}
.zone small i{font-style:normal}
.zone small i.open{color:var(--a-red)}
.zone b{font-size:30px;font-weight:300;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1.05}
.zone b.pend{color:var(--c)}
.zstep{display:flex;align-items:center;justify-content:space-between;gap:4px}
.zstep button{width:34px;height:30px;border-radius:10px;border:0;background:color-mix(in srgb,var(--c) 14%,transparent);color:var(--c);font-size:17px;font-weight:600;font-family:inherit;cursor:pointer;flex:none}
.zstep span{font-size:12px;color:var(--gh-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;text-align:center}
.doors{display:flex;gap:6px;flex-wrap:wrap}
.doors span{font-size:12px;font-weight:600;padding:4px 9px;border-radius:11px;background:var(--a-chip);color:var(--gh-mut)}
.doors span.open{background:color-mix(in srgb,var(--a-red) 16%,transparent);color:var(--a-red)}
.lockrow{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;color:var(--gh-mut)}
.lockrow button{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px 0 10px;border-radius:15px;border:0;background:var(--a-chip);color:var(--gh-fg);font-size:13px;font-weight:600;font-family:inherit;cursor:pointer;flex:none}
.lockrow button svg{width:15px;height:15px}
.lockrow.open{color:var(--gh-heat)}
.lockrow.open button{background:color-mix(in srgb,var(--gh-heat) 18%,transparent);color:var(--gh-heat)}
/* robot */
.facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.facts div{background:var(--a-chip);border-radius:12px;padding:7px 9px;min-width:0}
.facts small{display:block;font-size:11px;color:var(--gh-mut)}
.facts span{font-size:13.5px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
.facts span.low{color:var(--a-red)}
.modes button.bl[aria-pressed="true"]{background:color-mix(in srgb,var(--gh-blue,#2f72d9) 22%,transparent);color:var(--gh-blue,#2f72d9)}
.modes button.zone-chip{background:none;box-shadow:inset 0 0 0 1.5px var(--a-chip)}
.modes button.zone-chip[aria-pressed="true"]{background:none;box-shadow:inset 0 0 0 1.5px var(--gh-blue,#2f72d9);color:var(--gh-blue,#2f72d9)}
.seg2{display:flex;flex:1;background:var(--a-chip);border-radius:12px;padding:3px;gap:3px}
.seg2 button{flex:1;height:30px;border:0;border-radius:9px;background:none;color:var(--gh-mut);font-size:12.5px;font-weight:600;font-family:inherit;cursor:pointer}
.seg2 button[aria-pressed="true"]{background:var(--a-panel);color:var(--gh-fg);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.tgl-row{flex:1;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;font-weight:600}
.ro{flex:1;min-width:0;font-size:14px;font-weight:600;padding:6px 0}
.tgl{width:46px;height:28px;border-radius:14px;border:0;padding:0;background:var(--a-chip);position:relative;cursor:pointer;flex:none;transition:background .2s}
.tgl i{position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .2s}
.tgl[aria-checked="true"]{background:var(--gh-blue,#2f72d9)}
.tgl[aria-checked="true"] i{transform:translateX(18px)}
.acts button.go.rb{color:var(--gh-blue,#2f72d9);background:color-mix(in srgb,var(--gh-blue,#2f72d9) 16%,transparent)}
.step{display:flex;align-items:center;flex:1;justify-content:flex-end}
.step button{width:40px;height:34px;border:0;background:var(--a-chip);color:var(--gh-fg);font-size:18px;font-weight:600;font-family:inherit;cursor:pointer}
.step button:first-child{border-radius:12px 0 0 12px}
.step button:last-child{border-radius:0 12px 12px 0}
.step output{min-width:96px;height:34px;display:grid;place-items:center;background:var(--a-chip);font-size:14px;font-weight:600;font-variant-numeric:tabular-nums;border-left:1px solid var(--a-line);border-right:1px solid var(--a-line)}
.step output.pend{color:var(--gh-heat)}
.acts{display:flex;gap:6px}
.acts button{flex:1;height:40px;border-radius:13px;border:0;background:var(--a-chip);color:var(--gh-fg);font-size:13.5px;font-weight:600;font-family:inherit;cursor:pointer}
.acts button.pri{color:var(--c)}
.bh.tog{cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
.bh .t .v{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chev{flex:none;width:18px;text-align:center;color:var(--gh-mut);font-size:13px}
.ban.mini{padding:10px 12px}
/* pillola di stato a larghezza minima fissa e freccia sempre al suo posto: tutte le card allineate */
.bh>.st{min-width:78px;box-sizing:border-box;text-align:center;flex:none}
/* frigo aperto */
.autob{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:16px;background:var(--a-chip)}
.autob b{font-size:14px}
.autob small{display:block;font-size:12px;color:var(--gh-mut);margin-top:1px}
.zstep.two{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.zstep.two button{width:auto}
.frow{display:flex;flex-direction:column;gap:6px;min-width:0}
.frow>label{font-size:12px;font-weight:600;color:var(--gh-mut)}
.modes.wrap{flex-wrap:wrap;overflow:visible}
.modes.grid3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));overflow:visible}
.modes.grid3 button{height:auto;min-height:34px;padding:5px 6px;white-space:normal;line-height:1.15;border-radius:12px}
.g2b{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.bx{background:var(--a-chip);border-radius:16px;padding:10px 10px 8px;display:flex;flex-direction:column;gap:6px;min-width:0}
.bx small{font-size:12px;color:var(--gh-mut);font-weight:600;display:flex;justify-content:space-between;gap:6px;min-width:0}
.bx small i{font-style:normal;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.bx small i.low{color:var(--a-red);font-weight:600}
.bx b{font-size:26px;font-weight:300;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bx b.txt{font-size:17px;font-weight:600;letter-spacing:0;line-height:1.3}
.bx b.pend{color:var(--c)}
.bx b sub{font-size:13px;font-weight:500;color:var(--gh-mut);vertical-align:baseline;margin-left:3px;letter-spacing:0}
.bstep{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:auto}
.bstep button,.bpick{height:30px;border-radius:10px;border:0;background:color-mix(in srgb,var(--c) 14%,transparent);color:var(--c);font-size:17px;font-weight:600;font-family:inherit;cursor:pointer}
.bpick{font-size:12.5px;margin-top:auto;width:100%}
.bpick[aria-expanded="true"]{background:color-mix(in srgb,var(--c) 26%,transparent)}
.bigacts{display:flex;gap:8px}
.bigacts button{flex:1;height:44px;border-radius:14px;border:0;font-size:14px;font-weight:700;font-family:inherit;cursor:pointer;background:color-mix(in srgb,var(--c) 18%,transparent);color:var(--c)}
.bigacts button.stop{color:var(--a-red);background:color-mix(in srgb,var(--a-red) 14%,transparent)}
.bigacts button.plain{background:var(--a-chip);color:var(--gh-fg)}
.heat{display:flex;flex-direction:column;gap:5px}
.heat small{font-size:12px;color:var(--gh-mut);display:flex;justify-content:space-between;gap:8px}
.sc{display:inline-flex;align-items:center;gap:6px;font-weight:600}
.sc svg{width:16px;height:16px;flex:none}
.sc.on{color:var(--gh-ok)}
.modes.grid2{display:grid;grid-template-columns:1fr 1fr;overflow:visible}
.modes.grid2 button,.modes.wrap button{height:auto;min-height:32px;padding:5px 10px;white-space:normal;line-height:1.15}
.modes.grid2 button{border-radius:12px}
.autob.dual{flex-direction:column;align-items:stretch;gap:10px}
.arow{display:flex;align-items:center;justify-content:space-between;gap:10px}
.arow.sub{padding-top:10px;border-top:1px solid var(--a-line)}
.oggi{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;color:var(--gh-mut);padding-top:8px;border-top:1px solid var(--a-line);min-width:0}
.oggi b{color:var(--gh-fg);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.st.deg{font-size:15px;font-variant-numeric:tabular-nums;padding:3px 10px}
.acts button.go{color:var(--gh-heat);background:color-mix(in srgb,var(--gh-heat) 16%,transparent)}
button{-webkit-tap-highlight-color:transparent;transition:transform .12s}
button:active{transform:scale(.96)}
button:disabled{opacity:.45;cursor:default}
button:focus-visible{outline:2px solid var(--gh-heat);outline-offset:2px}
/* lavatrice */
.phases{display:flex;gap:4px}
.phases div{flex:1;display:flex;flex-direction:column;gap:5px;min-width:0}
.phases i{display:block;height:5px;border-radius:3px;background:var(--a-track)}
.phases div.done i{background:color-mix(in srgb,var(--c) 45%,transparent)}
.phases div.now i{background:var(--c)}
.phases small{font-size:11px;color:var(--gh-mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center}
.phases div.now small{color:var(--c);font-weight:700}
.warn{font-size:12.5px;line-height:1.35;padding:8px 10px;border-radius:12px;background:var(--a-chip);color:var(--gh-mut)}
.acts button.go.wa{color:var(--gh-blue,#2f72d9);background:color-mix(in srgb,var(--gh-blue,#2f72d9) 16%,transparent)}
/* apparecchio senza comandi da app (Remote della lavatrice, Smart Control del forno): comandi grigi, sbiaditi e non toccabili;
   la scelta attuale resta leggibile con un bordo */
.ban.noremote button:disabled{opacity:.38;filter:grayscale(1);pointer-events:none}
.ban.noremote button:disabled[aria-pressed="true"]{opacity:.75;filter:none;background:none!important;box-shadow:inset 0 0 0 1.5px var(--gh-mut);color:var(--gh-fg)!important}
.ban.noremote .ctl .row2>label,.ban.noremote>.row2>label{opacity:.5}
.ban.noremote .step output{opacity:.45}
`;
  class GlassAppliancesCard extends HTMLElement {
    setConfig(config) {
      if (!config || !(hasOven(config) || hasFridge(config) || hasRobot(config) || hasWasher(config))) throw new Error("oven_prefix, fridge_prefix, washer_prefix or robot_entity is required");
      /* le card partono sempre chiuse (niente memoria fra un'apertura e l'altra del pop-up) */
      this._wopen = this._wopen || false;
      this._ropen = this._ropen || false;
      this._rsel = this._rsel || [];
      this._fopen = this._fopen || false;
      this._scrolls = this._scrolls || {};
      this._config = { door_alert_minutes: 1, oven_max_temp: 250, ...config };
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      this._cav = this._cav || "up";
      this._open = this._open || false;
      this._pend = this._pend || {};
      this._sig = "";
      this._render();
    }
    set hass(h) { this._hass = h; this._render(); }
    getCardSize() { return 6; }
    getGridOptions() { return { columns: "full", rows: "auto" }; }
    /* ogni cambio di indirizzo (apertura o chiusura del pop-up, cambio di vista) richiude tutte le card */
    connectedCallback() {
      if (!this._onNav) this._onNav = () => {
        if (!(this._open || this._fopen || this._wopen || this._ropen)) return;
        this._open = this._fopen = this._wopen = this._ropen = this._swpick = this._sopick = false;
        this._sig = ""; this._render();
      };
      ["location-changed", "popstate", "hashchange"].forEach((ev) => window.addEventListener(ev, this._onNav));
      this._onNav();
    }
    disconnectedCallback() {
      clearTimeout(this._wakeT);
      if (this._onNav) ["location-changed", "popstate", "hashchange"].forEach((ev) => window.removeEventListener(ev, this._onNav));
    }

    /* Smart Control del forno: appena acceso il forno manda per qualche secondo un «spento» finto e poi torna
       acceso da solo (visto il 28/11 e il 04/12): uno «spento» arrivato entro 30 s dall'accensione si mostra
       solo se dura più di 20 s */
    _scOff(id) {
      const s = this._hass?.states[id];
      if (!s) return false;
      const t = Date.parse(s.last_changed);
      if (s.state === "on") { this._scOnAt = t; return false; }
      if (s.state !== "off") return false;
      const wait = this._scOnAt && t - this._scOnAt < 30000 ? t + 20000 - Date.now() : 0;
      if (wait <= 0) return true;
      clearTimeout(this._scT);
      this._scT = setTimeout(() => { this._sig = ""; this._render(); }, wait + 200);
      return false;
    }

    /* ---------- lucchetto ---------- */
    _isLocked(k) {
      if (this._config.lock_controls === false) return false;
      return !(this._unlock && this._unlock[k] > Date.now());
    }
    _unlockFor(k) {
      const ms = (Number(this._config.unlock_seconds) || 30) * 1000;
      this._unlock = this._unlock || {};
      this._unlock[k] = Date.now() + ms;
      clearTimeout((this._unlockT = this._unlockT || {})[k]);
      this._unlockT[k] = setTimeout(() => { this._sig = ""; this._render(); }, ms + 50);
    }
    /* ogni comando dato a sbloccato allunga lo sblocco */
    _touchUnlock() { Object.keys(this._unlock || {}).forEach((k) => { if (!this._isLocked(k)) this._unlockFor(k); }); }
    _lockRow(k, off) {
      if (this._config.lock_controls === false || off) return "";
      const L = astr(this._hass), lk = this._isLocked(k);
      const ico = lk
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/></svg>';
      return `<div class="lockrow${lk ? "" : " open"}"><span>${esc(lk ? L.locked : L.unlocked)}</span><button data-unlock="${k}" aria-pressed="${!lk}">${ico}${esc(lk ? L.edit : L.relock)}</button></div>`;
    }

    _call(domain, service, data, quiet) {
      if (domain !== "homeassistant") this._touchUnlock();
      /* LocalThings aggiorna lo stato in ritardo: dopo il comando si chiede di rileggere subito l'apparecchio */
      const c = this._config, o = ovenIds(c, false), l = ovenIds(c, true);
      const fr = hasFridge(c) ? fridgeIds(c) : {}, rb = hasRobot(c) ? robotIds(c) : {}, wa = hasWasher(c) ? washerIds(c) : {};
      const again = [...new Set([].concat(data.entity_id || [], o.job, o.machine, o.light, l.job, l.machine, fr.auto, fr.cool, fr.freeze, fr.holiday, fr.set1, fr.set2, fr.myzone, rb.vac, rb.genius, rb.gmode, rb.cmode, wa.state, wa.phase, wa.pause, wa.sprog, wa.stemp, wa.sspin, wa.left))].filter((e) => e && this._hass.states[e]);
      const refresh = () => this._hass && Promise.resolve(this._hass.callService("homeassistant", "update_entity", { entity_id: again })).catch(() => {});
      [1500, 5000, 12000].forEach((ms) => setTimeout(refresh, ms));
      /* quiet: websocket diretto (niente avviso nero di HA) e niente riga rossa: lo stato vero arriva dalla rilettura.
         Serve per la luce del forno: funziona anche con Smart Control spento, ma LocalThings risponde con un errore */
      if (quiet) return Promise.resolve(this._hass.callWS({ type: "call_service", domain, service, service_data: data })).catch(() => {});
      return Promise.resolve(this._hass.callService(domain, service, data)).catch((e) => {
        this._err = `${astr(this._hass).err}: ${e?.message || e}`;
        clearTimeout(this._errT);
        this._errT = setTimeout(() => { this._err = ""; this._sig = ""; this._render(); }, 8000);
        this._sig = ""; this._render();
      });
    }
    /* temperatura e timer: il numero cambia subito sul banner, il comando parte quando smetti di toccare */
    _bump(key, id, delta, min, max, base) {
      const h = this._hass, p = this._pend[key];
      const cur = p ? p.v : num(h, id) ?? base;
      const step = Math.abs(delta);
      const v = Math.min(max, Math.max(min, Math.round((cur + delta) / step) * step));
      clearTimeout(p?.t);
      const t = setTimeout(() => {
        if (this._pend[key]) this._pend[key].t = null;
        this._call("number", "set_value", { entity_id: id, value: v });
        setTimeout(() => { if (this._pend[key]?.v === v) { delete this._pend[key]; this._sig = ""; this._render(); } }, 6000);
      }, 900);
      this._pend[key] = { v, t, id };
      this._sig = ""; this._render();
    }

    _render() {
      const h = this._hass, c = this._config;
      if (!h || !c || !this.shadowRoot) return;
      const now = Date.now();
      const ids = hasOven(c) ? ovenIds(c, false) : {}, lids = hasOven(c) ? ovenIds(c, true) : {}, fids = hasFridge(c) ? fridgeIds(c) : {}, rids = hasRobot(c) ? robotIds(c) : {}, wids = hasWasher(c) ? washerIds(c) : {};
      this._prepPend(h, c, now);
      const sig = (h.themes?.darkMode ? "d" : "l") + this._cav + this._open + this._fopen + this._ropen + this._wopen + !!this._wmore + !!this._swpick + !!this._sopick + this._rsel.join() + ["oven", "fridge", "robot", "washer"].map((k) => this._isLocked(k)).join() + (this._err || "") + (this._ferr || "") + (this._fmsg || "") + Math.floor(now / 60000) + JSON.stringify(Object.entries(this._pend).map(([k, p]) => [k, p.v])) + [...Object.values(ids), ...Object.values(lids), ...Object.values(fids), ...Object.values(rids), ...Object.values(wids)].map((id) => { const s = h.states[id]; return s ? s.state + "/" + s.last_changed : "-"; }).join("|") + (rids.vac ? JSON.stringify([h.states[rids.vac]?.attributes.cleaning_progress, h.states[rids.vac]?.attributes.current_segment, h.states[rids.vac]?.attributes.cleaned_area, h.states[rids.vac]?.attributes.battery]) : "");
      if (sig === this._sig) return;
      this._sig = sig;
      this._renderBody(h, c, now);
    }
    /* valori in attesa: via quando l'apparecchio li conferma */
    _prepPend(h, c, now) {
      /* modalità del robot scelte dalla card: valgono finché il robot non le conferma */
      if (hasRobot(c)) {
        const real = robotModel(h, c, now, {});
        if (real && this._pend.rgenius?.v === real.genius) delete this._pend.rgenius;
        if (real && this._pend.rdeep?.v === real.deep) delete this._pend.rdeep;
        if (real && this._pend.rcmode?.v === real.cmode) delete this._pend.rcmode;
        if (real && this._pend.rgmode?.v === real.gmode) delete this._pend.rgmode;
      }
      /* un valore in attesa che l'apparecchio ha già preso non serve più (le modalità del frigo hanno la loro regola) */
      Object.entries(this._pend).forEach(([k, p]) => { if (!p.t && !p.mode && (num(h, p.id) === p.v || h.states[p.id]?.state === p.v)) delete this._pend[k]; });
      if (hasFridge(c) && (this._pend.fmode || this._pend.fzmode)) {
        const real = fridgeModel(h, c, now, {});
        if (real && this._pend.fmode?.v === real.mode) delete this._pend.fmode;
        if (real && this._pend.fzmode?.v === real.fz) delete this._pend.fzmode;
      }
    }
    _renderBody(h, c, now) {
      const m = hasOven(c) ? ovenModel(h, c, now) : null;
      const f = hasFridge(c) ? fridgeModel(h, c, now, this._pend) : null;
      /* la modalità del robot è una scelta della card: parte con Avvia (il robot non la tiene se gliela si manda prima) */
      const rm = this._rmode;
      const r = hasRobot(c) ? robotModel(h, c, now, rm ? { rgenius: { v: rm.genius }, rdeep: { v: rm.deep }, rgmode: rm.gmode ? { v: rm.gmode } : undefined, rcmode: rm.cmode ? { v: rm.cmode } : undefined } : {}) : null;
      const w = hasWasher(c) ? washerModel(h, c, now) : null;
      const scheme = h.themes?.darkMode ? "dark" : "light";
      /* frigo, lavatrice, robot, forno */
      const body = (f ? this._fridge(f) : "") + (w ? this._washer(w) : "") + (r ? this._robot(r) : "") + (hasOven(c) ? (m ? this._oven(m) : `<div class="ban"><div class="v">${esc(astr(h).unav)}</div></div>`) : "");
      /* min_height (es. 50vh): nel pop-up dal basso, con una riga sola il foglio sarebbe bassissimo */
      const mh = c.min_height ? String(c.min_height).replace(/[^0-9a-z.%]/gi, "") : "";
      /* card_css: ritocchi di stile dalla configurazione, senza una nuova versione del file (come nella Home) */
      this.shadowRoot.innerHTML = `<style>${ACSS}${RING_CSS}${c.card_css ? String(c.card_css).replace(/<\/style/gi, "") : ""}</style><div class="list" data-scheme="${scheme}"${mh ? ` style="min-height:${/^\d+(\.\d+)?$/.test(mh) ? mh + "px" : mh}"` : ""}>${body}</div>`;
      this.shadowRoot.querySelectorAll("[data-row]").forEach((r) => {
        const k = r.dataset.row;
        if (this._scrolls[k]) r.scrollLeft = this._scrolls[k];
        r.addEventListener("scroll", () => { this._scrolls[k] = r.scrollLeft; }, { passive: true });
      });
      this.shadowRoot.querySelectorAll("[data-unlock]").forEach((b) => b.addEventListener("click", () => {
        const k = b.dataset.unlock;
        if (this._isLocked(k)) this._unlockFor(k);
        else { this._unlock[k] = 0; clearTimeout(this._unlockT?.[k]); }
        this.dispatchEvent(new CustomEvent("haptic", { bubbles: true, composed: true, detail: "light" }));
        this._sig = ""; this._render();
      }));
      this._wireOven(m);
      this._wireFridge(f);
      this._wireRobot(r);
      this._wireWasher(w);
      clearTimeout(this._wakeT);
      const wake = Math.min(m?.wake || Infinity, f?.wake || Infinity, r?.wake || Infinity, w?.wake || Infinity);
      if (wake !== Infinity) this._wakeT = setTimeout(() => { this._sig = ""; this._render(); }, wake);
    }

    /* ---------- lavatrice ---------- */
    _washer(w) {
      const h = this._hass, c = this._config, T = w.T, ids = w.ids;
      /* da spenta non c'è niente da aprire: riga chiusa, senza freccia */
      const open = !!this._wopen && !w.offline;
      const name = esc(c.washer_name || T.washer);
      const head = `<div class="bh tog" data-wtoggle role="button" tabindex="0" aria-expanded="${open}">${ringHtml(w.ring, open ? 44 : 38)}<div class="t"><div class="n">${name}</div><div class="v${w.alert && !open ? " alert" : ""}">${esc(w.detail)}</div></div><span class="st${w.alert ? " alert" : ""}" style="--c:${w.color}">${esc(w.chip)}</span><span class="chev" aria-hidden="true">${w.offline ? "" : open ? "▴" : "▾"}</span></div>`;
      if (!open) return `<div class="ban mini${w.alert ? " alert" : ""}" style="--c:${w.color}">${head}</div>`;
      if (w.offline) return `<div class="ban" style="--c:${w.color}">${head}<div class="v note">${esc(T.offLine)}</div></div>`;
      /* senza «Remote» sulla lavatrice i comandi dall'app non vanno: grigi e non toccabili, con l'avviso al posto del lucchetto */
      const ctl = w.running || ["ready", "delayed"].includes(w.k);
      const noRemote = !w.remote && ctl;
      const dis = !w.remote || this._isLocked("washer") ? " disabled" : "";
      /* finita o in errore non ci sono comandi: niente lucchetto né avviso */
      const rIco = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 3C7.8 3 4 4.6 1.2 7.3L12 21 22.8 7.3C20 4.6 16.2 3 12 3m0 2c3 0 5.8 1 8 2.7l-8 10.1-8-10.1C6.2 6 9 5 12 5Z"/></svg>';
      const top = !ctl ? "" : noRemote ? `<div class="lockrow"><span class="sc">${rIco}${esc(T.remoteShort)}</span></div>` : this._lockRow("washer", false);
      const A = astr(h), P = this._pend;
      const busy = w.running || w.k === "done" || w.k === "error";
      const sp = h.states[ids.sprog], opts = sp?.attributes.options || [];
      const curP = busy ? w.prog : (P.wprog?.v ?? w.hold ?? sp?.state);
      const temps = h.states[ids.stemp]?.attributes.options || [], spins = h.states[ids.sspin]?.attributes.options || [];
      const curT = P.wtemp?.v ?? h.states[ids.stemp]?.state, curS = P.wspin?.v ?? h.states[ids.sspin]?.state;
      /* − e + passano all'opzione vera precedente o successiva; durante il lavaggio non si cambiano */
      const near = (list, cur, d) => { const i = list.indexOf(cur), j = i + d; return i >= 0 && j >= 0 && j < list.length ? list[j] : null; };
      const steps = (attr, list, cur) => { const a = near(list, cur, -1), b = near(list, cur, 1); const off = (x) => (!x || busy || dis ? " disabled" : ""); return `<div class="bstep"><button ${attr}="${esc(a ?? "")}" aria-label="−"${off(a)}>−</button><button ${attr}="${esc(b ?? "")}" aria-label="+"${off(b)}>+</button></div>`; };
      const tTxt = busy ? (w.tempTxt || "–") : BAD.includes(curT) || curT == null ? "–" : curT === "0" ? T.cold : `${curT}°`;
      const sV = busy ? w.spinV : curS;
      const sTxt = BAD.includes(sV) || sV == null ? "–" : sV === "0" ? T.noSpin : sV;
      const progTxt = curP && !BAD.includes(curP) ? curP : "–";
      const favSrc = Array.isArray(c.washer_programs) && c.washer_programs.length ? c.washer_programs : WASHER_FAV;
      const fav = favSrc.filter((o) => opts.includes(o));
      const progs = this._wmore ? [...fav, ...opts.filter((o) => !fav.includes(o))] : (BAD.includes(curP) || fav.includes(curP) ? fav : [curP, ...fav]);
      const boxP = `<div class="bx" style="--c:var(--gh-blue)"><small>${esc(T.prog)}</small><b class="txt">${esc(progTxt)}</b>${busy || !opts.length ? "" : `<button class="bpick" data-swpick aria-expanded="${!!this._swpick}"${dis}>${esc(A.change)} ▾</button>`}</div>`;
      let boxE;
      if (w.k === "done") boxE = `<div class="bx"><small>${esc(T.doneL)}</small><b>${esc(w.doneAt || "–")}</b></div>`;
      else if (busy) boxE = `<div class="bx"><small><span>${esc(T.endL)}</span><i>${esc(w.k === "paused" ? T.paused : w.leftTxt ? T.left(w.leftTxt) : "")}</i></small><b>${esc(w.end || "–")}</b></div>`;
      else {
        const dly = h.states[ids.delay], pd = P.wdelay, dv = pd ? pd.v : num(h, ids.delay) || 0;
        boxE = dly ? `<div class="bx" style="--c:var(--gh-blue)"><small>${esc(T.startL)}</small><b class="txt${pd ? " pend" : ""}">${esc(dv ? T.inT(A.min(dv)) : T.now)}</b><div class="bstep"><button data-wdelay="-1" aria-label="−30 min"${dis}>−</button><button data-wdelay="1" aria-label="+30 min"${dis}>+</button></div></div>`
          : `<div class="bx"><small>${esc(T.endL)}</small><b>${esc(w.leftTxt || "–")}</b></div>`;
      }
      const boxT = `<div class="bx" style="--c:var(--gh-blue)"><small>${esc(T.temp)}</small><b class="${P.wtemp ? "pend" : ""}">${esc(tTxt)}</b>${steps("data-wtemp", temps, curT)}</div>`;
      const boxS = `<div class="bx" style="--c:var(--gh-blue)"><small>${esc(T.spinL)}</small><b class="${P.wspin ? "pend" : ""}">${esc(sTxt)}${sTxt !== "–" && sV !== "0" ? `<sub>${esc(T.rpm)}</sub>` : ""}</b>${steps("data-wspin", spins, curS)}</div>`;
      const picker = !busy && this._swpick ? `<div class="modes wrap" data-row="wp">${progs.map((o) => `<button data-wprog="${esc(o)}" class="bl" aria-pressed="${o === curP}"${dis}>${esc(o)}</button>`).join("")}${this._wmore || opts.length <= fav.length ? "" : `<button data-wmore${dis}>${esc(T.more)}</button>`}</div>` : "";
      const phases = w.running || w.k === "done" ? `<div class="phases">${T.phases.map((n, i) => `<div class="${i < w.phIdx ? "done" : i === w.phIdx ? "now" : ""}"><i></i><small>${esc(n)}</small></div>`).join("")}</div>` : "";
      const acts = w.running ? `<div class="bigacts" style="--c:var(--gh-blue)">${w.k === "paused" ? `<button data-wact="resume"${dis}>${esc(T.resume)}</button>` : `<button data-wact="pause"${dis}>${esc(T.pause)}</button>`}<button class="stop" data-wact="stop"${dis}>${esc(T.stop)}</button></div>`
        : busy ? "" : `<div class="bigacts" style="--c:var(--gh-blue)"><button data-wact="start"${dis}>${esc(T.start)}</button></div>`;
      /* in fondo l'ultimo lavaggio finito (storico 7 giorni) */
      const hist = this._hist("washer-s", [ids.state, ids.prog], 168);
      const sh = hist?.[ids.state] || [];
      let last = null;
      for (let i = sh.length - 1; i >= 0 && !last; i--) {
        if (sh[i].s !== "finished") continue;
        const end = (sh[i].lc ?? sh[i].lu) * 1000;
        let start = null;
        for (let j = i - 1; j >= 0; j--) { if (sh[j].s === "running") start = (sh[j].lc ?? sh[j].lu) * 1000; else if (start != null) break; }
        const ph = (hist?.[ids.prog] || []).filter((x) => !BAD.includes(x.s) && (x.lc ?? x.lu) * 1000 <= end + 300000);
        last = { end, start, prog: ph.length ? ph[ph.length - 1].s : "" };
      }
      const hm = (t) => new Date(t).toLocaleTimeString(h.locale?.language || h.language || "it", { hour: "2-digit", minute: "2-digit" });
      const oggi = last && !(w.k === "done") ? `<div class="oggi"><span>${esc(T.lastW)}</span><b>${esc([last.start ? `${this._when(last.start)} → ${hm(last.end)}` : this._when(last.end), last.prog].filter(Boolean).join(" · "))}</b></div>` : "";
      return `<div class="ban${w.alert ? " alert" : ""}${noRemote ? " noremote" : ""}" style="--c:${w.color}">
        ${head}
        ${top}
        ${w.k === "error" ? `<div class="v alert">${esc(w.detail)}</div>` : ""}
        ${phases}
        <div class="g2b">${boxP}${boxE}${boxT}${boxS}</div>
        ${picker}
        ${this._werr ? `<div class="v alert">${esc(this._werr)}</div>` : ""}
        ${acts}
        ${oggi}
      </div>`;
    }

    _wireWasher(w) {
      if (!w) return;
      const root = this.shadowRoot, h = this._hass, ids = w.ids;
      const rerender = () => { this._sig = ""; this._render(); };
      root.querySelectorAll("[data-wtoggle]").forEach((el) => {
        const go = () => {
          this._wopen = !this._wopen;
          rerender();
        };
        el.addEventListener("click", go);
        el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      });
      /* la scelta si vede subito; sparisce quando la lavatrice la conferma (o dopo 10 s) */
      const pick = (key, id, option) => {
        this._pend[key] = { v: option, id, t: null };
        setTimeout(() => { if (this._pend[key]?.v === option) { delete this._pend[key]; rerender(); } }, 10000);
        this._call("select", "select_option", { entity_id: id, option });
        rerender();
      };
      root.querySelectorAll("[data-wprog]").forEach((b) => b.addEventListener("click", () => { this._swpick = false; delete WASH_HOLD[ids.state]; pick("wprog", ids.sprog, b.dataset.wprog); }));
      root.querySelectorAll("[data-swpick]").forEach((b) => b.addEventListener("click", () => { this._swpick = !this._swpick; this._touchUnlock(); rerender(); }));
      root.querySelectorAll("[data-wtemp]").forEach((b) => b.addEventListener("click", () => b.dataset.wtemp && pick("wtemp", ids.stemp, b.dataset.wtemp)));
      root.querySelectorAll("[data-wspin]").forEach((b) => b.addEventListener("click", () => b.dataset.wspin && pick("wspin", ids.sspin, b.dataset.wspin)));
      root.querySelectorAll("[data-wmore]").forEach((b) => b.addEventListener("click", () => { this._wmore = true; this._touchUnlock(); rerender(); }));
      root.querySelectorAll("[data-wdelay]").forEach((b) => b.addEventListener("click", () => {
        const st = h.states[ids.delay], step = Number(st?.attributes.step) || 30;
        this._bump("wdelay", ids.delay, Number(b.dataset.wdelay) * step, Number(st?.attributes.min ?? 0), Number(st?.attributes.max ?? 1410), 0);
      }));
      root.querySelectorAll("[data-wact]").forEach((b) => b.addEventListener("click", () => {
        const a = b.dataset.wact;
        if (a === "start") {
          const prog = this._pend.wprog?.v ?? this._hass.states[ids.sprog]?.state;
          if (prog && !BAD.includes(prog)) {
            WASH_HOLD[ids.state] = { prog, until: Date.now() + WASH_HOLD_MS };
            setTimeout(rerender, WASH_HOLD_MS + 100);
          }
          this._call("button", "press", { entity_id: ids.start });
        }
        if (a === "stop") this._call("button", "press", { entity_id: ids.stop });
        if (a === "pause") this._call("switch", "turn_on", { entity_id: ids.pause });
        if (a === "resume") this._call("switch", "turn_off", { entity_id: ids.pause });
        this.dispatchEvent(new CustomEvent("haptic", { bubbles: true, composed: true, detail: "light" }));
      }));
    }

    /* ---------- robot ---------- */
    _robot(r) {
      const c = this._config, T = r.T;
      const open = !!this._ropen;
      const name = esc(c.robot_name || T.robot);
      const chip = T[r.k] || r.k;
      const head = `<div class="bh tog" data-rtoggle role="button" tabindex="0" aria-expanded="${open}">${ringHtml(r.ring, open ? 44 : 38)}<div class="t"><div class="n">${name}</div><div class="v${r.alert && !open ? " alert" : ""}">${esc(r.detail)}</div></div><span class="st${r.alert ? " alert" : ""}" style="--c:${r.color}">${esc(chip)}</span><span class="chev" aria-hidden="true">${open ? "▴" : "▾"}</span></div>`;
      if (!open) return `<div class="ban mini${r.alert ? " alert" : ""}" style="--c:${r.color}">${head}</div>`;
      const locked = this._isLocked("robot");
      const dis = r.offline || locked ? " disabled" : "";
      const sel = this._rsel;
      const btn = (attr, v, label, on, cls = "") => `<button ${attr}="${esc(v)}" class="${cls}" aria-pressed="${on}"${dis}>${esc(label)}</button>`;
      /* dove: zone contornate in alto, sotto tutte le stanze a capo (niente riga che scorre) */
      const where = r.running ? "" : `<div class="frow"><label>${esc(T.where)}</label><div class="modes wrap" data-row="rw">${btn("data-rall", "1", T.whole, sel.length === 0, "bl")}${r.zones.map((z, i) => btn("data-rzone", i, z.name, z.rooms.every((id) => sel.includes(id)), "zone-chip")).join("")}</div><div class="modes wrap" data-row="rr">${r.rooms.map((x) => btn("data-rroom", x.id, x.name, sel.includes(x.id), "bl")).join("")}</div></div>`;
      /* con CleanGenius spento il robot non elenca le sue modalità: si usano quelle note */
      const gOpts = r.gmodeOpts.length ? r.gmodeOpts : Object.keys(T.gmodes);
      const gCur = r.gmode && gOpts.includes(r.gmode) ? r.gmode : gOpts[0];
      const modeTxt = r.genius
        ? [T.genius, T.gmodes[r.gmode] || "", r.deep ? T.deep : ""].filter(Boolean).join(" · ")
        : [T.custom, T.cmodes[r.cmode] || ""].filter(Boolean).join(" · ");
      /* CleanGenius come Auto-Set del frigo: interruttore, sotto Pulizia profonda; poi le modalità di quel modo */
      const modes = r.modeRO
        ? `<div class="frow"><label>${esc(T.mode)}</label><div class="ro">${esc(modeTxt)}</div></div>`
        : `<div class="autob dual"><div class="arow"><div><b>${esc(T.genius)}</b><small>${esc(T.geniusSub)}</small></div><button class="tgl" role="switch" aria-checked="${r.genius}" aria-label="${esc(T.genius)}" data-rgen="${r.genius ? "0" : "1"}"${dis}><i></i></button></div>${r.genius ? `<div class="arow sub"><div><b>${esc(T.deep)}</b><small>${esc(T.deepSub)}</small></div><button data-rdeep class="tgl" role="switch" aria-checked="${r.deep}" aria-label="${esc(T.deep)}"${dis}><i></i></button></div>` : ""}</div>
        <div class="frow"><label>${esc(r.genius ? T.geniusModes : T.mode)}</label><div class="modes grid2" data-row="${r.genius ? "rg" : "rc"}">${r.genius ? gOpts.map((o) => btn("data-rgmode", o, T.gmodes[o] || o, o === gCur, "bl")).join("") : r.cmodeOpts.map((o) => btn("data-rcmode", o, T.cmodes[o] || o, o === r.cmode, "bl")).join("")}</div></div>`;
      const acts = r.running
        ? `${r.k === "paused" ? `<button data-ract="resume"${dis}>${esc(T.resume)}</button>` : `<button data-ract="pause"${dis}>${esc(T.pause)}</button>`}<button class="plain" data-ract="home"${dis}>${esc(T.home)}</button>`
        : `<button data-ract="start"${dis}>${esc(T.start)}</button>`;
      const low = r.worst && r.worst[1] < 10;
      return `<div class="ban${r.alert ? " alert" : ""}" style="--c:${r.color}">
        ${head}
        ${this._lockRow("robot", r.offline)}
        ${r.line ? `<div class="v${r.alert ? " alert" : ""}">${esc(r.line)}</div>` : ""}
        ${r.running && r.k !== "washing" ? `<div class="bar"><i style="width:${Math.round(r.prog)}%"></i></div>` : ""}
        <div class="g2b"><div class="bx"><small>${esc(T.battery)}</small><b>${r.bat != null ? `${r.bat}%` : "–"}</b></div><div class="bx"><small><span>${esc(T.parts)}</span><i class="${low ? "low" : ""}">${esc(r.worst ? (low ? T.partNames[r.worst[0]] : T.partsAll) : "")}</i></small><b>${r.worst ? `${r.worst[1]}%` : "–"}</b></div></div>
        ${where}
        ${modes}
        ${this._rerr ? `<div class="v alert">${esc(this._rerr)}</div>` : ""}
        <div class="bigacts" style="--c:var(--gh-blue)">${acts}</div>
      </div>`;
    }

    _wireRobot(r) {
      if (!r) return;
      const root = this.shadowRoot, h = this._hass, ids = r.ids;
      const rerender = () => { this._sig = ""; this._render(); };
      root.querySelectorAll("[data-rtoggle]").forEach((el) => {
        const go = () => {
          this._ropen = !this._ropen;
          rerender();
        };
        el.addEventListener("click", go);
        el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      });
      /* la scelta delle stanze resta nella card (nessun comando finché non si preme Avvia) */
      const touch = () => this._touchUnlock();
      root.querySelectorAll("[data-rall]").forEach((b) => b.addEventListener("click", () => { this._rsel = []; touch(); rerender(); }));
      root.querySelectorAll("[data-rzone]").forEach((b) => b.addEventListener("click", () => {
        const z = r.zones[Number(b.dataset.rzone)];
        const on = z.rooms.every((id) => this._rsel.includes(id));
        this._rsel = on ? this._rsel.filter((id) => !z.rooms.includes(id)) : [...new Set([...this._rsel, ...z.rooms])];
        touch(); rerender();
      }));
      root.querySelectorAll("[data-rroom]").forEach((b) => b.addEventListener("click", () => {
        const id = Number(b.dataset.rroom);
        this._rsel = this._rsel.includes(id) ? this._rsel.filter((x) => x !== id) : [...this._rsel, id];
        touch(); rerender();
      }));
      const pend = (key, v) => {
        this._pend[key] = { v, mode: true };
        setTimeout(() => { if (this._pend[key]?.v === v) { delete this._pend[key]; rerender(); } }, 30000);
      };
      void pend;
      /* la scelta della modalità resta nella card finché non si preme Avvia */
      const local = () => (this._rmode = this._rmode || { genius: r.genius, deep: r.deep, gmode: r.gmode && !BAD.includes(r.gmode) ? r.gmode : null, cmode: r.cmode && !BAD.includes(r.cmode) ? r.cmode : null });
      root.querySelectorAll("[data-rgen]").forEach((b) => b.addEventListener("click", () => { local().genius = b.dataset.rgen === "1"; touch(); rerender(); }));
      root.querySelectorAll("[data-rdeep]").forEach((b) => b.addEventListener("click", () => { const m = local(); m.deep = !m.deep; touch(); rerender(); }));
      root.querySelectorAll("[data-rgmode]").forEach((b) => b.addEventListener("click", () => { local().gmode = b.dataset.rgmode; touch(); rerender(); }));
      root.querySelectorAll("[data-rcmode]").forEach((b) => b.addEventListener("click", () => { local().cmode = b.dataset.rcmode; touch(); rerender(); }));
      /* un comando alla volta, aspettando la risposta di HA */
      const send = (domain, service, data) => (h.states[data.entity_id] || domain === "dreame_vacuum" || domain === "vacuum") ? Promise.resolve(this._hass.callService(domain, service, data)) : Promise.resolve();
      root.querySelectorAll("[data-ract]").forEach((b) => b.addEventListener("click", () => {
        const a = b.dataset.ract, vac = { entity_id: ids.vac };
        if (a === "start") {
          /* prima la modalità scelta, subito dopo l'avvio: il robot la usa per questa pulizia */
          const m = this._rmode || { genius: r.genius, deep: r.deep, gmode: r.gmode, cmode: r.cmode };
          const steps = m.genius
            ? [["select", "select_option", { entity_id: ids.genius, option: m.deep ? "deep_cleaning" : "routine_cleaning" }], m.gmode && !BAD.includes(m.gmode) ? ["select", "select_option", { entity_id: ids.gmode, option: m.gmode }] : null]
            : [["select", "select_option", { entity_id: ids.genius, option: "off" }], m.cmode && !BAD.includes(m.cmode) ? ["select", "select_option", { entity_id: ids.cmode, option: m.cmode }] : null];
          steps.push(this._rsel.length ? ["dreame_vacuum", "vacuum_clean_segment", { entity_id: ids.vac, segments: [...this._rsel] }] : ["vacuum", "start", vac]);
          this._touchUnlock();
          steps.filter(Boolean).reduce((p, s) => p.then(() => send(...s)), Promise.resolve())
            .then(() => { this._rerr = ""; [1500, 5000].forEach((ms) => setTimeout(() => this._hass && Promise.resolve(this._hass.callService("homeassistant", "update_entity", { entity_id: [ids.vac] })).catch(() => {}), ms)); })
            .catch((e) => { this._rerr = `${astr(h).err}: ${e?.message || e}`; rerender(); });
        }
        if (a === "resume") this._call("vacuum", "start", vac);
        if (a === "pause") this._call("vacuum", "pause", vac);
        if (a === "home") this._call("vacuum", "return_to_base", vac);
        if (a === "stop") this._call("vacuum", "stop", vac);
        if (a === "empty") this._call("button", "press", { entity_id: ids.empty });
        if (a === "dry") this._call("button", "press", { entity_id: ids.dry });
        this.dispatchEvent(new CustomEvent("haptic", { bubbles: true, composed: true, detail: "light" }));
      }));
    }

    /* storico di HA (aperture del frigo, ultimo lavaggio): letto quando serve, al massimo ogni 10 minuti */
    _hist(key, ids, hours) {
      const H = (this._histC = this._histC || {}), e = H[key], h = this._hass;
      if (e && (e.loading || Date.now() - e.t < 600000)) return e.data;
      const list = ids.filter((id) => id && h.states[id]);
      if (!list.length || !h.callWS) return null;
      H[key] = { loading: true, t: Date.now(), data: e?.data };
      h.callWS({ type: "history/history_during_period", start_time: new Date(Date.now() - hours * 3600000).toISOString(), entity_ids: list, minimal_response: true, no_attributes: true, significant_changes_only: false })
        .then((r) => { H[key] = { t: Date.now(), data: r || {} }; })
        .catch(() => { H[key] = { t: Date.now(), data: e?.data || null }; })
        .finally(() => { this._sig = ""; this._render(); });
      return e?.data || null;
    }
    _when(t) {
      const h = this._hass, D = dstr(h), lang = h.locale?.language || h.language || "it";
      const d = new Date(t), now = new Date();
      const hm = d.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" });
      const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
      const diff = Math.round((day(now) - day(d)) / 86400000);
      if (diff <= 0) return D.at(hm);
      if (diff === 1) return D.yesterday(hm);
      return `${d.toLocaleDateString(lang, { weekday: "short" })} ${hm}`;
    }

    /* ---------- frigo ---------- */
    _fridge(f) {
      const h = this._hass, c = this._config, T = f.T;
      const open = !!this._fopen;
      const name = esc(c.fridge_name || T.fridge);
      /* sotto il minuto «adesso» (prima arrotondava a «1 min» appena aperta), poi i minuti interi */
      const ageTxt = (ms) => (ms < 60000 ? T.justNow : astr(h).min(Math.floor(ms / 60000)));
      let detail;
      if (f.late) detail = T.doorLate(f.late.name, ageTxt(f.late.age));
      else if (f.hasErr) detail = `${T.error} ${f.err}`;
      else if (f.offline) detail = T.offLine;
      else detail = T.line(degTxt(f.set1), degTxt(f.set2));
      const doorIco = f.anyOpen && (open || !f.late) ? `<span class="door${f.late ? " late" : ""}" title="${esc(T.doorNames[0])}">${SVG_DOOR}</span>` : "";
      const head = `<div class="bh tog" data-ftoggle role="button" tabindex="0" aria-expanded="${open}">${ringHtml(f.ring, open ? 44 : 38)}<div class="t"><div class="n">${name}</div><div class="v${f.alert && !open ? " alert" : ""}">${esc(detail)}</div></div>${doorIco}<span class="st${f.alert ? " alert" : ""}" style="--c:${f.color}">${esc(f.chip)}</span><span class="chev" aria-hidden="true">${open ? "▴" : "▾"}</span></div>`;
      if (!open) return `<div class="ban mini${f.alert ? " alert" : ""}" style="--c:${f.color}">${head}</div>`;
      /* lucchetto: comandi bloccati finché non si tocca «Modifica» (si richiudono da soli) */
      const locked = this._isLocked("fridge");
      const dis = f.offline || locked ? " disabled" : "";
      const ps1 = this._pend.fset1, ps2 = this._pend.fset2;
      const v1 = ps1 ? ps1.v : f.set1, v2 = ps2 ? ps2.v : f.set2;
      /* in Auto-Set e nelle altre modalità le temperature le regola il frigo: − e + spenti */
      const lock1 = f.mode !== "man", lock2 = f.fz !== "man";
      const fridgeOpen = f.doors.some((d) => d.k !== "door_f" && d.open), freezerOpen = f.doors.some((d) => d.k === "door_f" && d.open);
      const D = dstr(h), A = astr(h);
      /* come la scheda grande, senza disegno: Auto-Set, i due riquadri con la porta, Modalità, My Zone, Oggi */
      const zone = (label, v, key, col, isOpen, lock, pend) => `<div class="zone" style="--c:${col}"><small><span>${esc(label)}</span><i class="${isOpen ? "open" : ""}">${isOpen ? T.open : T.closed}</i></small><b class="${pend ? "pend" : ""}">${degTxt(v)}</b><div class="zstep two"><button data-fset="${key}" data-d="-1" aria-label="−1 °C"${lock || dis ? " disabled" : ""}>−</button><button data-fset="${key}" data-d="1" aria-label="+1 °C"${lock || dis ? " disabled" : ""}>+</button></div></div>`;
      const autoOn = f.mode === "auto";
      /* modalità: grigie con Auto-Set; toccare quella accesa torna a Manuale */
      const mbtn = (attr, k, n, cur, cls) => `<button ${attr}="${k === cur ? "man" : k}" class="${cls}" aria-pressed="${k === cur}"${autoOn || dis ? " disabled" : ""}>${esc(n)}</button>`;
      const zones = (f.zoneOpts.length ? f.zoneOpts : Object.keys(T.zones)).map((z) => [z, T.zones[z] || z]);
      const zoneCur = this._pend.fzone?.v ?? f.zone;
      /* aperture da mezzanotte (storico 24 ore) */
      const hist = this._hist("fridge", [f.ids.door_a, f.ids.door_b, f.ids.door_f], 24);
      const midnight = new Date(); midnight.setHours(0, 0, 0, 0);
      const opens = [];
      [f.ids.door_a, f.ids.door_b, f.ids.door_f].forEach((id) => {
        let at = null;
        (hist?.[id] || []).forEach((x) => { const t = (x.lc ?? x.lu) * 1000; if (x.s === "on") at = t; else if (at != null) { opens.push({ at, dur: t - at }); at = null; } });
        if (at != null) opens.push({ at, dur: Date.now() - at });
      });
      const today = opens.filter((o) => o.at >= midnight.getTime()).sort((a, b) => b.at - a.at);
      const longest = Math.max(0, ...today.map((o) => o.dur));
      const durTxt = (ms) => (ms < 60000 ? D.secs(Math.max(1, Math.round(ms / 1000))) : A.min(Math.round(ms / 60000)));
      const oggi = hist ? `<div class="oggi"><span>${esc(`${D.today} · ${D.openings.toLowerCase()} ${today.length}`)}</span><b>${esc(today.length ? [D.lastOpen(this._when(today[0].at)), longest ? D.longest(durTxt(longest)) : ""].filter(Boolean).join(" · ") : D.none)}</b></div>` : "";
      return `<div class="ban${f.alert ? " alert" : ""}" style="--c:${f.color}">
        ${head}
        ${this._lockRow("fridge", f.offline)}
        ${f.late ? `<div class="v alert">${esc(T.doorLate(f.late.name, ageTxt(f.late.age)))}</div>` : ""}
        ${f.hasErr ? `<div class="v alert">${esc(T.errLine(f.err))}</div>` : ""}
        ${f.offline ? `<div class="v alert">${esc(T.offLine)}</div>` : ""}
        <div class="autob"><div><b>${esc(T.auto)}</b><small>${esc(autoOn ? D.autoOn : D.autoOff)}</small></div><button class="tgl" role="switch" aria-checked="${autoOn}" aria-label="${esc(T.auto)}" data-fmode="${autoOn ? "man" : "auto"}"${dis}><i></i></button></div>
        <div class="zones">${zone(T.fridge, v1, "set1", "var(--gh-cool)", fridgeOpen, lock1, ps1)}${zone(T.freezer, v2, "set2", "var(--gh-ice)", freezerOpen, lock2, ps2)}</div>
        <div class="frow"><label>${esc(D.modes)}</label><div class="modes wrap" data-row="fm">${mbtn("data-fmode", "cool", T.cool, f.mode, "ice")}${mbtn("data-fzmode", "sf", T.sf, f.fz, "ice")}${mbtn("data-fmode", "holiday", T.holiday, f.mode, "hol")}</div></div>
        ${zones.length ? `<div class="frow"><label>${esc(T.myzone)}</label><div class="modes grid3" data-row="mz">${zones.map(([k, n]) => `<button data-fzone="${esc(k)}" aria-pressed="${k === zoneCur}"${dis}>${esc(n)}</button>`).join("")}</div></div>` : ""}
        ${this._ferr ? `<div class="v alert">${esc(this._ferr)}</div>` : ""}
        ${oggi}
      </div>`;
    }

    _wireFridge(f) {
      if (!f) return;
      const root = this.shadowRoot, h = this._hass, c = this._config, ids = f.ids, T = f.T;
      const rerender = () => { this._sig = ""; this._render(); };
      root.querySelectorAll("[data-ftoggle]").forEach((el) => {
        const go = () => {
          this._fopen = !this._fopen;
          rerender();
        };
        el.addEventListener("click", go);
        el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      });
      const on = (k) => h.states[ids[k]]?.state === "on";
      /* le modalità sono scelte singole: la card mostra subito la scelta e la tiene finché il frigo non la conferma (al massimo 30 s) */
      const choose = (key, v, calls) => {
        this._pend[key] = { v, mode: true };
        setTimeout(() => { if (this._pend[key]?.v === v) { delete this._pend[key]; rerender(); } }, 30000);
        calls.filter(Boolean).forEach(([svc, k]) => ids[k] && h.states[ids[k]] && this._call("switch", svc, { entity_id: ids[k] }));
        rerender();
      };
      root.querySelectorAll("[data-fmode]").forEach((b) => b.addEventListener("click", () => {
        const v = b.dataset.fmode;
        if (v === "auto") choose("fmode", v, [["turn_on", "auto"], on("holiday") && ["turn_off", "holiday"], on("cool") && ["turn_off", "cool"]]);
        if (v === "cool") choose("fmode", v, [["turn_on", "cool"]]);
        if (v === "holiday") choose("fmode", v, [["turn_on", "holiday"]]);
        if (v === "man") choose("fmode", v, [on("auto") && ["turn_off", "auto"], on("holiday") && ["turn_off", "holiday"], f.mode === "cool" && ["turn_off", "cool"]]);
        /* Auto-Set è uno solo per frigo e freezer */
        if (v === "auto" && f.fz === "man") this._pend.fzmode = { v: "auto", mode: true };
        if (v !== "auto" && f.fz === "auto") this._pend.fzmode = { v: "man", mode: true };
        setTimeout(() => { delete this._pend.fzmode; rerender(); }, 30000);
      }));
      root.querySelectorAll("[data-fzmode]").forEach((b) => b.addEventListener("click", () => {
        const v = b.dataset.fzmode;
        if (v === "auto") choose("fzmode", v, [["turn_on", "auto"], on("freeze") && ["turn_off", "freeze"]]);
        if (v === "sf") choose("fzmode", v, [["turn_on", "freeze"]]);
        if (v === "man") choose("fzmode", v, [on("freeze") && ["turn_off", "freeze"], on("auto") && ["turn_off", "auto"]]);
        if (v === "auto" && f.mode === "man") this._pend.fmode = { v: "auto", mode: true };
        if (v === "man" && f.mode === "auto") this._pend.fmode = { v: "man", mode: true };
      }));
      root.querySelectorAll("[data-fzone]").forEach((b) => b.addEventListener("click", () => {
        const option = b.dataset.fzone;
        this._pend.fzone = { v: option, id: ids.myzone, t: null };
        setTimeout(() => { if (this._pend.fzone?.v === option) { delete this._pend.fzone; rerender(); } }, 20000);
        this._call("select", "select_option", { entity_id: ids.myzone, option });
        rerender();
      }));
      root.querySelectorAll("[data-fset]").forEach((b) => b.addEventListener("click", () => {
        const k = b.dataset.fset, st = h.states[ids[k]];
        this._bump(`f${k}`, ids[k], Number(b.dataset.d), Number(st?.attributes.min ?? (k === "set1" ? 1 : -24)), Number(st?.attributes.max ?? (k === "set1" ? 9 : -14)), k === "set1" ? 5 : -18);
      }));
      root.querySelectorAll("[data-fpreset]").forEach((b) => b.addEventListener("click", () => {
        const k = b.dataset.fpreset;
        this._call("button", "press", { entity_id: ids[k] });
        this._fmsg = T.applied(T.presetNames[k]);
        clearTimeout(this._fmsgT);
        this._fmsgT = setTimeout(() => { this._fmsg = ""; rerender(); }, 6000);
        this.dispatchEvent(new CustomEvent("haptic", { bubbles: true, composed: true, detail: "light" }));
        rerender();
      }));
    }

    _oven(m) {
      const h = this._hass, c = this._config, T = astr(h);
      const low = m.dual && m.lo && this._cav === "low";
      const v = low ? m.lo : m.up, id = low ? m.lids : m.ids, n = low ? 2 : 1;
      const sel = h.states[id.mode];
      const hidden = c.oven_hidden_modes || OVEN_HIDDEN;
      const order = OVEN_MODES.map((x) => x[0]);
      const opts = (sel?.attributes.options || []).filter((o) => !hidden.includes(o))
        .sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
      const curMode = this._pend[`mode${n}`]?.v ?? v.mode;
      const nst = h.states[id.setpoint];
      const pset = this._pend[`set${n}`], ptime = this._pend[`time${n}`];
      const setV = pset ? pset.v : v.set, timeV = ptime ? ptime.v : (num(h, id.cook_time) || 0);
      const unav = v.k === "unav" || !nst;
      const doorMin = Math.max(1, Math.round(m.doorAge / 60000));
      const hhmm = (d) => d.toLocaleTimeString(h.locale?.language || h.language || "it", { hour: "2-digit", minute: "2-digit" });
      const line = {
        off: T.lineOff, unav: T.lineUnav, pause: T.linePause, done: T.lineDone,
        pre: T.linePre(v.temp != null ? Math.round(v.temp) : "–", v.set ?? "–"),
        cook: v.left != null ? T.lineCook(T.min(v.left), v.end ? hhmm(v.end) : "–") : T.cook,
        free: T.lineFree(T.min(v.since ?? 0)),
      }[v.k];
      const bar = ["pre", "cook"].includes(v.k) && v.p > 0 ? `<div class="bar"><i style="width:${Math.round(v.p * 100)}%"></i></div>` : "";
      const sub = m.dual ? (m.up.on && m.lo?.on ? T.both2 : m.lo?.on ? T.onlyLow : T.onlyUp) : (v.mode && v.mode !== "no_operation" ? modeLabel(h, v.mode) : "");
      const where = m.dual ? ` ${low ? T.lower : T.upper}` : "";
      const tab = (k, name, x) => `<button data-cav="${k}" aria-pressed="${(low ? "low" : "up") === k}"><b>${esc(name)}</b><span>${!x || !x.on ? esc((x ? T[x.k] : T.off).toLowerCase()) : `${x.temp != null ? Math.round(x.temp) : "–"}° · ${esc(modeLabel(h, x.mode))}`}</span></button>`;
      const light = h.states[m.ids.light];
      const lightOn = light?.state === "on";
      const lock = h.states[m.ids.lock]?.state === "on";
      const remoteOff = this._scOff(m.ids.remote);
      /* con Smart Control spento LocalThings manda lo stesso modalità/temperatura/timer e il forno li ignora:
         meglio non lasciarli toccare. Luce e Ferma funzionano sempre */
      /* lucchetto: anche Ferma resta bloccato (un tocco per sbaglio spegnerebbe la cottura); la luce no */
      const olocked = this._isLocked("oven");
      const dis = unav || remoteOff || olocked ? " disabled" : "";
      const pl = this._pend.light;
      const lightTxt = pl ? (pl.v === "on" ? T.lightGoingOn : T.lightGoingOff) : lightOn ? T.lightOff : T.lightOn;
      /* chiuso: una riga come Clima (anello, nome, dettagli, stato); il tocco apre i comandi */
      const open = !!this._open;
      const name = esc(c.oven_name || T.oven);
      let detail;
      if (m.doorLate) detail = T.doorBrief(T.min(doorMin));
      else if (m.alarm) detail = `${T.alarm} ${m.codes.join(", ")}`;
      else if (m.dual && (m.up.on || m.lo?.on)) detail = m.short.replace(new RegExp(`^${(c.oven_name || T.oven).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*`), "");
      else if (v.on || v.k === "done") {
        /* i gradi di adesso vanno nell'etichetta a destra, qui modalità, obiettivo e tempo */
        const brief = { pre: `${T.pre} → ${v.set ?? "–"}°`, cook: v.left != null ? T.briefLeft(T.min(v.left)) : "", free: T.briefSince(T.min(v.since ?? 0)), pause: T.linePause, done: T.lineDone }[v.k];
        const md = v.mode && v.mode !== "no_operation" ? modeLabel(h, v.mode) : "";
        detail = v.k === "pre" ? [md, brief].filter(Boolean).join(" · ") : [md + (md && v.set != null && v.k !== "cook" ? ` ${v.set}°` : ""), brief].filter(Boolean).join(" · ");
      }
      else detail = unav ? T.lineUnav : T.tapToSet;
      detail = detail.charAt(0).toUpperCase() + detail.slice(1);
      /* forno acceso: nell'etichetta i gradi di adesso invece della parola (che dice già l'anello) */
      const both = m.dual && m.up.on && m.lo?.on;
      const chip = !open && v.on && v.temp != null && !m.alarm && !both ? `${Math.round(v.temp)}°` : m.st;
      const head = `<div class="bh tog" data-toggle role="button" tabindex="0" aria-expanded="${open}">${ringHtml(m.ring, open ? 44 : 38)}<div class="t"><div class="n">${name}</div><div class="v${m.alert && !open ? " alert" : ""}">${esc(open ? sub || detail : detail)}</div></div>${m.doorOpen && (open || !m.doorLate) ? `<span class="door${m.doorLate ? " late" : ""}" title="${esc(T.door)}" aria-label="${esc(T.door)}">${SVG_DOOR}</span>` : ""}<span class="st${m.alarm ? " alert" : ""}${chip !== m.st ? " deg" : ""}">${esc(chip)}</span><span class="chev" aria-hidden="true">${open ? "▴" : "▾"}</span></div>`;
      if (!open) return `<div class="ban mini${m.alert ? " alert" : ""}" style="--c:${v.color}">${head}</div>`;
      /* Smart Control sempre visibile nella riga del lucchetto; spento: comandi grigi (luce e Ferma restano attivi) */
      const hasRemote = !!h.states[m.ids.remote];
      const scIco = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 3C7.8 3 4 4.6 1.2 7.3L12 21 22.8 7.3C20 4.6 16.2 3 12 3m0 2c3 0 5.8 1 8 2.7l-8 10.1-8-10.1C6.2 6 9 5 12 5Z"/></svg>';
      const lockRow = this._lockRow("oven", unav || remoteOff);
      const top = !hasRemote || unav ? lockRow
        : lockRow ? lockRow.replace(/<span>[^<]*<\/span>/, `<span class="sc on">${scIco}${esc(T.smartOnS)}</span>`)
        : `<div class="lockrow"><span class="sc${remoteOff ? "" : " on"}">${scIco}${esc(remoteOff ? T.smartOffS : T.smartOnS)}</span></div>`;
      const hasMode = curMode && !BAD.includes(curMode) && curMode !== "no_operation";
      const heat = v.on ? `<div class="heat">${bar}<small><span>${esc(`${m.dual ? where.trim() : T.inside} ${v.temp != null ? Math.round(v.temp) : "–"}°`)}</span><span>${esc(line)}</span></small></div>` : "";
      const boxM = `<div class="bx" style="--c:var(--gh-heat)"><small>${esc(T.mode)}</small><b class="txt${this._pend[`mode${n}`] ? " pend" : ""}">${esc(hasMode ? modeLabel(h, curMode) : "–")}</b><button class="bpick" data-sopick aria-expanded="${!!this._sopick}"${dis}>${esc(hasMode ? T.change : T.pickS)} ▾</button></div>`;
      const boxT = `<div class="bx" style="--c:var(--gh-heat)"><small>${esc(T.temp)}</small><b class="${pset ? "pend" : ""}">${setV != null ? `${setV}°` : "—"}</b><div class="bstep"><button data-step="set" data-d="-5" aria-label="−5 °C"${dis}>−</button><button data-step="set" data-d="5" aria-label="+5 °C"${dis}>+</button></div></div>`;
      const tdis = dis || !v.on ? " disabled" : "";
      const boxTm = `<div class="bx" style="--c:var(--gh-heat)"><small><span>${esc(T.timer)}</span><i>${v.on ? "" : esc(T.timerAfterS)}</i></small><b class="txt${ptime ? " pend" : ""}">${esc(timeV ? T.min(timeV) : T.noTimer)}</b><div class="bstep"><button data-step="time" data-d="-5" aria-label="−5 min"${tdis}>−</button><button data-step="time" data-d="5" aria-label="+5 min"${tdis}>+</button></div></div>`;
      const boxL = light ? `<div class="bx" style="--c:var(--gh-heat)"><small>${esc(T.lightS || "Luce")}</small><b class="txt${pl ? " pend" : ""}">${esc((pl ? pl.v === "on" : lightOn) ? T.lightIsOn : T.lightIsOff)}</b><button class="bpick" data-act="light"${pl ? " disabled" : ""}>${esc(pl ? lightTxt : lightOn ? T.lightBtnOff : T.lightBtnOn)}</button></div>` : "";
      const picker = this._sopick && !dis ? `<div class="modes grid3" data-row="om${n}">${opts.map((o) => `<button data-mode="${esc(o)}" aria-pressed="${o === curMode}"${dis}>${esc(modeLabel(h, o))}</button>`).join("")}</div>` : "";
      const act = v.on ? `<button class="stop" data-act="stop"${olocked ? " disabled" : ""}>${esc(T.stop + where)}</button>` : `<button data-act="start"${dis || !hasMode ? " disabled" : ""}>${esc(T.start + where)}</button>`;
      return `<div class="ban${m.alert ? " alert" : ""}${remoteOff && !unav ? " noremote" : ""}" style="--c:${v.color}">
        ${head}
        ${top}
        ${m.dual ? `<div class="cavs">${tab("up", T.upperT, m.up)}${tab("low", T.lowerT, m.lo)}</div>` : ""}
        ${m.doorLate ? `<div class="v alert">${esc(T.doorLate(T.min(doorMin)))}</div>` : ""}
        ${m.alarm ? `<div class="v alert">${esc(T.alarmLine(m.codes.join(", ")))}</div>` : ""}
        ${heat}
        <div class="g2b">${boxM}${boxT}${boxTm}${boxL}</div>
        ${picker}
        ${this._err ? `<div class="v alert">${esc(this._err)}</div>` : ""}
        <div class="bigacts" style="--c:var(--gh-heat)">${act}</div>
      </div>`;
    }

    _wireOven(m) {
      if (!m) return;
      const root = this.shadowRoot, h = this._hass, c = this._config, T = astr(h);
      const low = () => m.dual && m.lo && this._cav === "low";
      const id = () => (low() ? m.lids : m.ids);
      root.querySelectorAll("[data-toggle]").forEach((el) => {
        const go = () => {
          this._open = !this._open;
          this._sig = ""; this._render();
        };
        el.addEventListener("click", go);
        el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      });
      root.querySelectorAll("[data-cav]").forEach((b) => b.addEventListener("click", () => { this._cav = b.dataset.cav; this._scroll = 0; this._sig = ""; this._render(); }));
      root.querySelectorAll("[data-sopick]").forEach((b) => b.addEventListener("click", () => { this._sopick = !this._sopick; this._touchUnlock(); this._sig = ""; this._render(); }));
      root.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
        const key = `mode${low() ? 2 : 1}`, option = b.dataset.mode;
        this._opick = false;
        this._sopick = false;
        this._pend[key] = { v: option, id: id().mode, t: null };
        setTimeout(() => { if (this._pend[key]?.v === option) { delete this._pend[key]; this._sig = ""; this._render(); } }, 6000);
        this._call("select", "select_option", { entity_id: id().mode, option });
        this._sig = ""; this._render();
      }));
      root.querySelectorAll("[data-step]").forEach((b) => b.addEventListener("click", () => {
        const d = Number(b.dataset.d), n = low() ? 2 : 1;
        if (b.dataset.step === "set") {
          const st = h.states[id().setpoint];
          this._bump(`set${n}`, id().setpoint, d, Number(st?.attributes.min ?? 30), Math.min(Number(st?.attributes.max ?? 270), Number(c.oven_max_temp) || 250), 180 - d);
        } else {
          const st = h.states[id().cook_time];
          this._bump(`time${n}`, id().cook_time, d, 0, Number(st?.attributes.max ?? 1439), 0);
        }
      }));
      root.querySelectorAll("[data-act]").forEach((b) => b.addEventListener("click", () => {
        const a = b.dataset.act;
        /* Avvia sempre senza timer: senza una durata scelta LocalThings userebbe quella predefinita della modalità
           (es. 30 min, che contano anche il preriscaldo). Prima si manda durata 0, poi Avvia; il timer si mette dopo, a forno acceso */
        if (a === "start") {
          const ids = id();
          this._touchUnlock();
          Promise.resolve(this._hass.callService("number", "set_value", { entity_id: ids.cook_time, value: 0 }))
            .then(() => this._call("button", "press", { entity_id: ids.start }))
            .catch((e) => {
              this._err = `${T.noTimerFail}: ${e?.message || e}`;
              clearTimeout(this._errT);
              this._errT = setTimeout(() => { this._err = ""; this._sig = ""; this._render(); }, 10000);
              this._sig = ""; this._render();
            });
        }
        if (a === "stop") this._call("button", "press", { entity_id: id().stop });
        if (a === "light") {
          /* il forno ci mette qualche secondo: il tasto dice «Accendo…» finché la luce non cambia davvero */
          const want = h.states[m.ids.light]?.state === "on" ? "off" : "on";
          this._pend.light = { v: want, id: m.ids.light, t: null };
          setTimeout(() => { if (this._pend.light?.v === want) { delete this._pend.light; this._sig = ""; this._render(); } }, 30000);
          this._call("switch", want === "on" ? "turn_on" : "turn_off", { entity_id: m.ids.light }, true);
          this._sig = ""; this._render();
        }
        this.dispatchEvent(new CustomEvent("haptic", { bubbles: true, composed: true, detail: "light" }));
      }));
    }

    static getConfigForm() {
      return {
        schema: [
          { name: "oven_prefix", selector: { text: {} } },
          { name: "oven_name", selector: { text: {} } },
          { name: "oven_divider_entity", selector: { entity: { domain: "binary_sensor" } } },
          { name: "fridge_prefix", selector: { text: {} } },
          { name: "fridge_name", selector: { text: {} } },
          { name: "fridge_door_names", selector: { text: {} } },
          { name: "fridge_door_alert_minutes", selector: { number: { min: 0, max: 30, step: 0.5, unit_of_measurement: "min", mode: "box" } } },
          { name: "robot_entity", selector: { entity: { domain: "vacuum" } } },
          { name: "robot_name", selector: { text: {} } },
          { name: "robot_room_names", selector: { text: {} } },
          { name: "robot_zones", selector: { text: {} } },
          { name: "washer_prefix", selector: { text: {} } },
          { name: "washer_name", selector: { text: {} } },
          { name: "door_alert_minutes", selector: { number: { min: 0, max: 30, step: 0.5, unit_of_measurement: "min", mode: "box" } } },
          { name: "oven_max_temp", selector: { number: { min: 100, max: 300, step: 5, unit_of_measurement: "°C", mode: "box" } } },
          { name: "min_height", selector: { text: {} } },
          { name: "card_css", selector: { text: { multiline: true } } },
        ],
        computeLabel: (s) => LABELS[s.name] || s.name,
      };
    }
    static getStubConfig(hass) {
      const s = Object.keys(hass.states).find((e) => e.startsWith("sensor.") && e.endsWith("_stato_macchina") && e.includes("oven") && !e.includes("subdevice"));
      return { oven_prefix: s ? s.slice(7, -"_stato_macchina".length) : "" };
    }
  }
  Object.assign(LABELS, { washer_prefix: "Lavatrice: prefisso delle entità hOn (es. hw80_b14979tu1it) / Washer entity prefix", washer_name: "Nome della lavatrice / Washer name", robot_entity: "Robot aspirapolvere (Dreame) / Robot vacuum", robot_name: "Nome del robot / Robot name", robot_room_names: "Nomi delle stanze: 1=Sala, 2=Cucina, … / Room names", robot_zones: "Zone: Zona giorno=1 2 9; Zona notte=6 8 / Zones", fridge_prefix: "Frigo: prefisso delle entità (es. frigo) / Fridge entity prefix", fridge_name: "Nome del frigo / Fridge name", fridge_door_names: "Nomi delle porte: porta zona 1, porta 2 zona 1, freezer (es. Sinistra, Destra, Freezer) / Door names", fridge_door_alert_minutes: "Porta del frigo aperta: avviso dopo / Fridge door alert after", oven_name: "Nome del forno / Oven name", oven_max_temp: "Temperatura massima / Max temperature", min_height: "Altezza minima (es. 50vh, per il pop-up) / Min height" });
  if (!customElements.get(ATAG)) customElements.define(ATAG, GlassAppliancesCard);
  window.customCards.push({ type: ATAG, name: "Glass Appliances Card", description: "One banner per appliance (fridge, washer, robot vacuum, oven), with real controls, in the same glass as the Home card.", preview: false });

  /* ================= vista Elettrodomestici: una card dettagliata per volta, nello stile della card del robot =================
     Pillole in alto per scegliere; ogni card: titolo al centro, sottotitolo, barra, valori con icona, pillola, rotella.
     I comandi sono gli stessi del pop-up (stessi data-*, stessi _wireX); il robot è la card Dreame in robot_card. */
  const DTAG = "glass-appliance-detail-card";
  const FRIDGE_EXTRA = { t1: "sensor:temperatura_zona_1", t2: "sensor:temperatura_zona_2" };
  const WASHER_EXTRA = {
    water: "sensor:consumo_acqua_attuale", wtot: "sensor:acqua_totale_consumata", etot: "sensor:energia_totale_consumata", cycles: "sensor:cicli_totali",
    wavg: "sensor:consumo_idrico_medio", det: "sensor:detersivo_erogato", soft: "sensor:ammorbidente_erogato",
    drum: "binary_sensor:pulizia_cestello", filter: "binary_sensor:pulizia_filtro",
    prewash: "switch:prelavaggio", fresh: "switch:mantieni_fresco", night: "switch:buonanotte", rinsesel: "select:numero_di_risciacqui",
  };
  const extraIds = (prefix, over, map) => {
    const p = String(prefix || "").trim(), out = {};
    Object.entries(map).forEach(([k, v]) => { const [d, s] = v.split(":"); out[k] = (over || {})[k] || (p ? `${d}.${p}_${s}` : ""); });
    return out;
  };
  const DSTR = {
    it: {
      fridgeT: "frigo", freezerT: "freezer", closedAll: "chiuse", openN: (n) => `${n} aperta`, allClosed: "tutto chiuso", openDoor: (n) => `${n.toLowerCase()} aperta`,
      setTo: (v) => `impostato ${v}`, modes: "Modalità", fridgeM: "Frigo", freezerM: "Freezer", autoOn: "Il frigo regola da solo temperature e modalità", autoOff: "Regola le temperature qui o scegli una modalità qui sotto", autoLock: "Spegni Auto-Set per scegliere", tempLock: "Con una modalità accesa la sua temperatura la regola il frigo", openHist: "Cronologia aperture", openNone: "Nessuna apertura nelle ultime 24 ore", openTot: (n) => `${n} ${n === 1 ? "apertura" : "aperture"} nelle ultime 24 ore`, secs: (n) => `${n} s`, modeOff: "Tocca di nuovo per spegnerla", presets: "Profili rapidi", today: "Oggi", status: "Stato",
      openings: "Aperture", lastOpen: (t) => `ultima ${t}`, longest: (t) => `la più lunga ${t}`, none: "nessuna", temp24: "Temperatura frigo, ultime 24 ore", minmax: (a, b) => `min ${a} · max ${b}`,
      link: "Collegamento", online: "in rete", offline: "non risponde", errors: "Errori", noErr: "nessuno",
      thisWash: "Questo lavaggio", soFar: "Finora", water: "Acqua", energy: "Energia", load: "Bucato", weighed: "pesato all'inizio", detSoft: "Detersivo · ammorbidente", autoDose: "dose automatica",
      options: "Opzioni", prewash: "Prelavaggio", fresh: "Mantieni fresco", freshSub: "gira il bucato ogni tanto dopo la fine", night: "Buonanotte", nightSub: "più silenziosa", rinses: "Risciacqui",
      set: "Imposta", total: "In totale", washes: "Lavaggi", avg: (l) => `media ${l} a lavaggio`, care: "Manutenzione", drum: "Pulizia cestello", filter: "Pulizia filtro", needed: "da fare", notNeeded: "non serve",
      lastWash: "Ultimo lavaggio", offLast: (t) => `Spenta · ultimo lavaggio ${t}`, offNoHist: "Spenta", from: (a, b) => `${a} → ${b}`, offWhy: "Da spenta la lavatrice non è in rete: qui sotto gli ultimi valori letti.",
      duration: "durata", minutes: "minuti", ends: (t) => `fine ${t}`, ready: "pronta a partire", toEmpty: "da svuotare", turnOn: "accendila per scegliere",
      oven: "Forno", whole: "Vano intero", light: "Luce", sounds: "Suoni", child: "Blocco bambini", childSub: "si cambia solo dal forno", on: "attivo", off: "spento", smart: "Smart Control", door: "Sportello", doorOpen: "aperto", doorClosed: "chiuso",
      lastUse: (t) => `Spento · ultimo uso ${t}`, pick: "Scegli", needMode: "Scegli una modalità per avviare", noTimerS: "senza timer", timerAfter: "si mette dopo l'avvio", lightDoor: "accesa dallo sportello", lastCook: "Ultima cottura", noCook: "Nessuna cottura negli ultimi 7 giorni", smartOn: "Smart Control acceso", smartOff: "Smart Control spento", alarmNone: "Nessun allarme", program: "Programma", endL: "Fine", remoteOn: "Remote acceso", remoteOff: "Remote spento", washesN: (n) => `${n} lavaggi`, at: (t) => `alle ${t}`, yesterday: (t) => `ieri alle ${t}`, more: "Altri…", details: "Dettagli",
      robotNote: "Per il robot metti la card Dreame in robot_card.",
    },
    en: {
      fridgeT: "fridge", freezerT: "freezer", closedAll: "closed", openN: (n) => `${n} open`, allClosed: "all closed", openDoor: (n) => `${n.toLowerCase()} open`,
      setTo: (v) => `set ${v}`, modes: "Modes", fridgeM: "Fridge", freezerM: "Freezer", autoOn: "The fridge sets temperatures and modes by itself", autoOff: "Set the temperatures here or pick a mode below", autoLock: "Turn Auto-Set off to choose", tempLock: "With a mode on, the fridge sets that temperature", openHist: "Door history", openNone: "No door opened in the last 24 hours", openTot: (n) => `${n} ${n === 1 ? "opening" : "openings"} in the last 24 hours`, secs: (n) => `${n} s`, modeOff: "Tap again to turn it off", presets: "Quick presets", today: "Today", status: "Status",
      openings: "Openings", lastOpen: (t) => `last ${t}`, longest: (t) => `longest ${t}`, none: "none", temp24: "Fridge temperature, last 24 hours", minmax: (a, b) => `min ${a} · max ${b}`,
      link: "Connection", online: "online", offline: "not answering", errors: "Errors", noErr: "none",
      thisWash: "This wash", soFar: "So far", water: "Water", energy: "Energy", load: "Load", weighed: "weighed at the start", detSoft: "Detergent · softener", autoDose: "auto dosing",
      options: "Options", prewash: "Prewash", fresh: "Keep fresh", freshSub: "tumbles the load now and then after the end", night: "Good night", nightSub: "quieter", rinses: "Rinses",
      set: "Set", total: "In total", washes: "Washes", avg: (l) => `${l} per wash on average`, care: "Care", drum: "Drum cleaning", filter: "Filter cleaning", needed: "due", notNeeded: "not needed",
      lastWash: "Last wash", offLast: (t) => `Off · last wash ${t}`, offNoHist: "Off", from: (a, b) => `${a} → ${b}`, offWhy: "When off the washer is not on the network: below are the last values read.",
      duration: "duration", minutes: "minutes", ends: (t) => `ends ${t}`, ready: "ready to start", toEmpty: "unload it", turnOn: "turn it on to choose",
      oven: "Oven", whole: "Single cavity", light: "Light", sounds: "Sounds", child: "Child lock", childSub: "changed only on the oven", on: "on", off: "off", smart: "Smart Control", door: "Door", doorOpen: "open", doorClosed: "closed",
      lastUse: (t) => `Off · last used ${t}`, pick: "Choose", needMode: "Choose a mode to start", noTimerS: "no timer", timerAfter: "set it after starting", lightDoor: "on because the door is open", lastCook: "Last cook", noCook: "No cooking in the last 7 days", smartOn: "Smart Control on", smartOff: "Smart Control off", alarmNone: "No alarm", program: "Program", endL: "Ends", remoteOn: "Remote on", remoteOff: "Remote off", washesN: (n) => `${n} washes`, at: (t) => `at ${t}`, yesterday: (t) => `yesterday at ${t}`, more: "More…", details: "Details",
      robotNote: "For the robot put the Dreame card in robot_card.",
    },
  };
  const dstr = (h) => DSTR[(h?.locale?.language || h?.language || "en").slice(0, 2)] || DSTR.en;
  const DI = {
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>',
    thermo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M14 14.8V4a2 2 0 0 0-4 0v10.8a4 4 0 1 0 4 0z"/></svg>',
    snow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2v20M4.9 6l14.2 12M4.9 18 19.1 6M9 3.5l3 2 3-2M9 20.5l3-2 3 2"/></svg>',
    door: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 10h14M8 5v2M8 13v4"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    spin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></svg>',
    kg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 8h11l2.5 13H4z"/><circle cx="12" cy="5" r="2.5"/></svg>',
    drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
    pct: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 9 9h-9z" fill="currentColor" stroke="none" opacity=".35"/></svg>',
    lamp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
    sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    wifi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 8.8a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1" fill="currentColor"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z"/><path d="M2 21c0-3 1.9-5.4 5-6"/></svg>',
    fan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="2"/><path d="M12 10c0-4 1-7 4-7 2 0 2 3 0 5M14 12c4 0 7 1 7 4 0 2-3 2-5 0M12 14c0 4-1 7-4 7-2 0-2-3 0-5M10 12c-4 0-7-1-7-4 0-2 3-2 5 0"/></svg>',
    grill: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 5h18M6 9c1 1.5-1 3 0 4.5M12 9c1 1.5-1 3 0 4.5M18 9c1 1.5-1 3 0 4.5M3 19h18"/></svg>',
    updown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 4h18M3 20h18"/><path d="M8 8v8M16 8v8" stroke-dasharray="2 2.2"/></svg>',
    bottom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M6 16h12"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>',
    shirt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M8 3 3 6l2 4 2-1v12h10V9l2 1 2-4-5-3a3 3 0 0 1-6 0z"/></svg>',
    hand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11V5a1.5 1.5 0 0 1 3 0v5M10 10V3.5a1.5 1.5 0 0 1 3 0V10M13 10V5a1.5 1.5 0 0 1 3 0v6M16 9a1.5 1.5 0 0 1 3 0v5a7 7 0 0 1-7 7h-1a7 7 0 0 1-5-2.5L3.5 15a1.6 1.6 0 0 1 2.4-2.1L7 14"/></svg>',
  };
  DI.remote = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M10 6h4M12 18h.01"/><circle cx="12" cy="12" r="2"/></svg>';
  DI.history = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/></svg>';
  const ovenIcon = (code) => {
    const s = String(code || "").toLowerCase();
    if (s.includes("grill")) return DI.grill;
    if (s.includes("defrost")) return DI.snow;
    if (s.includes("warm")) return DI.hand;
    if (s.includes("sousvide")) return DI.drop;
    if (s.includes("conventional")) return DI.updown;
    if (s.includes("bottom") && !s.includes("convection")) return DI.bottom;
    return DI.fan;
  };
  const DCSS = `
:host{--a-inv:#16181d}
.list[data-scheme="light"]{--a-inv:#fff}
.tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:2px}
.tabs::-webkit-scrollbar{display:none}
.tabs button{flex:none;display:flex;align-items:center;gap:6px;height:36px;padding:0 13px;border-radius:18px;border:1px solid var(--a-line);background:var(--a-panel);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);color:var(--gh-fg);font-size:13.5px;font-weight:600;font-family:inherit;cursor:pointer}
.tabs button[aria-selected="true"]{background:var(--gh-fg);color:var(--a-inv);border-color:var(--gh-fg)}
.tabs .dot{width:7px;height:7px;border-radius:50%;background:var(--c,var(--gh-mut))}
.tabs button[aria-selected="true"] .dot{box-shadow:0 0 0 2px var(--a-inv)}
.tabs .dot.alert{background:var(--a-red)}
.dc{position:relative;background:var(--a-panel);border:1px solid var(--a-line);backdrop-filter:blur(24px) saturate(180%);-webkit-backdrop-filter:blur(24px) saturate(180%);border-radius:28px;padding:20px 14px 16px;display:flex;flex-direction:column;gap:14px}
.dc.alert{border-color:var(--a-red);box-shadow:0 0 0 1px var(--a-red)}
.dh{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;padding:0 38px}
.dh h2{margin:0;font-size:21px;font-weight:700;letter-spacing:-.01em}
.dh p{margin:0;font-size:14.5px;color:var(--gh-mut);text-wrap:balance}
.dh p.alert{color:var(--a-red);font-weight:600}
.dh .pb{width:70%;height:5px;border-radius:3px;background:var(--a-track);overflow:hidden;margin-top:6px}
.dh .pb i{display:block;height:100%;border-radius:3px;background:var(--c);transition:width .6s ease}
.gear{position:absolute;top:16px;right:14px;width:38px;height:38px;border-radius:50%;border:0;background:none;color:var(--gh-mut);cursor:pointer;display:grid;place-items:center}
.gear svg{width:23px;height:23px}
.stats{display:flex;justify-content:center;gap:6px 14px;flex-wrap:wrap}
.stats div{display:flex;align-items:center;gap:6px;font-size:17px;font-variant-numeric:tabular-nums;white-space:nowrap}
.stats svg{width:21px;height:21px;color:var(--c);flex:none}
.stats small{font-size:12px;color:var(--gh-mut);margin-left:-2px}
.pill{align-self:center;display:flex;align-items:center;gap:8px;height:38px;padding:0 16px;border-radius:19px;border:1px solid var(--a-line);background:var(--a-panel);color:var(--gh-mut);font-size:15px;font-weight:500;font-family:inherit;cursor:pointer;max-width:100%}
.pill span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pill svg{width:18px;height:18px;flex:none}
.pill.static{cursor:default}
.pill[aria-expanded="true"] svg:last-child{transform:rotate(180deg)}
.pillseg{align-self:center;display:flex;gap:3px;padding:3px;border-radius:19px;background:var(--a-chip)}
.pillseg button{height:32px;padding:0 14px;border-radius:16px;border:0;background:none;color:var(--gh-mut);font-size:13.5px;font-weight:600;font-family:inherit;cursor:pointer}
.pillseg button[aria-pressed="true"]{background:var(--a-panel);color:var(--gh-fg);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.stage{background:color-mix(in srgb,var(--gh-fg) 4%,transparent);border:1px solid var(--a-line);border-radius:24px;padding:14px;display:flex;flex-direction:column;gap:12px}
.sec{display:flex;flex-direction:column;gap:8px}
.sec>h3{margin:0 2px;font-size:12px;text-transform:uppercase;letter-spacing:.07em;color:var(--gh-mut);font-weight:600}
.dl{background:color-mix(in srgb,var(--gh-fg) 4%,transparent);border:1px solid var(--a-line);border-radius:18px;display:flex;flex-direction:column}
.li{display:flex;align-items:center;gap:10px;padding:10px 12px;min-height:30px;font-size:14px}
.li+.li{border-top:1px solid var(--a-track)}
.li .k{flex:1;min-width:0}
.li .k small{display:block;font-size:12px;color:var(--gh-mut);margin-top:1px}
.li .val{color:var(--gh-mut);font-variant-numeric:tabular-nums;font-weight:600;white-space:nowrap}
.li .val.ok{color:var(--gh-ok)}
.li .val.bad{color:var(--a-red)}
.li .lico{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:color-mix(in srgb,var(--c,var(--gh-blue)) 15%,transparent);color:var(--c,var(--gh-blue));flex:none}
.li .lico svg{width:18px;height:18px}
.li .seg2{flex:0 0 132px}
.grid4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.grid4.g3{grid-template-columns:repeat(3,minmax(0,1fr))}
.grid4.g2{grid-template-columns:repeat(2,minmax(0,1fr))}
.zrow{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.zrow button{min-height:38px;padding:5px 6px;border-radius:14px;border:0;background:var(--a-chip);color:var(--gh-fg);font-size:12.5px;font-weight:600;line-height:1.2;font-family:inherit;cursor:pointer;text-align:center}
.zrow button[aria-pressed="true"]{background:color-mix(in srgb,var(--c) 22%,transparent);color:var(--c)}
.zrow button:disabled{opacity:.45;cursor:default}
.og{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 12px;--oven-w:min(160px,40vw)}
.og glass-appliance-art{grid-column:1;grid-row:1 / 3;align-self:start}
.og.wg{--washer-w:min(140px,36vw)}
.og .fbox.s{grid-column:1;grid-row:3}
.og .fbox.d{grid-column:2;grid-row:3}
.acts2{display:flex;gap:8px}
.acts2 .bigact{flex:1}
.bigact.soft{background:var(--a-chip);color:var(--gh-fg)}
.pgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.pgrid button{min-height:36px;padding:5px 6px;border-radius:12px;border:0;background:var(--a-chip);color:var(--gh-fg);font-size:12.5px;font-weight:600;line-height:1.2;font-family:inherit;cursor:pointer}
.pgrid button[aria-pressed="true"]{background:color-mix(in srgb,var(--gh-blue) 22%,transparent);color:var(--gh-blue)}
.pgrid button:disabled{opacity:.45;cursor:default}
.og .fbox{justify-content:center}
.og .fbox.m{grid-column:2;grid-row:1}
.og .fbox.t{grid-column:2;grid-row:2}
.og .fbox.l{grid-column:1;grid-row:3}
.og .fbox.tm{grid-column:2;grid-row:3}
.og .fbox b.sm{font-size:15px;font-weight:600;line-height:1.6}
.og .fbox .nt{font-size:11.5px;color:var(--gh-mut);text-align:center}
.msel{width:100%;display:flex;align-items:center;justify-content:center;gap:5px;min-height:38px;padding:4px 6px;border-radius:10px;border:0;background:color-mix(in srgb,var(--c) 16%,transparent);color:var(--c);font-size:13px;font-weight:600;line-height:1.15;font-family:inherit;cursor:pointer;text-align:center}
.msel svg{width:18px;height:18px;flex:none}
.msel svg:last-child{width:14px;height:14px;transition:transform .2s}
.msel[aria-expanded="true"] svg:last-child{transform:rotate(180deg)}
.msel:disabled{opacity:.4;cursor:default}
.bigact{height:44px;border-radius:14px;border:0;font-size:15px;font-weight:700;font-family:inherit;color:#fff;cursor:pointer}
.bigact.go{background:var(--gh-ok)}
.bigact.stop{background:var(--a-red)}
.bigact:disabled{opacity:.4;cursor:default}
.hicons{position:absolute;top:18px;left:18px;display:flex;gap:8px}
.hicons span{display:flex;color:var(--c)}
.hicons svg{width:22px;height:22px}
.fx{display:flex;gap:12px;justify-content:center;align-items:stretch}
.fx glass-appliance-art{flex:none;align-self:flex-start}
.fside{flex:1;min-width:0;max-width:150px;display:flex;flex-direction:column;justify-content:space-between;gap:8px}
.fbox{background:var(--a-chip);border-radius:14px;padding:8px 10px;display:flex;flex-direction:column;align-items:center;gap:3px}
.fbox small{font-size:12px;color:var(--gh-mut);font-weight:600}
.fbox b{font-size:24px;font-weight:300;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1.1}
.fbox b.pend{color:var(--c)}
.fbox .pm{display:flex;gap:6px;width:100%;margin-top:2px}
.fbox .pm button{flex:1;height:30px;border-radius:10px;border:0;background:color-mix(in srgb,var(--c) 14%,transparent);color:var(--c);font-size:17px;font-weight:600;font-family:inherit;cursor:pointer}
.fbox button:disabled{opacity:.35;cursor:default}
/* tante modalità: due righe che scorrono insieme, la quarta colonna a metà fa capire che si scorre */
.grid4.hs{grid-template-columns:none;grid-template-rows:repeat(2,auto);grid-auto-flow:column;grid-auto-columns:calc((100% - 18px) / 3.5);overflow-x:auto;scrollbar-width:none;scroll-snap-type:x proximity}
.grid4.hs::-webkit-scrollbar{display:none}
.grid4.hs button{scroll-snap-align:start}
.grid4 button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:9px 2px 8px;border-radius:14px;border:0;background:var(--a-chip);color:var(--gh-fg);font-size:11px;font-weight:600;font-family:inherit;cursor:pointer;min-width:0}
.grid4 button svg{width:22px;height:22px}
.grid4 button span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;padding:0 3px}
.grid4 button[aria-pressed="true"]{background:color-mix(in srgb,var(--c) 20%,transparent);color:var(--c)}
.grid4 button.ice[aria-pressed="true"]{--c:var(--gh-ice)}
.grid4 button.hol[aria-pressed="true"]{--c:var(--gh-ok)}
.sub{font-size:12px;color:var(--gh-mut);font-weight:600;margin:2px 2px -2px}
.wrapchips{display:flex;flex-wrap:wrap;gap:6px}
.wrapchips button{height:32px;padding:0 11px;border-radius:16px;border:0;background:var(--a-chip);color:var(--gh-fg);font-size:12.5px;font-weight:600;font-family:inherit;cursor:pointer;white-space:nowrap}
.wrapchips button[aria-pressed="true"]{background:color-mix(in srgb,var(--c) 22%,transparent);color:var(--c)}
.warnrow{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--gh-heat);font-weight:600;padding:0 4px;line-height:1.3}
.warnrow.red{color:var(--a-red)}
.warnrow svg{width:18px;height:18px;flex:none}
.note{font-size:12px;color:var(--gh-mut);line-height:1.35;text-align:center}
.spark{display:flex;align-items:flex-end;gap:3px;height:44px;padding:0 2px}
.spark i{flex:1;background:color-mix(in srgb,var(--c) 55%,transparent);border-radius:3px 3px 0 0;min-height:2px}
.spark i.now{background:var(--c)}
.axis{display:flex;justify-content:space-between;font-size:11px;color:var(--gh-mut);padding:0 2px}
.dc.noremote button:disabled{opacity:.38;filter:grayscale(1);pointer-events:none}
.dc.noremote button:disabled[aria-pressed="true"]{opacity:.75;filter:none;background:none!important;box-shadow:inset 0 0 0 1.5px var(--gh-mut);color:var(--gh-fg)!important}
.dc.noremote .step output{opacity:.45}
/* frigo */
.fr{display:grid;gap:6px;width:min(100%,250px);align-self:center}
.fr .cmp{position:relative;border-radius:16px;border:2px solid color-mix(in srgb,var(--c) 45%,transparent);background:color-mix(in srgb,var(--c) 8%,transparent);display:grid;grid-template-columns:1fr 1fr;min-height:120px;overflow:hidden}
.fr .cmp.fz{grid-template-columns:1fr;min-height:92px}
.fr .dr{display:flex;flex-direction:column;justify-content:space-between;padding:9px 10px}
.fr .dr+.dr{border-left:2px solid color-mix(in srgb,var(--c) 35%,transparent)}
.fr .dr+.dr small{text-align:right}
.fr .dr.open{background:color-mix(in srgb,var(--a-red) 12%,transparent)}
.fr .dr small{font-size:11px;font-weight:600;color:var(--gh-mut)}
.fr .dr.open small{color:var(--a-red)}
.fr .big2{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none}
.fr .big2 b{font-size:40px;font-weight:300;letter-spacing:-.03em;font-variant-numeric:tabular-nums;line-height:1}
.fr .big2 span{font-size:12px;color:var(--gh-mut);margin-top:3px}
.steps2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.st2{background:var(--a-chip);border-radius:14px;padding:8px 10px;display:flex;align-items:center;justify-content:space-between;gap:6px}
.st2 div{text-align:center;min-width:0}
.st2 small{font-size:12px;color:var(--gh-mut);font-weight:600;display:block}
.st2 b{font-size:16px;font-variant-numeric:tabular-nums}
.st2 b.pend{color:var(--c)}
.st2 button{width:34px;height:32px;border-radius:10px;border:0;background:color-mix(in srgb,var(--c) 14%,transparent);color:var(--c);font-size:17px;font-weight:600;font-family:inherit;cursor:pointer;flex:none}
/* lavatrice */
.drum{position:relative;width:200px;height:200px;align-self:center}
.drum svg.r{position:absolute;inset:0;transform:rotate(-90deg)}
.drum .in{position:absolute;inset:22px;border-radius:50%;background:color-mix(in srgb,var(--c) 10%,transparent);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:2px;padding:0 10px}
.drum .in b{font-size:44px;font-weight:300;letter-spacing:-.03em;line-height:1;font-variant-numeric:tabular-nums}
.drum .in b.w{font-size:28px;font-weight:500}
.drum .in span{font-size:13px;color:var(--gh-mut)}
.drum .in em{font-style:normal;font-size:13px;font-weight:600;color:var(--c)}
/* forno */
.ov{align-self:center;width:min(100%,280px);border-radius:20px;border:2px solid var(--a-track);padding:10px;display:flex;flex-direction:column;gap:6px;background:color-mix(in srgb,var(--gh-fg) 4%,transparent)}
.ov .ctrl{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--gh-mut);font-weight:600;padding:0 4px}
.ov .win{border-radius:14px;min-height:74px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;background:color-mix(in srgb,var(--gh-fg) 10%,transparent);position:relative;overflow:hidden;text-align:center;padding:4px 8px}
.ov .win.on{background:radial-gradient(80% 90% at 50% 100%,color-mix(in srgb,var(--gh-heat) 55%,transparent),color-mix(in srgb,var(--gh-heat) 14%,transparent))}
.ov .win.tall{min-height:150px}
.ov .win b{font-size:34px;font-weight:300;letter-spacing:-.02em;font-variant-numeric:tabular-nums;line-height:1}
.ov .win span{font-size:12.5px;color:var(--gh-mut);font-weight:600}
.ov .win.on span{color:var(--gh-fg)}
.ov .win small{position:absolute;top:6px;left:9px;font-size:10.5px;color:var(--gh-mut);font-weight:600}
.robotwrap[hidden]{display:none}
`;

  /* ---------- disegni di forno e frigo (vista dettaglio) ----------
     Acciaio spazzolato e vetro nero, angoli quasi vivi. Il disegno vive in un elemento a parte con il CSS isolato:
     la card lo ricrea a ogni aggiornamento, quindi l'elemento parte dallo stato precedente e al fotogramma dopo passa
     al nuovo, così sportello, porte e cassetto si aprono e si chiudono con l'animazione.
     Stati sul contenitore: forno on/done/lit/open/alarm/dual + ht/hb (resistenze sopra/sotto), fan (ventola), zu/zl (calore nei vani);
     frigo lit/awake/sc/sf/hol + oL/oR/oZ (porte e cassetto aperti), lL/lR/lZ (aperti da troppo). */
  const ART_CSS = `
:host{display:block;align-self:center;--s1:#e4e6e9;--s2:#b4b8be;--s3:#8d9198;--red:var(--a-red,#e53935);filter:drop-shadow(0 14px 18px rgba(0,0,0,.22))}
:host([dark]){--s1:#c3c6cb;--s2:#8f939a;--s3:#6c7077}
*{box-sizing:border-box}
.steel{background:repeating-linear-gradient(90deg,rgba(255,255,255,.07) 0 1px,transparent 1px 3px),linear-gradient(100deg,var(--s2) 0%,var(--s1) 38%,var(--s2) 62%,var(--s3) 100%);
  box-shadow:inset 0 1.5px 0 rgba(255,255,255,.55),inset 1px 0 0 rgba(255,255,255,.25),inset -1px 0 0 rgba(0,0,0,.25),inset 0 -1.5px 0 rgba(0,0,0,.3)}
/* forno */
.oa{--w:var(--oven-w,min(190px,52vw));width:var(--w);perspective:900px;font-family:inherit}
.band{height:calc(var(--w)*.22);border-radius:4px 4px 2px 2px;padding:calc(var(--w)*.035) calc(var(--w)*.04);background:repeating-linear-gradient(90deg,rgba(255,255,255,.10) 0 1px,transparent 1px 3px),linear-gradient(180deg,#f1f2f4,var(--s1) 40%,var(--s2));box-shadow:inset 0 1px 0 rgba(255,255,255,.9),inset 0 -1px 0 rgba(0,0,0,.15)}
.panel{height:100%;border-radius:2px;background:linear-gradient(180deg,#1a1c20,#08090b);position:relative;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:4px;padding:0 8px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.05)}
.panel::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.10) 0 30%,transparent 30.5%);pointer-events:none}
.keys{display:grid;grid-template-columns:repeat(6,4px);gap:4px;opacity:.28;transition:opacity .4s;flex:none}
.keys.r{grid-template-columns:repeat(4,4px)}
.keys i{width:4px;height:4px;border-radius:1px;border:1px solid #cfd3da}
.on .keys{opacity:.55}
.disp{font-weight:600;font-size:12px;line-height:1;font-variant-numeric:tabular-nums;color:#5b5f66;text-align:center;transition:color .4s;white-space:nowrap;overflow:hidden;min-width:0}
.disp small{display:block;font-size:6.5px;font-weight:600;letter-spacing:.06em;margin-top:3px;opacity:.85;overflow:hidden;text-overflow:ellipsis}
.on .disp{color:#ffb070;text-shadow:0 0 8px rgba(255,140,60,.55)}
.done .disp{color:#7fd27a;text-shadow:0 0 8px rgba(90,200,90,.45)}
.disp .two{display:flex;gap:8px}
.disp .two .off{opacity:.4}
.body{position:relative;height:calc(var(--w)*.86);margin-top:3px;transform-style:preserve-3d}
.cav{position:absolute;inset:calc(var(--w)*.05) calc(var(--w)*.05) calc(var(--w)*.04);border-radius:2px;overflow:hidden;background:radial-gradient(ellipse at 50% 45%,#3a3631,#1c1a18 70%);box-shadow:inset 0 0 0 1px rgba(0,0,0,.6),inset 0 10px 24px rgba(0,0,0,.6)}
.back{position:absolute;inset:16% 18%;border-radius:2px;background:rgba(0,0,0,.25);box-shadow:inset 0 0 0 1px rgba(255,255,255,.05)}
.rack{position:absolute;left:6%;right:6%;height:2px;border-radius:1px;background:linear-gradient(90deg,#55524d,#8a857e,#55524d);opacity:.7}
.fanw{position:absolute;left:50%;top:44%;width:24%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.18) 0 14deg,transparent 14deg 60deg);box-shadow:inset 0 0 0 2px rgba(255,255,255,.08);opacity:.6}
.fan .fanw{animation:spin 1.1s linear infinite}
@keyframes spin{to{transform:translate(-50%,-50%) rotate(360deg)}}
.dual .fanw{display:none}
.el{position:absolute;left:8%;right:8%;height:3px;border-radius:2px;background:#4a4440;transition:background .6s,box-shadow .6s}
.el.t{top:5%}.el.b{bottom:4%}
.ht .el.t,.hb .el.b{background:#ff7a2e;box-shadow:0 0 10px 2px rgba(255,110,40,.75)}
.zone{position:absolute;left:0;right:0;opacity:0;transition:opacity .8s}
.zone.u{top:0;height:100%;background:radial-gradient(ellipse at 50% 0%,rgba(255,120,40,.4),transparent 70%),radial-gradient(ellipse at 50% 100%,rgba(255,120,40,.3),transparent 60%)}
.zone.l{bottom:0;height:50%;background:radial-gradient(ellipse at 50% 100%,rgba(255,120,40,.45),transparent 70%)}
.dual .zone.u{height:50%;background:radial-gradient(ellipse at 50% 0%,rgba(255,120,40,.45),transparent 70%)}
.zu .zone.u,.zl .zone.l{opacity:1}
.lamp{position:absolute;inset:0;opacity:0;transition:opacity .5s;background:radial-gradient(ellipse at 85% 8%,rgba(255,236,190,.95),rgba(255,214,150,.55) 30%,rgba(255,200,130,.25) 60%,rgba(255,200,130,.12))}
.lit .lamp{opacity:1}
.lit .cav{background:radial-gradient(ellipse at 50% 45%,#6b5f50,#3a332b 75%)}
.divider{position:absolute;left:0;right:0;top:50%;height:5px;transform:translateY(-50%);background:linear-gradient(180deg,#9aa0a7,#5d6268);box-shadow:0 2px 4px rgba(0,0,0,.5);display:none}
.dual .divider{display:block}
.odoor{position:absolute;inset:0;border-radius:2px 2px 3px 3px;box-shadow:0 6px 10px -4px rgba(0,0,0,.55),0 1px 0 rgba(0,0,0,.4);transform-origin:50% 100%;transition:transform .9s cubic-bezier(.3,.9,.3,1);transform-style:preserve-3d}
.glass{position:absolute;inset:0;border-radius:inherit;background:rgba(8,9,11,.86);transition:background .5s;overflow:hidden;box-shadow:inset 0 1.5px 0 rgba(255,255,255,.28),inset 1px 0 0 rgba(255,255,255,.10),inset -1px 0 0 rgba(0,0,0,.6),inset 0 -2px 0 rgba(0,0,0,.7),inset 0 0 0 3px rgba(0,0,0,.35)}
.on .glass{background:rgba(8,9,11,.62)}
.lit .glass{background:rgba(8,9,11,.48)}
.lit.on .glass{background:rgba(8,9,11,.42)}
.glass::before{content:"";position:absolute;inset:0;background:linear-gradient(118deg,rgba(255,255,255,.16) 0 22%,rgba(255,255,255,.03) 22.5% 48%,transparent 48.5%)}
.glass::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.07),transparent 35%,rgba(0,0,0,.25))}
.win{position:absolute;inset:calc(var(--w)*.05) calc(var(--w)*.05) calc(var(--w)*.04);border-radius:2px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.07)}
/* scritta fuori dal vetro e appena davanti (come la maniglia): dentro il vetro Safari la perdeva */
.ologo{position:absolute;transform:translateZ(1px);bottom:7%;left:0;right:0;text-align:center;font-size:7px;font-weight:700;line-height:1;letter-spacing:.22em;color:rgba(255,255,255,.42)}
.handle{position:absolute;left:5%;right:5%;top:calc(var(--w)*.03);height:calc(var(--w)*.036);border-radius:1.5px;transform:translateZ(6px);background:linear-gradient(180deg,#fafbfc,var(--s1) 50%,var(--s2));box-shadow:0 4px 5px rgba(0,0,0,.55),0 1px 1px rgba(0,0,0,.6),inset 0 1px 0 #fff,inset 0 -1px 0 rgba(0,0,0,.25)}
.oedge{position:absolute;left:0;right:0;top:0;height:9px;transform-origin:50% 0;transform:rotateX(90deg);background:linear-gradient(180deg,#8e9298,#45484d);border-radius:1px}
.open .odoor{transform:rotateX(-72deg)}
.open .glass{background:rgba(20,22,26,.95)}
.alarm .glass{box-shadow:inset 0 0 0 2px var(--red),0 0 18px rgba(229,57,53,.45)}
.kick{height:calc(var(--w)*.07);margin-top:3px;border-radius:1px 1px 3px 3px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.08) 0 1px,transparent 1px 3px),linear-gradient(180deg,var(--s1),var(--s2))}
/* frigo */
.fa{--w:min(150px,42vw);width:var(--w);perspective:700px}
.top{position:relative;height:calc(var(--w)*1.26);transform-style:preserve-3d}
.cab{position:absolute;inset:0;border-radius:2px;overflow:hidden;padding:4px;background:linear-gradient(100deg,var(--s3),var(--s2) 50%,var(--s3))}
.box{position:relative;width:100%;height:100%;border-radius:2px;overflow:hidden;background:#2a2d31;box-shadow:inset 0 0 0 2px #55595f,inset 0 0 0 3px #2b2e32}
.w{position:absolute;inset:0}
.wl{clip-path:polygon(0 0,16% 10%,16% 90%,0 100%);background:linear-gradient(90deg,#1f2226,#2e3237)}
.wr{clip-path:polygon(100% 0,84% 10%,84% 90%,100% 100%);background:linear-gradient(270deg,#1f2226,#2e3237)}
.wt{clip-path:polygon(0 0,100% 0,84% 10%,16% 10%);background:#24272b}
.wb{clip-path:polygon(16% 90%,84% 90%,100% 100%,0 100%);background:#1b1d20}
.bk{position:absolute;left:16%;right:16%;top:10%;bottom:10%;background:#33373c}
.sh{background:rgba(255,255,255,.14)}
.sh.a{clip-path:polygon(16% 34%,84% 34%,100% 38%,0 38%)}
.sh.b{clip-path:polygon(16% 60%,84% 60%,100% 65%,0 65%)}
.item{position:absolute;border-radius:1.5px}
.light{position:absolute;inset:0;opacity:0;transition:opacity .4s}
.light .wl{background:linear-gradient(90deg,#c9d6e3,#eef4fa)}
.light .wr{background:linear-gradient(270deg,#c9d6e3,#eef4fa)}
.light .wt{background:linear-gradient(180deg,#ffffff,#f4f8fc)}
.light .wb{background:linear-gradient(180deg,#d6e1ec,#b9c8d7)}
.light .bk{background:radial-gradient(ellipse at 50% 0%,#ffffff,#e4eef8 70%)}
.light .sh{background:linear-gradient(180deg,rgba(150,185,215,.75),rgba(205,225,240,.9))}
.lit .light{opacity:1}
.fdoor{position:absolute;top:0;bottom:0;width:calc(50% - .5px);border-radius:2px;transition:transform .8s cubic-bezier(.3,.9,.3,1);transform-style:preserve-3d;box-shadow:0 4px 8px -4px rgba(0,0,0,.45)}
.fdoor.l{left:0;transform-origin:0 50%}
.fdoor.r{right:0;transform-origin:100% 50%}
.oL .fdoor.l{transform:rotateY(-68deg)}
.oR .fdoor.r{transform:rotateY(68deg)}
/* niente backface-visibility sul davanti: Safari (iPhone) in 3D lo nascondeva anche a porta chiusa */
.face{position:absolute;inset:0;border-radius:inherit;transform:translateZ(.5px)}
.lL .fdoor.l .face,.lR .fdoor.r .face{box-shadow:inset 0 0 0 2px var(--red)}
.fdoor.l .face::after,.fdoor.r .face::after{content:"";position:absolute;top:22%;height:30%;width:2px;background:linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,.15));border-radius:1px}
.fdoor.l .face::after{right:3px}.fdoor.r .face::after{left:3px}
.liner{position:absolute;inset:0;border-radius:2px;transform:translateZ(-7px) rotateY(180deg);backface-visibility:hidden;background:linear-gradient(180deg,#eef2f6,#d7dee6);box-shadow:inset 0 0 0 3px #9aa1a9}
.liner i{position:absolute;left:12%;right:12%;height:7%;border-radius:1px;background:linear-gradient(180deg,rgba(160,190,215,.35),rgba(160,190,215,.7));box-shadow:inset 0 -1.5px 0 rgba(90,120,150,.5)}
.liner i:nth-child(1){top:14%}.liner i:nth-child(2){top:40%}.liner i:nth-child(3){top:66%}
.ed{position:absolute;top:0;bottom:0;width:7px;background:linear-gradient(90deg,#6d7177,#3c3f44)}
.fdoor.l .ed{right:0;transform-origin:100% 50%;transform:rotateY(-90deg)}
.fdoor.r .ed{left:0;transform-origin:0 50%;transform:rotateY(90deg)}
.fdisp{position:absolute;left:12%;top:13%;width:13%;height:17%;border-radius:1.5px;background:linear-gradient(180deg,#d7dade,#b7bbc1);box-shadow:inset 0 0 0 .5px rgba(0,0,0,.25);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;overflow:hidden;transition:background .4s}
.fdisp b{font-size:7px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums;color:rgba(40,44,50,.35);transition:color .4s,text-shadow .4s;white-space:nowrap}
.awake .fdisp{background:linear-gradient(180deg,#1b1e22,#0e1013)}
.awake .fdisp b{color:#9fd3ff;text-shadow:0 0 5px rgba(120,190,255,.8)}
.awake .fdisp b.ice{color:#b9c4ff;text-shadow:0 0 5px rgba(140,150,255,.85)}
.fdisp i{width:4px;height:4px;border-radius:50%;background:transparent;transition:background .3s}
.awake.sc .fdisp i.sc{background:#9fd3ff;box-shadow:0 0 4px #9fd3ff}
.awake.sf .fdisp i.sf{background:#b9c4ff;box-shadow:0 0 4px #b9c4ff}
.awake.hol .fdisp i.hol{background:#7fd27a;box-shadow:0 0 4px #7fd27a}
.dsp{position:absolute;left:38%;top:47%;width:36%;height:20%;border-radius:1.5px;background:linear-gradient(180deg,#1d1f23,#0b0c0e);box-shadow:inset 0 1px 2px rgba(0,0,0,.8),0 0 0 .5px rgba(255,255,255,.15)}
.dsp::after{content:"";position:absolute;left:38%;width:24%;top:30%;height:30%;border-radius:1px;background:#2a2d31}
.flogo{position:absolute;right:9%;top:6%;font-size:6px;font-weight:700;line-height:1;color:rgba(30,34,40,.55);letter-spacing:.02em}
.gap{height:calc(var(--w)*.05);background:linear-gradient(180deg,#2a2c30,#46494e)}
.drw{position:relative;height:calc(var(--w)*.27);transform-style:preserve-3d}
.drw + .gap{height:calc(var(--w)*.035)}
.inner{position:absolute;inset:0;background:linear-gradient(180deg,#2c3035,#1a1c1f);overflow:hidden}
.inner::after{content:"";position:absolute;inset:0;opacity:0;transition:opacity .4s;background:linear-gradient(180deg,#f3f8ff,#cfdff0)}
.oZ .drw.a .inner::after{opacity:1}
.front{position:absolute;inset:0;border-radius:1.5px;transform-origin:50% 100%;transition:transform .7s cubic-bezier(.3,.9,.3,1);box-shadow:0 4px 6px -3px rgba(0,0,0,.5)}
.front::before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(180deg,#f7f8f9,#c9ccd1);border-radius:1.5px 1.5px 0 0}
.oZ .drw.a .front{transform:rotateX(-32deg)}
.sf .front{box-shadow:inset 0 0 12px rgba(150,170,255,.55),0 4px 6px -3px rgba(0,0,0,.5)}
.lZ .drw.a .front{box-shadow:inset 0 0 0 2px var(--red),0 4px 6px -3px rgba(0,0,0,.5)}
.sc .fdoor .face{box-shadow:inset 0 -14px 18px -10px rgba(120,190,255,.45)}
.feet{height:4px;margin:0 8%;display:flex;justify-content:space-between}
.feet i{width:6px;height:4px;background:#55585d;border-radius:0 0 1px 1px}
/* lavatrice */
.wa{--w:var(--washer-w,140px);width:var(--w);perspective:700px}
.w-cab{position:relative;height:calc(var(--w)*1.32);border-radius:4px 4px 3px 3px;background:linear-gradient(100deg,#e9ebee,#fbfbfc 35%,#f1f2f4 70%,#dfe1e4);box-shadow:inset 0 1px 0 #fff,inset 0 -2px 0 rgba(0,0,0,.08)}
:host([dark]) .w-cab{background:linear-gradient(100deg,#d5d8dc,#eceef0 35%,#e2e4e7 70%,#c9ccd0)}
.w-top{position:absolute;left:0;right:0;top:0;height:calc(var(--w)*.17);border-radius:4px 4px 0 0;background:linear-gradient(180deg,#24262b,#0b0c0e);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 1px 0 #c8cbd0;overflow:hidden}
.w-top::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,rgba(255,255,255,.12) 0 26%,transparent 26.5%);pointer-events:none}
.w-logo{position:absolute;left:5%;top:16%;font-size:7px;font-weight:700;color:rgba(255,255,255,.85)}
.w-drawer{position:absolute;left:5%;top:52%;width:22%;height:24%;border-radius:1.5px;background:#050607;box-shadow:inset 0 0 0 .5px rgba(255,255,255,.12)}
.w-split{position:absolute;left:33%;top:0;bottom:0;width:1px;background:rgba(255,255,255,.08)}
.w-lbl{position:absolute;left:38%;right:28%;top:52%;height:26%;background:repeating-linear-gradient(90deg,rgba(255,255,255,.22) 0 5px,transparent 5px 9px);opacity:.35;-webkit-mask:linear-gradient(180deg,#000 0 30%,transparent 30% 60%,#000 60%);mask:linear-gradient(180deg,#000 0 30%,transparent 30% 60%,#000 60%)}
.w-disp{position:absolute;left:46%;top:14%;font-size:8px;font-weight:600;font-variant-numeric:tabular-nums;color:rgba(255,255,255,.18);transition:color .4s;white-space:nowrap}
.on .w-disp{color:#d9ecff;text-shadow:0 0 5px rgba(120,180,255,.8)}
.done .w-disp{color:#9fe39a;text-shadow:0 0 5px rgba(100,220,100,.7)}
.w-knob{position:absolute;right:15%;top:50%;width:calc(var(--w)*.1);aspect-ratio:1;transform:translateY(-50%);border-radius:50%;background:radial-gradient(circle,#1b1d21 55%,#0a0b0c 56%);box-shadow:0 0 0 1.5px #a9adb3;transition:box-shadow .4s}
.on .w-knob{box-shadow:0 0 0 1.5px #a9adb3,0 0 6px 2px rgba(80,150,255,.85)}
.w-pwr{position:absolute;right:4%;top:44%;width:7%;height:16%;border-radius:2px;box-shadow:inset 0 0 0 .5px rgba(255,255,255,.35)}
.on .w-pwr{box-shadow:inset 0 0 0 .5px rgba(150,200,255,.9)}
.w-filter{position:absolute;right:9%;bottom:5%;width:calc(var(--w)*.12);aspect-ratio:1;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.1),inset 0 1px 1px rgba(0,0,0,.06)}
.w-door{position:absolute;left:50%;top:calc(var(--w)*.31);width:calc(var(--w)*.74);aspect-ratio:1;margin-left:calc(var(--w)*-.37);transform-style:preserve-3d}
.w-bowl{position:absolute;inset:6%;border-radius:50%;background:radial-gradient(circle,#2b2e33 0 55%,#17191c 56% 100%);box-shadow:inset 0 3px 8px rgba(0,0,0,.6);overflow:hidden}
.lit .w-bowl{background:radial-gradient(circle,#3d4148 0 55%,#202226 56% 100%)}
.w-drum{position:absolute;inset:8%;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.05) 0 1.2px,transparent 1.4px) 0 0/7px 7px,radial-gradient(circle,#4a4e55,#2a2d32 70%);box-shadow:inset 0 0 10px rgba(0,0,0,.7)}
.turn .w-drum{animation:wrot 4s linear infinite}
.fast .w-drum{animation:wrot .45s linear infinite}
@keyframes wrot{to{transform:rotate(360deg)}}
.w-drum i{position:absolute;width:16%;height:7%;left:42%;top:4%;background:#6b7078;border-radius:3px}
.w-drum i + i{transform:rotate(120deg);transform-origin:50% 650%}
.w-water{position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(180deg,rgba(120,180,235,.55),rgba(60,120,200,.65));transition:height .8s}
.wet .w-water{height:34%}
.rinse .w-water{height:26%;background:linear-gradient(180deg,rgba(170,215,250,.5),rgba(100,160,220,.6))}
.w-ring{position:absolute;inset:0;border-radius:50%;transform-origin:4% 50%;transition:transform .8s cubic-bezier(.3,.9,.3,1);transform-style:preserve-3d}
.w-ring::before{content:"";position:absolute;inset:0;border-radius:50%;background:linear-gradient(135deg,#ffffff,#c9cdd2 40%,#f4f5f6 60%,#a9aeb5);-webkit-mask:radial-gradient(closest-side,transparent 88%,#000 89%);mask:radial-gradient(closest-side,transparent 88%,#000 89%)}
.w-ring::after{content:"";position:absolute;inset:0;border-radius:50%;box-shadow:0 2px 4px rgba(0,0,0,.25);pointer-events:none}
.w-glass{position:absolute;inset:5%;border-radius:50%;background:radial-gradient(circle at 38% 32%,rgba(30,34,40,.35),rgba(8,9,11,.78) 70%);box-shadow:inset 0 0 0 2px rgba(0,0,0,.6),inset 0 4px 10px rgba(0,0,0,.5)}
.w-glass::after{content:"";position:absolute;inset:0;border-radius:50%;background:linear-gradient(125deg,rgba(255,255,255,.22) 0 18%,transparent 18.5% 60%,rgba(255,255,255,.06) 60.5%)}
.on .w-glass{background:radial-gradient(circle at 38% 32%,rgba(30,34,40,.15),rgba(8,9,11,.5) 70%)}
.w-handle{position:absolute;right:13%;top:22%;width:10%;height:56%;border-radius:0 40px 40px 0;border:2.5px solid #e9ebee;border-left:0;transform:translateZ(3px);opacity:.9}
.open .w-ring{transform:rotateY(-75deg)}
.w-feet{height:4px;margin:0 8%;display:flex;justify-content:space-between}
.w-feet i{width:8px;height:4px;background:#8b8f95;border-radius:0 0 1px 1px}
@media (prefers-reduced-motion: reduce){.odoor,.fdoor,.front,.w-ring{transition:none}.fan .fanw,.w-drum{animation:none!important}}
`;
  /* quali parti scaldano per ogni modalità del forno */
  const ovenHeat = (code) => {
    const s = String(code || "").toLowerCase();
    return {
      fan: s.includes("convection") || s.includes("fan") || s.includes("sousvide") || s.includes("defrost"),
      top: s.includes("grill") || s.includes("conventional") || s.includes("top heat"),
      bot: s.includes("conventional") || s.includes("bottom") || s.includes("warm"),
    };
  };
  /* ultimo stato disegnato per ogni apparecchio: il nuovo elemento parte da lì e anima il passaggio */
  const ART_PREV = {};
  const ART_ROOT = { oven: "oa", fridge: "fa", washer: "wa" };
  class GlassApplianceArt extends HTMLElement {
    connectedCallback() {
      const kind = this.getAttribute("kind"), cls = this.getAttribute("cls") || "";
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      const html = (this.querySelector("template")?.innerHTML) || "";
      const prev = ART_PREV[kind];
      this.shadowRoot.innerHTML = `<style>${ART_CSS}</style><div class="${ART_ROOT[kind]} ${prev ?? cls}">${html}</div>`;
      ART_PREV[kind] = cls;
      if (prev != null && prev !== cls) {
        /* si forza il calcolo dello stile vecchio, poi si mette il nuovo: parte la transizione (niente fotogrammi da aspettare) */
        const root = this.shadowRoot.lastElementChild;
        void root.offsetWidth;
        root.className = `${ART_ROOT[kind]} ${cls}`;
      }
    }
  }
  if (!customElements.get("glass-appliance-art")) customElements.define("glass-appliance-art", GlassApplianceArt);
  const artEl = (kind, cls, inner, dark) => `<glass-appliance-art kind="${kind}" cls="${esc(cls)}"${dark ? " dark" : ""} aria-hidden="true"><template>${inner}</template></glass-appliance-art>`;
  /* o: { on, done, lit, open, late, dual, up:{on,mode}, lo:{on,mode}, disp (html), brand, dark } */
  const ovenArt = (o) => {
    const hu = o.up?.on ? ovenHeat(o.up.mode) : {};
    const cls = [o.on && "on", o.done && "done", o.lit && "lit", o.open && "open", o.late && "alarm", o.dual && "dual",
      (o.dual ? o.up?.on : hu.top) && "ht", (o.dual ? o.lo?.on : hu.bot) && "hb", !o.dual && hu.fan && "fan", o.up?.on && "zu", o.dual && o.lo?.on && "zl"].filter(Boolean).join(" ");
    const k = (n) => "<i></i>".repeat(n);
    return artEl("oven", cls, `<div class="band"><div class="panel"><div class="keys">${k(12)}</div><div class="disp">${o.disp}</div><div class="keys r">${k(8)}</div></div></div>
      <div class="body"><div class="cav"><div class="back"></div><div class="fanw"></div><div class="el t"></div>
        <div class="rack" style="top:30%"></div><div class="rack" style="top:62%"></div><div class="rack" style="top:80%"></div><div class="el b"></div>
        <div class="zone u"></div><div class="zone l"></div><div class="divider"></div><div class="lamp"></div></div>
        <div class="odoor"><div class="glass"><div class="win"></div></div>${o.brand ? `<div class="ologo">${esc(o.brand)}</div>` : ""}<div class="handle"></div><div class="oedge"></div></div></div>
      <div class="kick"></div>`, o.dark);
  };
  /* o: { on, done, turn, fast, wet, rinse, open, disp, brand, dark } */
  const washerArt = (o) => {
    const cls = [o.on && "on", o.done && "done", o.turn && "turn", o.fast && "fast", o.wet && "wet", o.rinse && "rinse", o.open && "open", (o.turn || o.open) && "lit"].filter(Boolean).join(" ");
    return artEl("washer", cls, `<div class="w-cab"><div class="w-top">${o.brand ? `<span class="w-logo">${esc(o.brand)}</span>` : ""}<span class="w-drawer"></span><span class="w-split"></span><span class="w-lbl"></span><span class="w-disp">${esc(o.disp || "")}</span><span class="w-knob"></span><span class="w-pwr"></span></div>
      <div class="w-door"><div class="w-bowl"><div class="w-drum"><i></i><i></i></div><div class="w-water"></div></div><div class="w-ring"><div class="w-glass"></div><div class="w-handle"></div></div></div>
      <div class="w-filter"></div></div><div class="w-feet"><i></i><i></i></div>`, o.dark);
  };
  /* o: { doorL, doorR, drawer: {open,late}, t1, t2, sc, sf, hol, brand, dispenser, dark } */
  const fridgeArt = (o) => {
    const L = o.doorL || {}, R = o.doorR || {}, Z = o.drawer || {};
    const cls = [(L.open || R.open) && "lit", (L.open || R.open || Z.open || o.sc || o.sf || o.hol) && "awake", o.sc && "sc", o.sf && "sf", o.hol && "hol",
      L.open && "oL", R.open && "oR", Z.open && "oZ", L.late && "lL", R.late && "lR", Z.late && "lZ"].filter(Boolean).join(" ");
    const liner = '<div class="liner"><i></i><i></i><i></i></div><div class="ed"></div>';
    const walls = '<div class="w wl"></div><div class="w wr"></div><div class="w wt"></div><div class="w wb"></div><div class="bk"></div>';
    const it = (l, t, w, hh, bg) => `<div class="item" style="left:${l}%;top:${t}%;width:${w}%;height:${hh}%;background:${bg}"></div>`;
    return artEl("fridge", cls, `<div class="top"><div class="cab"><div class="box">${walls}<div class="w sh a"></div><div class="w sh b"></div>
      <div class="light">${walls}${it(22, 22, 9, 13, "#e9b44c")}${it(34, 26, 16, 9, "#f7f7f7")}${it(60, 24, 8, 11, "#d8574a")}<div class="w sh a"></div>${it(24, 50, 20, 11, "#8cc26b")}${it(58, 48, 14, 13, "#f0d37a")}<div class="w sh b"></div>${it(30, 76, 30, 12, "#cfe6c4")}</div></div></div>
      <div class="fdoor l"><div class="face steel"></div>${liner}</div>
      <div class="fdoor r"><div class="face steel">${o.brand ? `<div class="flogo">${esc(o.brand)}</div>` : ""}<div class="fdisp"><b>${esc(o.t1)}</b><b class="ice">${esc(o.t2)}</b><i class="sc"></i><i class="sf"></i><i class="hol"></i></div>${o.dispenser ? '<div class="dsp"></div>' : ""}</div>${liner}</div></div>
      <div class="gap"></div><div class="drw a"><div class="inner"></div><div class="front steel"></div></div>
      <div class="gap"></div><div class="drw"><div class="inner"></div><div class="front steel"></div></div><div class="feet"><i></i><i></i></div>`, o.dark);
  };

  class GlassApplianceDetailCard extends GlassAppliancesCard {
    setConfig(config) {
      if (this._tab == null) {
        try { this._tab = localStorage.getItem("glass-appliance-detail:tab") || ""; } catch (_e) { this._tab = ""; }
      }
      this._fopen = true; this._wopen = true; this._ropen = true; this._open = true;
      super.setConfig(config);
      /* la card del robot (Dreame) si crea una volta sola e resta viva: la mappa non si ricarica a ogni cambio */
      const rc = this._config.robot_card;
      if (rc && JSON.stringify(rc) !== this._rcJson) {
        this._rcJson = JSON.stringify(rc);
        this._rEl = null;
        (async () => {
          try {
            const helpers = window.loadCardHelpers ? await window.loadCardHelpers() : null;
            const el = helpers ? await helpers.createCardElement(rc) : null;
            if (!el) return;
            this._rEl = el;
            if (this._hass) el.hass = this._hass;
            this._sig = ""; this._render();
          } catch (_e) { /* niente card del robot */ }
        })();
      }
    }
    set hass(h) { this._hass = h; if (this._rEl) this._rEl.hass = h; this._render(); }
    getCardSize() { return 12; }
    _tabs() {
      const c = this._config, out = [];
      if (hasFridge(c)) out.push("fridge");
      if (hasWasher(c)) out.push("washer");
      if (hasRobot(c) || c.robot_card) out.push("robot");
      if (hasOven(c)) out.push("oven");
      return out;
    }
    _render() {
      const h = this._hass, c = this._config;
      if (!h || !c || !this.shadowRoot) return;
      const now = Date.now();
      this._prepPend(h, c, now);
      const tabs = this._tabs();
      if (!tabs.includes(this._tab)) this._tab = tabs.includes(c.default_tab) ? c.default_tab : tabs[0];
      const tab = this._tab;
      const fids = hasFridge(c) ? { ...fridgeIds(c), ...extraIds(c.fridge_prefix, c.fridge_entities, FRIDGE_EXTRA) } : {};
      const wids = hasWasher(c) ? { ...washerIds(c), ...extraIds(c.washer_prefix, c.washer_entities, WASHER_EXTRA) } : {};
      const oids = hasOven(c) ? { ...ovenIds(c, false), sound: c.oven_prefix ? `switch.${c.oven_prefix}_suono` : "" } : {};
      const lids = hasOven(c) ? ovenIds(c, true) : {};
      const rids = hasRobot(c) ? robotIds(c) : {};
      /* il robot si aggiorna da solo dentro la sua card: qui basta il pallino della pillola */
      const watch = tab === "fridge" ? Object.values(fids) : tab === "washer" ? Object.values(wids) : tab === "oven" ? [...Object.values(oids), ...Object.values(lids)] : [];
      const dots = [fids.door_a, fids.door_b, fids.door_f, fids.auto, fids.freeze, wids.state, wids.phase, oids.job, oids.machine, lids.job, rids.vac].map((id) => h.states[id]?.state).join();
      const sig = (h.themes?.darkMode ? "d" : "l") + tab + this._cav + !!this._wmore + !!this._pick + !!this._rEl + ["oven", "fridge", "robot", "washer"].map((k) => this._isLocked(k)).join() + (this._err || "") + (this._ferr || "") + (this._fmsg || "") + (this._werr || "") + Math.floor(now / 60000) + JSON.stringify(Object.entries(this._pend).map(([k, p]) => [k, p.v])) + dots + watch.map((id) => { const s = h.states[id]; return s ? s.state + "/" + s.last_changed : "-"; }).join("|") + JSON.stringify(Object.entries(this._histC || {}).map(([k, e]) => [k, e.t, !!e.loading])) + (tab === "robot" && !this._rEl ? JSON.stringify(h.states[rids.vac]?.attributes || {}).length : "");
      if (sig === this._sig) return;
      this._sig = sig;
      const f = hasFridge(c) ? fridgeModel(h, c, now, this._pend) : null;
      const w = hasWasher(c) ? washerModel(h, c, now) : null;
      const m = hasOven(c) ? ovenModel(h, c, now) : null;
      const rm = this._rmode;
      const r = hasRobot(c) ? robotModel(h, c, now, rm ? { rgenius: { v: rm.genius }, rdeep: { v: rm.deep }, rgmode: rm.gmode ? { v: rm.gmode } : undefined, rcmode: rm.cmode ? { v: rm.cmode } : undefined } : {}) : null;
      const scheme = h.themes?.darkMode ? "dark" : "light";
      const names = { fridge: c.fridge_name || fstr(h).fridge, washer: c.washer_name || wstr(h).washer, robot: c.robot_name || rstr(h).robot, oven: c.oven_name || astr(h).oven };
      const col = { fridge: f?.color, washer: w?.color, robot: r?.color, oven: m ? (m.alarm ? "#e53935" : m.head.color) : "" };
      const al = { fridge: f?.alert, washer: w?.alert, robot: r?.alert, oven: m?.alert };
      const tabsHtml = tabs.length > 1 ? `<div class="tabs" role="tablist">${tabs.map((k) => `<button role="tab" data-dtab="${k}" aria-selected="${k === tab}" style="--c:${col[k] || "var(--gh-mut)"}"><span class="dot${al[k] ? " alert" : ""}"></span>${esc(names[k])}</button>`).join("")}</div>` : "";
      let body = "";
      if (tab === "fridge") body = f ? this._dFridge(f, fids) : "";
      else if (tab === "washer") body = w ? this._dWasher(w, wids) : "";
      else if (tab === "oven") body = m ? this._dOven(m, oids) : `<div class="dc"><div class="note">${esc(astr(h).unav)}</div></div>`;
      else if (tab === "robot" && !this._rEl) body = r ? this._robot(r) : `<div class="dc"><div class="note">${esc(dstr(h).robotNote)}</div></div>`;
      /* struttura fissa: pillole, corpo, posto del robot (che non si ricrea) */
      let root = this.shadowRoot.querySelector(".list");
      if (!root || root.dataset.v !== VERSION) {
        this.shadowRoot.innerHTML = `<style>${ACSS}${RING_CSS}${DCSS}${c.card_css ? String(c.card_css).replace(/<\/style/gi, "") : ""}</style><div class="list" data-v="${VERSION}"><div class="tabsbox"></div><div class="body" style="display:flex;flex-direction:column;gap:10px"></div><div class="robotwrap"></div></div>`;
        root = this.shadowRoot.querySelector(".list");
      }
      root.dataset.scheme = scheme;
      root.querySelector(".tabsbox").innerHTML = tabsHtml;
      root.querySelector(".body").innerHTML = body;
      const rw = root.querySelector(".robotwrap");
      rw.hidden = !(tab === "robot" && this._rEl);
      if (this._rEl && this._rEl.parentNode !== rw) rw.appendChild(this._rEl);
      root.querySelectorAll("[data-dtab]").forEach((b) => b.addEventListener("click", () => {
        this._tab = b.dataset.dtab; this._pick = false; this._wmore = false;
        try { localStorage.setItem("glass-appliance-detail:tab", this._tab); } catch (_e) { /* niente memoria */ }
        this.dispatchEvent(new CustomEvent("haptic", { bubbles: true, composed: true, detail: "selection" }));
        this._sig = ""; this._render();
      }));
      root.querySelectorAll("[data-opick]").forEach((b) => b.addEventListener("click", () => { this._opick = !this._opick; this._sig = ""; this._render(); }));
      root.querySelectorAll("[data-row]").forEach((x) => {
        const k = x.dataset.row;
        if (this._scrolls[k]) x.scrollLeft = this._scrolls[k];
        x.addEventListener("scroll", () => { this._scrolls[k] = x.scrollLeft; }, { passive: true });
      });
      root.querySelectorAll("[data-unlock]").forEach((b) => b.addEventListener("click", () => {
        const k = b.dataset.unlock;
        if (this._isLocked(k)) this._unlockFor(k);
        else { this._unlock[k] = 0; clearTimeout(this._unlockT?.[k]); }
        this.dispatchEvent(new CustomEvent("haptic", { bubbles: true, composed: true, detail: "light" }));
        this._sig = ""; this._render();
      }));
      root.querySelectorAll("[data-more]").forEach((b) => b.addEventListener("click", () => this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: b.dataset.more } }))));
      root.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => { this._pick = !this._pick; this._sig = ""; this._render(); }));
      root.querySelectorAll("[data-dsw]").forEach((b) => b.addEventListener("click", () => {
        const id = b.dataset.dsw, want = b.getAttribute("aria-checked") !== "true";
        this._pend["sw:" + id] = { v: want ? "on" : "off", id, t: null };
        setTimeout(() => { if (this._pend["sw:" + id]) { delete this._pend["sw:" + id]; this._sig = ""; this._render(); } }, 15000);
        this._call("switch", want ? "turn_on" : "turn_off", { entity_id: id });
        this._sig = ""; this._render();
      }));
      root.querySelectorAll("[data-dsel]").forEach((b) => b.addEventListener("click", () => {
        const id = b.dataset.dsel, option = b.dataset.opt;
        this._pend["sel:" + id] = { v: option, id, t: null };
        setTimeout(() => { if (this._pend["sel:" + id]?.v === option) { delete this._pend["sel:" + id]; this._sig = ""; this._render(); } }, 10000);
        this._call("select", "select_option", { entity_id: id, option });
        this._sig = ""; this._render();
      }));
      /* i comandi sono quelli del pop-up: si collegano solo per la scheda aperta */
      if (tab === "fridge") this._wireFridge(f);
      if (tab === "washer") this._wireWasher(w);
      if (tab === "oven") this._wireOven(m);
      if (tab === "robot" && !this._rEl) this._wireRobot(r);
      clearTimeout(this._wakeT);
      const wk = { fridge: f?.wake, washer: w?.wake, oven: m?.wake, robot: r?.wake }[tab];
      if (wk) this._wakeT = setTimeout(() => { this._sig = ""; this._render(); }, wk);
    }
    /* testata comune: rotella, titolo, sottotitolo, barra, valori, pillola */
    _dHead({ color, title, sub, subAlert, p, stats, pill, more }) {
      return `${more ? `<button class="gear" data-more="${esc(more)}" aria-label="${esc(dstr(this._hass).details)}">${DI.gear}</button>` : ""}
        <div class="dh" style="--c:${color}"><h2>${esc(title)}</h2>${sub ? `<p class="${subAlert ? "alert" : ""}">${esc(sub)}</p>` : ""}${p != null ? `<div class="pb"><i style="width:${Math.round(p * 100)}%"></i></div>` : ""}</div>
        ${stats.length ? `<div class="stats" style="--c:${color}">${stats.map(([ic, v, u]) => `<div>${DI[ic]}${esc(v)}${u ? `<small>${esc(u)}</small>` : ""}</div>`).join("")}</div>` : ""}
        ${pill || ""}`;
    }
    _li(ico, color, title, sub, right) {
      return `<div class="li" style="--c:${color}"><span class="lico">${DI[ico]}</span><span class="k">${esc(title)}${sub ? `<small>${esc(sub)}</small>` : ""}</span>${right}</div>`;
    }
    _sw(id, dis) {
      const p = this._pend["sw:" + id], st = this._hass.states[id]?.state;
      if (p && p.v === st) delete this._pend["sw:" + id];
      const on = (this._pend["sw:" + id]?.v ?? st) === "on";
      return `<button class="tgl" role="switch" data-dsw="${esc(id)}" aria-checked="${on}"${dis || BAD.includes(st) ? " disabled" : ""}><i></i></button>`;
    }

    /* ---------- frigo ---------- */
    _dFridge(f, ids) {
      const h = this._hass, c = this._config, T = f.T, D = dstr(h), A = astr(h);
      const ageTxt = (ms) => (ms < 60000 ? T.justNow : A.min(Math.floor(ms / 60000)));
      const t1 = num(h, ids.t1) ?? f.set1, t2 = num(h, ids.t2) ?? f.set2;
      const openDoors = f.doors.filter((d) => d.open);
      let sub, subAlert = false;
      if (f.late) { sub = T.doorLate(f.late.name, ageTxt(f.late.age)); subAlert = true; }
      else if (f.hasErr) { sub = T.errLine(f.err); subAlert = true; }
      else if (f.offline) { sub = T.offLine; subAlert = true; }
      else sub = `${f.fz === "sf" ? T.sf : T[f.mode]} · ${openDoors.length ? openDoors.map((d) => D.openDoor(d.name)).join(", ") : D.allClosed}`;
      const zoneName = T.zones[this._pend.fzone?.v ?? f.zone] || f.zone;
      const zones = (f.zoneOpts.length ? f.zoneOpts : Object.keys(T.zones));
      const pill = zones.length && !BAD.includes(f.zone) ? `<button class="pill" data-pick aria-expanded="${!!this._pick}">${DI.leaf}<span>${esc(T.myzone)} · ${esc(zoneName)}</span>${DI.chev}</button>` : "";
      const locked = this._isLocked("fridge"), dis = f.offline || locked ? " disabled" : "";
      const ps1 = this._pend.fset1, ps2 = this._pend.fset2;
      const v1 = ps1 ? ps1.v : f.set1, v2 = ps2 ? ps2.v : f.set2;
      const lock1 = f.mode !== "man", lock2 = f.fz !== "man";
      const door = (k) => f.doors.find((d) => d.k === k);
      const art = (k) => { const d = door(k); return d ? { open: d.open, late: d.open && f.late?.name === d.name } : null; };
      const dr = (d) => d ? `<div class="dr${d.open ? " open" : ""}"><small>${esc(d.name)} · ${d.open ? `${T.open} · ${esc(ageTxt(d.age))}` : T.closed}</small></div>` : `<div class="dr"></div>`;
      const step = (label, v, key, col, lock, pend) => `<div class="st2" style="--c:${col}"><button data-fset="${key}" data-d="-1" aria-label="−1 °C"${lock || dis ? " disabled" : ""}>−</button><div><small>${esc(label)}</small><b class="${pend ? "pend" : ""}">${degTxt(v)}</b></div><button data-fset="${key}" data-d="1" aria-label="+1 °C"${lock || dis ? " disabled" : ""}>+</button></div>`;
      const autoOn = f.mode === "auto" || f.fz === "auto";
      const g = (attr, list, cur, off) => list.map(([k, n, ico, cls]) => `<button ${attr}="${k}" class="${cls || ""}" aria-pressed="${k === cur}"${dis || (off ? " disabled" : "")}>${DI[ico]}<span>${esc(n)}</span></button>`).join("");
      const presets = Object.keys(T.presetNames).filter((k) => h.states[f.ids[k]]);
      /* storico: aperture da mezzanotte e temperatura del frigo nelle ultime 24 ore */
      const hist = this._hist("fridge", [ids.door_a, ids.door_b, ids.door_f], 24);
      const midnight = new Date(); midnight.setHours(0, 0, 0, 0);
      /* cronologia: ogni apertura delle ultime 24 ore con porta, ora e durata (ancora aperta = fino ad adesso) */
      const opensList = [];
      [["door_a", ids.door_a], ["door_b", ids.door_b], ["door_f", ids.door_f]].forEach(([k, id]) => {
        let at = null;
        (hist?.[id] || []).forEach((x) => {
          const t = (x.lc ?? x.lu) * 1000;
          if (x.s === "on") at = t;
          else if (at != null) { opensList.push({ k, at, dur: t - at }); at = null; }
        });
        if (at != null) opensList.push({ k, at, dur: Date.now() - at, now: true });
      });
      opensList.sort((a, b) => b.at - a.at);
      const todayList = opensList.filter((o) => o.at >= midnight.getTime());
      const longest = Math.max(0, ...todayList.map((o) => o.dur));
      const durTxt = (ms) => (ms < 60000 ? D.secs(Math.max(1, Math.round(ms / 1000))) : A.min(Math.round(ms / 60000)));
      const errOk = !f.hasErr;
      const zoneCur = this._pend.fzone?.v ?? f.zone;
      const lockF = autoOn || f.mode !== "man", lockZ = autoOn || f.fz !== "man", tempLock = lockF && lockZ;
      const box = (label, v, key, col, lock, pend) => `<div class="fbox" style="--c:${col}"><small>${esc(label)}</small><b class="${pend ? "pend" : ""}">${degTxt(v)}</b><div class="pm"><button data-fset="${key}" data-d="-1" aria-label="${esc(label)} −1 °C"${lock || dis ? " disabled" : ""}>−</button><button data-fset="${key}" data-d="1" aria-label="${esc(label)} +1 °C"${lock || dis ? " disabled" : ""}>+</button></div></div>`;
      /* modalità: toccata quella accesa si spegne (torna Manuale); senza Auto-Set */
      const mb = (attr, k, cur, n, ico, cls) => `<button ${attr}="${k === cur ? "man" : k}" class="${cls}" aria-pressed="${k === cur}"${dis || (autoOn ? " disabled" : "")}>${DI[ico]}<span>${esc(n)}</span></button>`;
      const doorName = (k) => door(k)?.name || k;
      return `<div class="dc${f.alert ? " alert" : ""}" style="--c:${f.color}">
        <div class="hicons"><span style="--c:${f.offline ? "var(--a-red)" : "var(--gh-ok)"}" title="${esc(f.offline ? D.offline : D.online)}" aria-label="${esc(f.offline ? D.offline : D.online)}">${DI.wifi}</span><span style="--c:${errOk ? "var(--gh-mut)" : "var(--a-red)"}" title="${esc(errOk ? D.noErr : f.err)}" aria-label="${esc(errOk ? D.noErr : f.err)}">${DI.warn}</span></div>
        ${this._dHead({ color: f.color, title: c.fridge_name || T.fridge, sub, subAlert, stats: [["thermo", degTxt(v1), D.fridgeT], ["snow", degTxt(v2), D.freezerT], ["door", openDoors.length ? D.openN(openDoors.length) : D.closedAll, ""]] })}
        ${this._lockRow("fridge", f.offline)}
        <div class="stage">
          <div class="fx">
            ${fridgeArt({ doorL: art("door_a"), doorR: art("door_b"), drawer: art("door_f"), t1: degTxt(v1), t2: degTxt(v2), sc: f.mode === "cool", sf: f.fz === "sf", hol: f.mode === "holiday", brand: c.fridge_brand, dispenser: !!c.fridge_dispenser, dark: !!h.themes?.darkMode })}
            <div class="fside">
              <div class="fbox" style="--c:var(--gh-cool)"><small>${esc(T.auto)}</small><button class="tgl" role="switch" data-fmode="${autoOn ? "man" : "auto"}" aria-checked="${autoOn}" aria-label="${esc(T.auto)}"${dis}><i></i></button></div>
              ${box(T.fridge, v1, "set1", "var(--gh-cool)", lockF, ps1)}
              ${box(T.freezer, v2, "set2", "var(--gh-ice)", lockZ, ps2)}
            </div>
          </div>
          <div class="note">${esc(autoOn ? D.autoOn : lockF || lockZ ? D.tempLock : D.autoOff)}</div>
        </div>
        <div class="sec"><h3>${esc(D.modes)}</h3>
          <div class="sub">${esc(autoOn ? D.autoLock : D.modeOff)}</div>
          <div class="grid4 g3" style="--c:var(--gh-cool)">${mb("data-fmode", "cool", f.mode, T.cool, "snow", "ice")}${mb("data-fmode", "holiday", f.mode, T.holiday, "moon", "hol")}${mb("data-fzmode", "sf", f.fz, T.sf, "snow", "ice")}</div>
        </div>
        ${zones.length && !BAD.includes(f.zone) ? `<div class="sec"><h3>${esc(T.myzone)}</h3><div class="zrow" style="--c:var(--gh-cool)">${zones.map((z) => `<button data-fzone="${esc(z)}" aria-pressed="${z === zoneCur}"${dis}>${esc(T.zones[z] || z)}</button>`).join("")}</div></div>` : ""}
        <div class="sec"><h3>${esc(D.today)}</h3><div class="dl">
          ${this._li("door", "var(--gh-cool)", D.openings, todayList.length ? [D.lastOpen(this._when(todayList[0].at)), longest ? D.longest(durTxt(longest)) : ""].filter(Boolean).join(", ") : hist ? D.none : "…", `<span class="val">${hist ? todayList.length : "–"}</span>`)}
        </div></div>
        ${presets.length ? `<div class="sec"><h3>${esc(D.presets)}</h3><div class="wrapchips">${presets.map((k) => `<button data-fpreset="${k}"${dis}>${esc(T.presetNames[k])}</button>`).join("")}</div><div class="note" style="text-align:left;padding:0 2px">${esc(this._fmsg || T.presetNote)}</div></div>` : ""}
        ${this._ferr ? `<div class="warnrow red">${DI.warn}${esc(this._ferr)}</div>` : ""}
      </div>`;
    }

    /* ---------- lavatrice ---------- */
    _dWasher(w, ids) {
      const h = this._hass, c = this._config, T = w.T, D = dstr(h), A = astr(h);
      const st = (id) => h.states[id]?.state;
      const val = (id) => { const s = st(id); return BAD.includes(s) ? null : s; };
      const n1 = (x, d = 1) => String(Math.round(Number(x) * 10 ** d) / 10 ** d).replace(".", ",");
      /* da spenta: ultimo lavaggio e ultimi totali dallo storico (7 giorni) */
      const hist = this._hist("washer", [ids.state, ids.prog, ids.cycles, ids.wtot, ids.etot, ids.wavg, ids.water, ids.energy, ids.weight], 168);
      const lastOk = (id, before = Infinity) => { const a = (hist?.[id] || []).filter((x) => !BAD.includes(x.s) && (x.lc ?? x.lu) * 1000 <= before); return a.length ? a[a.length - 1].s : null; };
      let lastWash = null;
      const sh = hist?.[ids.state] || [];
      for (let i = sh.length - 1; i >= 0; i--) {
        if (sh[i].s === "finished") {
          const end = (sh[i].lc ?? sh[i].lu) * 1000;
          let start = null;
          for (let j = i - 1; j >= 0; j--) { if (sh[j].s === "running") start = (sh[j].lc ?? sh[j].lu) * 1000; else if (start != null) break; }
          /* acqua ed energia del lavaggio: a fine ciclo la lavatrice le rimette a zero, quindi il valore più alto visto durante il lavaggio */
          const peak = (id) => { const a = (hist?.[id] || []).filter((x) => { const t = (x.lc ?? x.lu) * 1000; return t >= (start ?? end - 6 * 3600000) && t <= end + 300000 && Number(x.s) > 0; }).map((x) => Number(x.s)); return a.length ? Math.max(...a) : null; };
          lastWash = { end, start, prog: lastOk(ids.prog, end + 300000), water: peak(ids.water), energy: peak(ids.energy), weight: lastOk(ids.weight, end + 300000) };
          break;
        }
      }
      const k = w.k, run = w.running, off = w.offline;
      const ctl = run || ["ready", "delayed"].includes(k);
      const noRemote = !w.remote && ctl;
      const dis = !w.remote || this._isLocked("washer") ? " disabled" : "";
      let sub = w.detail, subAlert = w.alert;
      if (off) sub = lastWash ? D.offLast(this._when(lastWash.end)) : D.offNoHist;
      const ringP = k === "done" ? 1 : run ? w.ring.p : 0;
      const lenTxt = (a, b) => (a && b ? A.min(Math.max(1, Math.round((b - a) / 60000))) : "");
      /* a lavaggio finito i contatori tornano a zero: in quel caso i valori del lavaggio appena chiuso */
      const pos = (x) => (Number(x) > 0 ? Number(x) : null);
      const doneWat = pos(val(ids.water)) ?? (k === "done" ? lastWash?.water : null);
      const doneEn = pos(w.energy) ?? (k === "done" ? lastWash?.energy : null);
      let stats;
      if (off) stats = lastWash ? [["clock", lenTxt(lastWash.start, lastWash.end) || "–", ""], ...(lastWash.water ? [["drop", n1(lastWash.water, 0), "L"]] : []), ...(lastWash.energy ? [["bolt", n1(lastWash.energy, 2), "kWh"]] : [])] : [];
      else if (k === "done") stats = [["clock", w.doneAt || "–", ""], ...(doneWat ? [["drop", n1(doneWat, 0), "L"]] : []), ...(doneEn ? [["bolt", n1(doneEn, 2), "kWh"]] : [])];
      else stats = [["clock", w.leftTxt || "–", ""], ...(w.tempTxt ? [["thermo", w.tempTxt, ""]] : []), ...(w.spinTxt ? [["spin", w.spinTxt, w.spinV === "0" ? "" : T.rpm]] : []), ...(run && w.weight ? [["kg", n1(w.weight), "kg"]] : [])];
      /* pillola: il programma; da ferma si tocca per sceglierlo */
      const progName = w.prog && !BAD.includes(w.prog) ? w.prog : "";
      const canPick = ["ready", "delayed"].includes(k) && !!h.states[ids.sprog]?.attributes.options?.length;
      const pill = off || !progName ? "" : canPick ? `<button class="pill" data-pick aria-expanded="${!!this._pick}">${DI.shirt}<span>${esc(this._pend.wprog?.v ?? progName)}</span>${DI.chev}</button>` : `<div class="pill static">${DI.shirt}<span>${esc(progName)}</span></div>`;
      let picker = "";
      if (canPick && this._pick) {
        const sp = h.states[ids.sprog], opts = sp?.attributes.options || [];
        const curP = this._pend.wprog?.v ?? w.hold ?? sp?.state;
        const favSrc = Array.isArray(c.washer_programs) && c.washer_programs.length ? c.washer_programs : WASHER_FAV;
        const fav = favSrc.filter((o) => opts.includes(o));
        const list = this._wmore ? [...fav, ...opts.filter((o) => !fav.includes(o))] : (BAD.includes(curP) || fav.includes(curP) ? fav : [curP, ...fav]);
        picker = `<div class="pgrid">${list.map((o) => `<button data-wprog="${esc(o)}" aria-pressed="${o === curP}"${dis}>${esc(o)}</button>`).join("")}${this._wmore || opts.length <= fav.length ? "" : `<button data-wmore${dis}>${esc(T.more)}</button>`}</div>`;
      }
      const R = 88, C = 2 * Math.PI * R;
      const centre = off ? `<b class="w">${esc(T.off)}</b><span>${esc(D.turnOn)}</span>`
        : k === "done" ? `<b class="w">${esc(T.done)}</b><span>${esc(T.doneAt(w.doneAt))}</span><em>${esc(D.toEmpty)}</em>`
        : k === "error" ? `<b class="w">${esc(T.error)}</b><span>${esc(w.detail)}</span>`
        : run ? `<b>${w.left != null ? Math.round(w.left) : "–"}</b><span>${esc(D.minutes)}${w.end ? ` · ${esc(D.ends(w.end))}` : ""}</span><em>${esc(k === "paused" ? T.paused : w.phName)}</em>`
        : k === "delayed" ? `<b class="w">${esc(T.delayed)}</b><span>${esc(w.detail)}</span>`
        : `<b>${esc(w.leftTxt || "–")}</b><span>${esc(D.duration)}</span><em>${esc(D.ready)}</em>`;
      const phases = off || k === "error" || !(run || k === "done") ? "" : `<div class="phases">${T.phases.map((n, i) => `<div class="${i < w.phIdx ? "done" : i === w.phIdx ? "now" : ""}"><i></i><small>${esc(n)}</small></div>`).join("")}</div>`;
      const acts = run ? `<div class="acts">${k === "paused" ? `<button class="go wa" data-wact="resume"${dis}>${esc(T.resume)}</button>` : `<button data-wact="pause"${dis}>${esc(T.pause)}</button>`}<button data-wact="stop"${dis}>${esc(T.stop)}</button></div>`
        : ["ready", "delayed"].includes(k) ? `<div class="acts"><button class="go wa" data-wact="start"${dis}>${esc(T.start)}</button></div>` : "";
      /* da ferma: temperatura, giri, partenza e opzioni */
      let setup = "";
      if (["ready", "delayed"].includes(k)) {
        const P = this._pend;
        const curT = P.wtemp?.v ?? st(ids.stemp), curS = P.wspin?.v ?? st(ids.sspin);
        const temps = h.states[ids.stemp]?.attributes.options || [], spins = h.states[ids.sspin]?.attributes.options || [];
        const chips = (row, items, cur, attr, fmt) => `<div class="modes" data-row="${row}">${items.map((o) => `<button ${attr}="${esc(o)}" class="bl" aria-pressed="${o === cur}"${dis}>${esc(fmt(o))}</button>`).join("")}</div>`;
        const dly = h.states[ids.delay], pd = P.wdelay, dv = pd ? pd.v : num(h, ids.delay) || 0;
        const rs = h.states[ids.rinsesel], rOpts = rs?.attributes.options || [], rCur = this._pend["sel:" + ids.rinsesel]?.v ?? rs?.state;
        const opt = [
          h.states[ids.prewash] ? this._li("drop", "var(--gh-blue)", D.prewash, "", this._sw(ids.prewash, dis)) : "",
          h.states[ids.fresh] ? this._li("fan", "var(--gh-blue)", D.fresh, D.freshSub, this._sw(ids.fresh, dis)) : "",
          h.states[ids.night] ? this._li("moon", "var(--gh-blue)", D.night, D.nightSub, this._sw(ids.night, dis)) : "",
          rOpts.length ? this._li("spin", "var(--gh-blue)", D.rinses, "", `<div class="seg2">${rOpts.map((o) => `<button data-dsel="${esc(ids.rinsesel)}" data-opt="${esc(o)}" aria-pressed="${o === rCur}"${dis}>${esc(o)}</button>`).join("")}</div>`) : "",
        ].join("");
        setup = opt ? `<div class="sec ctl"><h3>${esc(D.options)}</h3><div class="dl">${opt}</div></div>` : "";
      }
      /* consumi del lavaggio */
      let usage = "";
      if (run || k === "done") {
        const det = val(ids.det), soft = val(ids.soft), wat = run ? pos(val(ids.water)) : doneWat, en = run ? pos(w.energy) : doneEn;
        const rows = [
          wat ? this._li("drop", "var(--gh-cool)", D.water, "", `<span class="val">${n1(wat, 0)} L</span>`) : "",
          en ? this._li("bolt", "var(--gh-heat)", D.energy, "", `<span class="val">${n1(en, 2)} kWh</span>`) : "",
          w.weight ? this._li("kg", "var(--gh-blue)", D.load, D.weighed, `<span class="val">${n1(w.weight)} kg</span>`) : "",
          det || soft ? this._li("leaf", "var(--gh-ok)", D.detSoft, D.autoDose, `<span class="val">${[det ? `${n1(det, 0)} g` : "–", soft ? `${n1(soft, 0)} g` : "–"].join(" · ")}</span>`) : "",
        ].join("");
        if (rows) usage = `<div class="sec"><h3>${esc(k === "done" ? D.thisWash : D.soFar)}</h3><div class="dl">${rows}</div></div>`;
      }
      const last = off && lastWash ? `<div class="sec"><h3>${esc(D.lastWash)}</h3><div class="dl">${this._li("shirt", "var(--gh-ok)", lastWash.prog || T.washer, lastWash.start ? D.from(this._when(lastWash.start), this._when(lastWash.end)) : this._when(lastWash.end), lastWash.weight ? `<span class="val">${n1(lastWash.weight)} kg</span>` : "")}</div></div>` : "";
      /* totali: valori di adesso, o gli ultimi letti se è spenta */
      const tv = (id) => val(id) ?? lastOk(id);
      const cyc = tv(ids.cycles), wt = tv(ids.wtot), et = tv(ids.etot), wa = tv(ids.wavg);
      const tot = [
        cyc ? this._li("spin", "var(--gh-blue)", D.washes, "", `<span class="val">${esc(cyc)}</span>`) : "",
        wt ? this._li("drop", "var(--gh-cool)", D.water, wa ? D.avg(`${n1(wa, 0)} L`) : "", `<span class="val">${Number(wt) >= 1000 ? `${n1(Number(wt) / 1000)} m³` : `${n1(wt, 0)} L`}</span>`) : "",
        et ? this._li("bolt", "var(--gh-heat)", D.energy, "", `<span class="val">${n1(et, 0)} kWh</span>`) : "",
      ].join("");
      const careRow = (id, ico, name) => { const s = st(id); if (BAD.includes(s)) return ""; return this._li(ico, s === "on" ? "var(--gh-heat)" : "var(--gh-ok)", name, "", `<span class="val ${s === "on" ? "bad" : "ok"}">${esc(s === "on" ? D.needed : D.notNeeded)}</span>`); };
      const care = careRow(ids.drum, "spin", D.drum) + careRow(ids.filter, "drop", D.filter);
      /* riquadri: temperatura e giri si cambiano scorrendo le scelte della lavatrice, la partenza a passi di 30 minuti */
      const P = this._pend, ready = ["ready", "delayed"].includes(k);
      const tOpts = h.states[ids.stemp]?.attributes.options || [], sOpts = h.states[ids.sspin]?.attributes.options || [];
      const curT = P.wtemp?.v ?? st(ids.stemp), curS = P.wspin?.v ?? st(ids.sspin);
      const tTxt = (o) => (BAD.includes(o) || o == null ? "—" : o === "0" ? T.cold : `${o}°`);
      const sTxt = (o) => (BAD.includes(o) || o == null ? "—" : o === "0" ? T.noSpin : o);
      const near = (list, cur, d) => { const i = list.indexOf(cur); const j = i < 0 ? 0 : Math.min(list.length - 1, Math.max(0, i + d)); return list[j]; };
      const stepBtns = (attr, list, cur) => `<div class="pm"><button ${attr}="${esc(near(list, cur, -1) ?? "")}" aria-label="−"${dis || !list.length || list.indexOf(cur) <= 0 ? " disabled" : ""}>−</button><button ${attr}="${esc(near(list, cur, 1) ?? "")}" aria-label="+"${dis || !list.length || list.indexOf(cur) >= list.length - 1 ? " disabled" : ""}>+</button></div>`;
      const dv = P.wdelay ? P.wdelay.v : num(h, ids.delay) || 0;
      const fmtHM = (mins) => (mins == null ? "" : `${Math.floor(mins / 60)}:${String(Math.round(mins % 60)).padStart(2, "0")}`);
      const shownT = run ? w.tempTxt || tTxt(w.tempV) : tTxt(curT), shownS = run ? (w.spinV === "0" ? T.noSpin : w.spinV || "—") : sTxt(curS);
      const boxP = `<div class="fbox m" style="--c:var(--gh-blue)"><small>${esc(D.program)}</small>${canPick ? `<button class="msel" data-pick aria-expanded="${!!this._pick}"${dis}><span>${esc(this._pend.wprog?.v ?? progName)}</span>${DI.chev}</button>` : `<b class="sm">${esc(off || !progName ? "—" : progName)}</b>`}</div>`;
      const boxT = `<div class="fbox t" style="--c:var(--gh-blue)"><small>${esc(T.temp)}</small><b class="${P.wtemp ? "pend" : ""}${String(shownT).length > 4 ? " sm" : ""}">${esc(off ? "—" : shownT)}</b>${ready && tOpts.length ? stepBtns("data-wtemp", tOpts, curT) : ""}</div>`;
      const boxS = `<div class="fbox s" style="--c:var(--gh-blue)"><small>${esc(T.spinL)}</small><b class="${P.wspin ? "pend" : ""}${String(shownS).length > 4 ? " sm" : ""}">${esc(off ? "—" : shownS)}</b>${ready && sOpts.length ? stepBtns("data-wspin", sOpts, curS) : ""}</div>`;
      const boxD = run || k === "done"
        ? `<div class="fbox d" style="--c:var(--gh-blue)"><small>${esc(k === "done" ? T.done : D.endL)}</small><b>${esc(k === "done" ? w.doneAt || "–" : w.end || "–")}</b><span class="nt">${esc(k === "done" ? D.toEmpty : w.leftTxt ? T.left(w.leftTxt) : "")}</span></div>`
        : `<div class="fbox d" style="--c:var(--gh-blue)"><small>${esc(T.delayL)}</small><b class="sm${P.wdelay ? " pend" : ""}">${esc(off ? "—" : dv ? T.inT(A.min(dv)) : T.now)}</b>${ready && h.states[ids.delay] ? `<div class="pm"><button data-wdelay="-1" aria-label="−30 min"${dis}>−</button><button data-wdelay="1" aria-label="+30 min"${dis}>+</button></div>` : ""}</div>`;
      const runOn = run && k !== "paused";
      const art = washerArt({ on: runOn || ready, done: k === "done", turn: runOn, fast: runOn && w.phIdx === 3, wet: run && w.phIdx <= 1, rinse: run && w.phIdx === 2, open: st(ids.door) === "on", brand: c.washer_brand, dark: !!h.themes?.darkMode,
        disp: off ? "" : run ? fmtHM(w.left) : k === "done" ? "End" : fmtHM(w.left) });
      const bigActs = run
        ? `<div class="acts2">${k === "paused" ? `<button class="bigact go" data-wact="resume"${dis}>${esc(T.resume)}</button>` : `<button class="bigact soft" data-wact="pause"${dis}>${esc(T.pause)}</button>`}<button class="bigact stop" data-wact="stop"${dis}>${esc(T.stop)}</button></div>`
        : ready ? `<button class="bigact go" data-wact="start"${dis}>${esc(dv ? `${T.start} · ${T.inT(A.min(dv))}` : T.start)}</button>` : "";
      const errCode = st(ids.errors), hasErr = k === "error" || (!BAD.includes(errCode) && errCode != null && errCode !== "0" && String(errCode).toLowerCase() !== "none");
      const lastRow = lastWash ? this._li("history", "var(--gh-ok)", D.lastWash, [lastWash.start ? D.from(this._when(lastWash.start), this._when(lastWash.end)) : this._when(lastWash.end), lastWash.prog].filter(Boolean).join(" · "), lastWash.weight ? `<span class="val">${n1(lastWash.weight)} kg</span>` : "") : "";
      const totTxt = [cyc ? D.washesN(Math.round(Number(cyc))) : "", wt ? (Number(wt) >= 1000 ? `${n1(Number(wt) / 1000)} m³` : `${n1(wt, 0)} L`) : "", et ? `${n1(et, 0)} kWh` : ""].filter(Boolean).join(" · ");
      return `<div class="dc${w.alert ? " alert" : ""}" style="--c:${w.color}">
        <div class="hicons"><span style="--c:${off ? "var(--gh-mut)" : "var(--gh-ok)"}" title="${esc(off ? D.offline : D.online)}" aria-label="${esc(off ? D.offline : D.online)}">${DI.wifi}</span><span style="--c:${w.remote && !off ? "var(--gh-ok)" : "var(--gh-mut)"}" title="${esc(w.remote ? D.remoteOn : D.remoteOff)}" aria-label="${esc(w.remote ? D.remoteOn : D.remoteOff)}">${DI.remote}</span><span style="--c:${hasErr ? "var(--a-red)" : "var(--gh-mut)"}" title="${esc(hasErr ? String(errCode) : D.noErr)}" aria-label="${esc(hasErr ? String(errCode) : D.noErr)}">${DI.warn}</span></div>
        ${this._dHead({ color: w.color, title: c.washer_name || T.washer, sub, subAlert, p: run || k === "done" ? ringP : null, stats })}
        ${ctl && w.remote ? this._lockRow("washer", false) : ""}
        <div class="stage">
          ${phases}
          <div class="og wg">${art}${boxP}${boxT}${boxS}${boxD}</div>
          ${picker}
          ${bigActs}
          ${off ? `<div class="note">${esc(D.turnOn)}</div>` : ""}
        </div>
        ${this._werr ? `<div class="warnrow red">${DI.warn}${esc(this._werr)}</div>` : ""}
        ${setup}
        ${usage}
        ${lastRow ? `<div class="sec"><h3>${esc(D.today)}</h3><div class="dl">${lastRow}</div></div>` : ""}
        ${totTxt || care ? `<div class="sec"><h3>${esc(T.washer)}</h3><div class="dl">${totTxt ? this._li("shirt", "var(--gh-mut)", D.total, totTxt, "") : ""}${care}</div></div>` : ""}
      </div>`;
    }

    /* ---------- forno ---------- */
    _dOven(m, ids) {
      const h = this._hass, c = this._config, T = astr(h), D = dstr(h);
      const low = m.dual && m.lo && this._cav === "low";
      const v = low ? m.lo : m.up, id = low ? m.lids : m.ids, n = low ? 2 : 1;
      const lang = h.locale?.language || h.language || "it";
      const hhmm = (d) => d.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" });
      const sel = h.states[id.mode];
      const hidden = c.oven_hidden_modes || OVEN_HIDDEN;
      const order = OVEN_MODES.map((x) => x[0]);
      const opts = (sel?.attributes.options || []).filter((o) => !hidden.includes(o)).sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
      const curMode = this._pend[`mode${n}`]?.v ?? v.mode;
      const nst = h.states[id.setpoint];
      const pset = this._pend[`set${n}`], ptime = this._pend[`time${n}`];
      const setV = pset ? pset.v : v.set, timeV = ptime ? ptime.v : (num(h, id.cook_time) || 0);
      const unav = v.k === "unav" || !nst;
      const remoteOff = this._scOff(m.ids.remote);
      const olocked = this._isLocked("oven");
      const dis = unav || remoteOff || olocked ? " disabled" : "";
      const anyOn = m.anyOn;
      const color = m.alarm ? "#e53935" : v.on ? "var(--gh-heat)" : v.k === "done" ? "var(--gh-ok)" : "var(--gh-mut)";
      /* sottotitolo */
      const md = (x) => (x.mode && x.mode !== "no_operation" ? modeLabel(h, x.mode) : "");
      let sub, subAlert = false;
      if (m.doorLate) { sub = T.doorLate(T.min(Math.max(1, Math.round(m.doorAge / 60000)))); subAlert = true; }
      else if (m.alarm) { sub = T.alarmLine(m.codes.join(", ")); subAlert = true; }
      else if (unav) sub = T.lineUnav;
      else if (v.on || v.k === "done") {
        const line = { pre: T.linePre(v.temp != null ? Math.round(v.temp) : "–", v.set ?? "–"), cook: v.left != null ? T.lineCook(T.min(v.left), v.end ? hhmm(v.end) : "–") : T.cook, free: T.lineFree(T.min(v.since ?? 0)), pause: T.linePause, done: T.lineDone }[v.k];
        /* in preriscaldo la riga dice già l'obiettivo */
        sub = [md(v) + (v.set != null && v.k !== "pre" ? ` ${v.set}°` : ""), line].filter(Boolean).join(" · ");
      } else {
        const ms = h.states[m.ids.machine];
        sub = ms ? D.lastUse(this._when(new Date(ms.last_changed).getTime())) : T.lineOff;
      }
      const stats = !v.on ? [...(v.temp != null ? [["thermo", `${Math.round(v.temp)}°`, ""]] : []), ...(h.states[m.ids.lock]?.state === "on" ? [["lock", T.lock, ""]] : [])]
        : [["thermo", v.temp != null ? `${Math.round(v.temp)}°` : "–", v.set != null ? `/${v.set}°` : ""], ["clock", v.left != null ? T.min(v.left) : T.min(v.since ?? 0), ""], ...(v.p > 0 && v.k !== "free" ? [["pct", String(Math.round(v.p * 100)), "%"]] : [])];
      const pill = m.dual ? `<div class="pillseg"><button data-cav="up" aria-pressed="${!low}">${esc(T.upperT)}</button><button data-cav="low" aria-pressed="${!!low}">${esc(T.lowerT)}</button></div>` : "";
      const win = (x, label, tall) => {
        const on = x && x.on;
        return `<div class="win${tall ? " tall" : ""}${on ? " on" : ""}">${label ? `<small>${esc(label)}</small>` : ""}${on ? `<b>${x.temp != null ? Math.round(x.temp) + "°" : "–"}</b><span>${esc([md(x), x.left != null ? T.min(x.left) : x.k === "pre" ? `→ ${x.set ?? "–"}°` : ""].filter(Boolean).join(" · "))}</span>` : `<span>${esc(x ? (x.k === "done" ? T.done : T.isOff) : T.isOff)}</span>`}</div>`;
      };
      const light = h.states[m.ids.light], pl = this._pend.light;
      const lightOn = (pl ? pl.v : light?.state) === "on";
      const where = m.dual ? ` ${low ? T.lower : T.upper}` : "";
      const acts = v.on ? `<div class="acts"><button class="pri" data-act="stop"${olocked ? " disabled" : ""}>${esc(T.stop + where)}</button></div>` : "";
      const sound = ids.sound && h.states[ids.sound];
      const door = h.states[m.ids.door]?.state === "on";
      /* display del pannello: ora da spento, temperatura e tempo in cottura, «Pronto» a fine cottura */
      const ovenDisp = () => {
        if (unav) return "– –";
        const dg = (x) => (x?.temp != null ? `${Math.round(x.temp)}°` : "–");
        const tail = (x) => (x.k === "pre" ? `→ ${x.set ?? "–"}°` : x.left != null ? T.min(x.left) : "");
        if (m.dual && anyOn) return `<div class="two">${[[m.up, T.upperT], [m.lo, T.lowerT]].map(([x, l]) => `<div class="${x?.on ? "" : "off"}">${x?.on ? dg(x) : "--"}<small>${esc(l.toUpperCase())}</small></div>`).join("")}</div>`;
        const x = m.up?.on ? m.up : m.lo?.on ? m.lo : null;
        if (x) return `${dg(x)}<small>${esc([md(x).toUpperCase(), tail(x)].filter(Boolean).join(" · "))}</small>`;
        if ([m.up?.k, m.lo?.k].includes("done")) return esc(T.done.toUpperCase());
        return esc(hhmm(new Date()));
      };
      /* ultima cottura negli ultimi 7 giorni: da stato macchina attivo a fermo, con la modalità e la temperatura di allora */
      const oh = this._hist("oven", [m.ids.machine, m.ids.mode, m.ids.setpoint], 168);
      let lastRun = null;
      if (oh) {
        let st = null;
        (oh[m.ids.machine] || []).forEach((x) => {
          const t = (x.lc ?? x.lu) * 1000;
          if (["active", "pause"].includes(x.s)) { if (st == null) st = t; }
          else if (st != null) { lastRun = { at: st, end: t }; st = null; }
        });
        if (lastRun) {
          const before = (id2) => (oh[id2] || []).filter((x) => (x.lc ?? x.lu) * 1000 <= lastRun.end && !["no_operation", "unknown", "unavailable"].includes(x.s)).pop()?.s;
          lastRun.mode = before(m.ids.mode); lastRun.set = before(m.ids.setpoint);
        }
      }
      if (lastRun && !unav && !v.on && v.k !== "done" && !m.doorLate && !m.alarm) sub = D.lastUse(this._when(lastRun.end));
      const cloud = h.states[m.ids.cloud], cloudOk = cloud ? cloud.state === "on" : !unav;
      const hasMode = curMode && curMode !== "no_operation";
      const pick = this._opick && !dis;
      const lightBusy = pl ? (pl.v === "on" ? T.lightGoingOn : T.lightGoingOff) : door ? D.lightDoor : "";
      const timerBox = v.on
        ? `<div class="fbox tm" style="--c:var(--gh-heat)"><small>${esc(T.timer + where)}</small><b class="${ptime ? "pend" : ""}${timeV ? "" : " sm"}">${esc(timeV ? T.min(timeV) : D.noTimerS)}</b><div class="pm"><button data-step="time" data-d="-5" aria-label="${esc(T.timer)} −5 min"${dis}>−</button><button data-step="time" data-d="5" aria-label="${esc(T.timer)} +5 min"${dis}>+</button></div></div>`
        : `<div class="fbox tm"><small>${esc(T.timer)}</small><b class="sm">${esc(D.noTimerS)}</b><span class="nt">${esc(D.timerAfter)}</span></div>`;
      const mainBtn = v.on
        ? `<button class="bigact stop" data-act="stop"${olocked ? " disabled" : ""}>${esc(T.stop + where)}</button>`
        : `<button class="bigact go" data-act="start"${dis || !hasMode ? " disabled" : ""}>${esc(T.start + where)}</button>`;
      return `<div class="dc${m.alert ? " alert" : ""}" style="--c:${color}">
        <div class="hicons"><span style="--c:${cloudOk ? "var(--gh-ok)" : "var(--a-red)"}" title="${esc(cloudOk ? D.online : D.offline)}" aria-label="${esc(cloudOk ? D.online : D.offline)}">${DI.wifi}</span><span style="--c:${remoteOff ? "var(--gh-mut)" : "var(--gh-ok)"}" title="${esc(remoteOff ? D.smartOff : D.smartOn)}" aria-label="${esc(remoteOff ? D.smartOff : D.smartOn)}">${DI.remote}</span><span style="--c:${m.alarm ? "var(--a-red)" : "var(--gh-mut)"}" title="${esc(m.alarm ? m.codes.join(", ") : D.alarmNone)}" aria-label="${esc(m.alarm ? m.codes.join(", ") : D.alarmNone)}">${DI.warn}</span></div>
        ${this._dHead({ color, title: c.oven_name || T.oven, sub, subAlert, p: ["pre", "cook"].includes(v.k) && v.p > 0 ? v.p : null, stats })}
        ${remoteOff || unav ? "" : this._lockRow("oven", unav)}
        <div class="stage">
          ${pill}
          <div class="og">
            ${ovenArt({ on: anyOn, done: !anyOn && [m.up?.k, m.lo?.k].includes("done"), lit: lightOn || door, open: door, late: m.doorLate, dual: m.dual, up: m.up, lo: m.lo, brand: c.oven_brand, disp: ovenDisp(), dark: !!h.themes?.darkMode })}
            <div class="fbox m" style="--c:var(--gh-heat)"><small>${esc(T.mode + where)}</small><button class="msel" data-opick aria-expanded="${pick}"${dis}>${hasMode ? `${ovenIcon(curMode)}<span>${esc(modeLabel(h, curMode))}</span>` : `<span>${esc(D.pick)}</span>`}${DI.chev}</button></div>
            <div class="fbox t" style="--c:var(--gh-heat)"><small>${esc(T.temp + where)}</small><b class="${pset ? "pend" : ""}">${setV != null ? `${setV}°` : "—"}</b><div class="pm"><button data-step="set" data-d="-5" aria-label="${esc(T.temp)} −5 °C"${dis}>−</button><button data-step="set" data-d="5" aria-label="${esc(T.temp)} +5 °C"${dis}>+</button></div></div>
            ${light ? `<div class="fbox l" style="--c:var(--gh-heat)"><small>${esc(D.light)}</small><button class="tgl" role="switch" data-act="light" aria-checked="${lightOn}" aria-label="${esc(D.light)}"${pl || unav ? " disabled" : ""}><i></i></button>${lightBusy ? `<span class="nt">${esc(lightBusy)}</span>` : ""}</div>` : ""}
            ${timerBox}
          </div>
          ${pick && opts.length ? `<div class="grid4 hs" data-row="om" style="--c:var(--gh-heat)">${opts.map((o) => `<button data-mode="${esc(o)}" aria-pressed="${o === curMode}">${ovenIcon(o)}<span>${esc(modeLabel(h, o))}</span></button>`).join("")}</div>` : ""}
          ${mainBtn}
          ${!v.on && !hasMode && !dis ? `<div class="note">${esc(D.needMode)}</div>` : ""}
        </div>
        ${this._err ? `<div class="warnrow red">${DI.warn}${esc(this._err)}</div>` : ""}
        <div class="sec"><h3>${esc(D.today)}</h3><div class="dl">
          ${!oh ? this._li("history", "var(--gh-heat)", D.lastCook, "…", "") : lastRun ? this._li("history", "var(--gh-heat)", D.lastCook, [this._when(lastRun.at), [lastRun.mode ? modeLabel(h, lastRun.mode) : "", lastRun.set != null ? `${Math.round(Number(lastRun.set))}°` : ""].filter(Boolean).join(" ")].filter(Boolean).join(" · "), `<span class="val">${esc(T.min(Math.max(1, Math.round((lastRun.end - lastRun.at) / 60000))))}</span>`) : this._li("history", "var(--gh-heat)", D.noCook, "", "")}
        </div></div>
        ${sound ? `<div class="sec"><h3>${esc(D.oven)}</h3><div class="dl">${this._li("sound", "var(--gh-blue)", D.sounds, "", this._sw(ids.sound, unav || remoteOff || olocked))}</div></div>` : ""}
      </div>`;
    }

    static getConfigForm() {
      const base = GlassAppliancesCard.getConfigForm();
      return { ...base, schema: [...base.schema.filter((s) => s.name !== "min_height"), { name: "default_tab", selector: { select: { options: ["fridge", "washer", "robot", "oven"] } } }, { name: "oven_brand", selector: { text: {} } }, { name: "fridge_brand", selector: { text: {} } }, { name: "fridge_dispenser", selector: { boolean: {} } }, { name: "washer_brand", selector: { text: {} } }] };
    }
  }
  Object.assign(LABELS, { default_tab: "Scheda all'apertura / Tab shown first", oven_brand: "Scritta sul vetro del forno / Oven glass label", fridge_brand: "Scritta sulla porta del frigo / Fridge door label", fridge_dispenser: "Frigo con dispenser d'acqua / Fridge water dispenser", washer_brand: "Scritta sulla lavatrice / Washer label", robot_card: "Card del robot (YAML) / Robot card" });
  if (!customElements.get(DTAG)) customElements.define(DTAG, GlassApplianceDetailCard);
  window.customCards.push({ type: DTAG, name: "Glass Appliance Detail Card", description: "Detailed appliance page: pill tabs and one big card per appliance (fridge, washer, oven; the robot uses its own card), same glass and controls as the appliances card.", preview: false });

  /* ================= glass-profile-card: la pagina di una persona (batterie, impegni, stampante 3D, server) ================= */
  const PTAG = "glass-profile-card";
  const PSTR = {
    it: { home: "A casa", away: "Fuori", nowhere: "Posizione sconosciuta", charging: "in carica", agenda: "Prossimi impegni", allday: "Tutto il giorno", now: "Adesso", today: "Oggi", tomorrow: "Domani",
      at: (d, t) => `${d} alle ${t}`, profile: "Il tuo profilo", todo: "Da fare", unav: "Non disponibile", cancel: "Annulla", printer: "Stampante 3D", server: "Server",
      st: { running: "In stampa", prepare: "In preparazione", init: "In preparazione", slicing: "In preparazione", pause: "In pausa", failed: "Ferma", finish: "Ferma", idle: "Ferma", offline: "Spenta", unavailable: "Non disponibile", unknown: "Non disponibile" },
      last: (n, ok) => `Ultima: ${n}, ${ok ? "finita" : "non finita"}`, ends: "Finisce", layer: (a, b) => `Strato ${a} di ${b}`, perr: "Errore di stampa",
      nozzle: "Ugello", bed: "Piatto", chamber: "Camera", hum: (v) => `Umidità ${v}%`, empty: "Vuoto", drying: "Asciugatura", of: (a, b) => `${a}° di ${b}°`, left: (x) => `ancora ${x}` },
    en: { home: "At home", away: "Away", nowhere: "Location unknown", charging: "charging", agenda: "Coming up", allday: "All day", now: "Now", today: "Today", tomorrow: "Tomorrow",
      at: (d, t) => `${d} at ${t}`, profile: "Your profile", todo: "To do", unav: "Unavailable", cancel: "Cancel", printer: "3D printer", server: "Server",
      st: { running: "Printing", prepare: "Preparing", init: "Preparing", slicing: "Preparing", pause: "Paused", failed: "Idle", finish: "Idle", idle: "Idle", offline: "Off", unavailable: "Unavailable", unknown: "Unavailable" },
      last: (n, ok) => `Last: ${n}, ${ok ? "finished" : "not finished"}`, ends: "Ends", layer: (a, b) => `Layer ${a} of ${b}`, perr: "Print error",
      nozzle: "Nozzle", bed: "Bed", chamber: "Chamber", hum: (v) => `Humidity ${v}%`, empty: "Empty", drying: "Drying", of: (a, b) => `${a}° of ${b}°`, left: (x) => `${x} left` },
  };
  const psvg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const PI = {
    phone: psvg('<rect x="6.5" y="2.5" width="11" height="19" rx="2.6"/><path d="M11 18.5h2"/>'),
    watch: psvg('<rect x="6.5" y="6.5" width="11" height="11" rx="3"/><path d="M9 6.5l.6-4h4.800l.6 4M9 17.5l.6 4h4.800l.6-4"/>'),
    todo: psvg('<path d="M4 6.5L5.5 8 8 5M4 13l1.500 1.500L8 11.500M4 19.500L5.500 21 8 18M12 6.500h8M12 13h8M12 19.500h8"/>'),
    rack: psvg('<rect x="3.5" y="4" width="17" height="6.5" rx="2"/><rect x="3.5" y="13.5" width="17" height="6.5" rx="2"/><path d="M7 7.25h.01M7 16.75h.01M11 7.25h6M11 16.75h6"/>'),
    drop: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.500C9 6.500 5.500 10.500 5.500 15a6.500 6.500 0 0 0 13 0C18.500 10.500 15 6.500 12 2.500z"/></svg>',
    /* stampante chiusa vista di fronte: schermo in alto a sinistra e pezzo sul piatto prendono il colore dello stato */
    /* sopra, se ci sono gli slot, il cambio filamento con le bobine del loro colore (null = vuoto) */
    printer: (sp) => `<svg viewBox="0 ${sp.length ? -21 : 0} 56 ${sp.length ? 87 : 66}" aria-hidden="true">${sp.length ? `<path fill="#23262e" stroke="#b9bdc6" stroke-width="1" d="M6 -5v-7.500a8 8 0 0 1 8-8h28a8 8 0 0 1 8 8V-5z"/>${sp.slice(0, 4).map((c, i) => { const x = 9.2 + i * 9.8; return c ? `<rect x="${x}" y="-16.500" width="8.200" height="12" rx="1.300" fill="#e3e5ea"/><rect x="${x + 1.5}" y="-15.500" width="5.200" height="11" fill="${c}"/>` : `<rect x="${x + .4}" y="-16.100" width="7.400" height="11" rx="1.300" fill="none" stroke="#8d929d" stroke-width=".8" opacity=".55"/>`; }).join("")}<path fill="#fff" opacity=".14" d="M14 -19h28a6 6 0 0 1 5.500 3.500h-39A6 6 0 0 1 14 -19z"/><path fill="#565a64" stroke="#b9bdc6" stroke-width="1" d="M5 -6.500h46V-1a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><rect x="23" y="-4" width="10" height="2" rx="1" fill="#15171c"/>` : ""}<path fill="#3a3d44" d="M8 62h8v3H8zM40 62h8v3h-8z"/><rect x="2" y="2" width="52" height="61" rx="5" fill="#b9bdc6"/><rect x="3.5" y="3.5" width="49" height="58" rx="3.8" fill="#565a64"/><rect x="6" y="6" width="19" height="9.5" rx="1.6" fill="#15171c"/><rect x="7.3" y="7.3" width="16.4" height="6.9" rx=".8" fill="currentColor" opacity=".85"/><path stroke="#3a3d44" stroke-width="1.2" stroke-linecap="round" d="M30 8.5h19M30 11h19M30 13.5h19"/><rect x="6" y="18" width="44" height="41" rx="2.4" fill="#1b1e25"/><path fill="#fff" opacity=".1" d="M8 20h40l-5 8H13z"/><rect x="8" y="27" width="40" height="2.4" rx="1.2" fill="#8d929d"/><path fill="#e3e5ea" d="M22.5 23.5h11a1.5 1.5 0 0 1 1.5 1.5v8.5h-4.5L28 37l-2.500-3.500H21V25a1.500 1.500 0 0 1 1.500-1.500z"/><path fill="currentColor" d="M20 38.500h16V50H20z"/><path fill="#000" opacity=".18" d="M20 42h16v1H20zM20 46h16v1H20z"/><rect x="11" y="50" width="34" height="2.800" rx="1" fill="#a7772f"/><path fill="#fff" opacity=".07" d="M34 18h10L26 59H16z"/><rect x="46.800" y="34" width="1.600" height="10" rx=".8" fill="#b9bdc6"/></svg>`,
  };
  const picon = (n, d) => (PI[n || d] ? PI[n || d] : `<ha-icon icon="${esc(n)}"></ha-icon>`);
  const PCSS = `
:host{display:block;font-family:var(--ha-font-family-body,-apple-system,system-ui,sans-serif)}
.pg{--fg:#f5f5f7;--mut:rgba(245,245,247,.66);--panel:rgba(255,255,255,.08);--line:rgba(255,255,255,.16);--chip:rgba(127,127,140,.18);--track:rgba(245,245,247,.16);--halo:rgba(0,0,0,.5);--rim:rgba(255,255,255,.5);
  --ok:#8fd18a;--blue:#7fb2ff;--heat:#f3a76a;--red:#ff7a75;display:grid;grid-template-columns:minmax(0,1fr);gap:12px;color:var(--fg);font-size:15px;line-height:1.35}
.pg[data-scheme="light"]{--fg:#16181d;--mut:rgba(22,24,29,.62);--panel:rgba(255,255,255,.45);--line:rgba(255,255,255,.75);--track:rgba(22,24,29,.13);--halo:rgba(255,255,255,.8);--rim:#fff;--ok:#3f9b3a;--blue:#2f72d9;--heat:#d9772f;--red:#e53935}
.pg *{box-sizing:border-box;min-width:0}
button{font:inherit;color:inherit;border:0;background:none;padding:0;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}
button:focus-visible{outline:2px solid var(--blue);outline-offset:2px}
.hd h2{margin:0;font-size:27px;font-weight:700;letter-spacing:-.02em;line-height:1.12}
.hd p{margin:4px 0 0;font-size:14.5px;color:var(--mut)}
@media(min-width:768px){.hd.phone{display:none}}
.card{display:block;width:100%;background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:14px;backdrop-filter:blur(22px) saturate(180%);-webkit-backdrop-filter:blur(22px) saturate(180%);transition:transform .12s}
button.card:active{transform:scale(.985)}.facts>button:active,.ams>button:active,.dry:active,.pr:active{opacity:.6}
.who{display:flex;align-items:center;gap:16px}
.av{width:72px;height:72px;margin:6px;flex:none;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:27px;font-weight:600;background:linear-gradient(135deg,#6b8cff,#8b5cf6) center/cover;box-shadow:0 0 0 3px var(--halo),0 0 0 6px var(--k)}
.bats{flex:1;display:grid;gap:9px}.bats>b{font-size:19px}
.bat{display:grid;grid-template-columns:20px minmax(0,1fr) auto;gap:4px 8px;align-items:center;font-size:13.5px;font-weight:600}
.bat svg{width:19px;height:19px;color:var(--mut)}.bat ha-icon{--mdc-icon-size:19px;color:var(--mut)}
.bat small{font-size:12.5px;font-weight:500;color:var(--mut)}.bat em{font-style:normal;font-variant-numeric:tabular-nums}
.bar{display:block;grid-column:1/-1;height:6px;border-radius:3px;background:var(--track);overflow:hidden}.bar i{display:block;height:100%;border-radius:3px;background:var(--k)}
h3{margin:4px 2px -5px;font-size:13px;font-weight:600;color:var(--mut)}
.list{padding:2px 14px}.li{display:flex;align-items:center;gap:12px;padding:11px 0}.li+.li{border-top:1px solid var(--track)}
.li .x{flex:1}.li .x b{display:block;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.li small{display:block;color:var(--mut);font-size:13px}
.day{width:38px;flex:none;text-align:center;font-size:13px;color:var(--mut);line-height:1.1}.day b{display:block;font-size:21px;font-weight:400;color:var(--fg)}
.dot{width:4px;height:32px;border-radius:2px;background:var(--k);flex:none}
.ic{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;flex:none;color:var(--k);background:color-mix(in srgb,var(--k) 16%,transparent)}.ic svg{width:20px;height:20px}.ic ha-icon{--mdc-icon-size:20px}
.row{display:flex;align-items:center;gap:12px;width:100%;min-height:44px}.row .t{flex:1}.row .t b{display:block;font-weight:600}.row small{display:block;color:var(--mut);font-size:13px}
.num{font-weight:600;color:var(--mut)}
.tg{width:46px;height:28px;border-radius:14px;background:var(--chip);position:relative;flex:none;transition:background .2s}.tg i{position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25)}
.tg.on{background:var(--ok)}.tg.on i{left:21px}.tg.busy{background:var(--heat)}
.busyic{animation:pblink 1.2s ease-in-out infinite}@keyframes pblink{50%{opacity:.35}}
.ask{margin-top:12px;padding-top:12px;border-top:1px solid var(--track);display:grid;gap:10px}.ask p{margin:0;font-size:13px;color:var(--mut)}
.acts{display:flex;gap:8px}.acts button{flex:1;min-height:44px;border-radius:14px;text-align:center;font-size:14px;line-height:1.15;font-weight:700;color:var(--k);background:color-mix(in srgb,var(--k) 17%,transparent);padding:4px}
.facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:12px}.facts>*{background:var(--chip);border-radius:12px;padding:7px 9px}.facts small{display:block;font-size:12px;color:var(--mut)}.facts b{font-size:14px;font-variant-numeric:tabular-nums;white-space:nowrap}
.pr{display:flex;width:100%;gap:14px;align-items:center}.th{width:76px;height:76px;border-radius:16px;background:var(--chip);display:grid;place-items:center;color:var(--k);flex:none;overflow:hidden}.th svg{width:64px;height:70px}.th img{width:100%;height:100%;object-fit:contain}
.pr .t{flex:1}.pr .t b{display:block;font-size:17px}.pr .t small{color:var(--mut);font-size:13px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pr .t small.wrap{white-space:normal}.pr .bar{margin-top:9px}
.pct{font-size:28px;font-weight:300;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ams{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-top:6px}.ams>button{display:flex;flex-direction:column;align-items:center;background:var(--chip);border-radius:12px;padding:8px 4px;text-align:center;font-size:12.5px;font-weight:600}
.ams i{display:block;width:22px;height:22px;border-radius:50%;margin:0 auto 4px;background:var(--f);border:2px solid var(--rim)}.ams .v{color:var(--mut);font-weight:500}.ams .v i{background:none;border:2px dashed var(--mut)}.ams .u{box-shadow:inset 0 0 0 1.5px var(--ok)}.ams small{display:block;color:var(--mut);font-weight:500;font-size:12px}
.hum{display:flex;align-items:center;gap:3px}.hum svg{width:14px;height:14px;flex:none;color:var(--blue)}
.dry{--k:var(--heat);display:grid;width:100%;grid-template-columns:auto minmax(0,1fr);gap:6px 10px;align-items:baseline;margin-top:6px;padding:8px 10px;border-radius:12px;background:color-mix(in srgb,var(--k) 16%,transparent)}.dry b{font-size:14px;font-weight:600}.dry small{font-size:12.5px;color:var(--mut);text-align:right}
.pg .card small.bad{color:var(--red);font-weight:600}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
`;
  const PBAD = ["unavailable", "unknown", ""];

  class GlassProfileCard extends HTMLElement {
    setConfig(config) {
      if (!config || !config.person) throw new Error("person is required");
      const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
      const obj = (v) => list(v).map((x) => (typeof x === "string" ? { entity: x } : x));
      this._config = { days: 7, max_events: 3, ...config, batteries: obj(config.batteries), calendars: obj(config.calendars), services: obj(config.services) };
      if (!this.shadowRoot) {
        this.attachShadow({ mode: "open" });
        this.shadowRoot.addEventListener("click", (e) => this._click(e));
      }
      this._open = null;
      this._events = null;
      this._calKey = this._html = "";
      this._seen = null;
      this._render();
    }
    set hass(h) { this._hass = h; this._render(); }
    getCardSize() { return 8; }
    getGridOptions() { return { columns: "full", rows: "auto" }; }
    connectedCallback() {
      clearInterval(this._tick);
      /* ogni minuto: gli impegni finiti spariscono, «domani» diventa «oggi» */
      this._tick = setInterval(() => { this._seen = null; this._render(); }, 60000);
      /* cambiando vista le conferme aperte si chiudono */
      this._onNav = this._onNav || (() => { if (this._open) { this._open = null; this._seen = null; this._render(); } });
      ["location-changed", "popstate"].forEach((ev) => window.addEventListener(ev, this._onNav));
    }
    disconnectedCallback() {
      clearInterval(this._tick);
      this._open = null; this._seen = null;
      ["location-changed", "popstate"].forEach((ev) => window.removeEventListener(ev, this._onNav));
    }

    _t() { return PSTR[(this._hass?.locale?.language || this._hass?.language || "en").slice(0, 2)] || PSTR.en; }
    _lang() { return this._hass.locale?.language || this._hass.language || "it"; }
    _st(id) { return id ? this._hass.states[id] : undefined; }
    _val(id) { const s = this._st(id)?.state; return s == null || PBAD.includes(s) ? null : s; }
    _ids() {
      const c = this._config, out = [c.person, c.todo?.entity];
      c.batteries.forEach((b) => out.push(b.entity, b.state_entity));
      c.calendars.forEach((x) => out.push(x.entity));
      c.services.forEach((x) => out.push(x.entity, x.switch_entity));
      if (c.server) out.push(c.server.status_entity, c.server.problem_entity, ...(c.server.facts || []).map((f) => f.entity));
      if (c.printer) Object.entries(c.printer).forEach(([k, v]) => { if (k.endsWith("_entity")) out.push(v); else if (k === "slots") out.push(...v); });
      return out.filter(Boolean);
    }

    /* ---------- impegni ---------- */
    _loadEvents() {
      const h = this._hass, c = this._config, cals = c.calendars.filter((x) => h.states[x.entity]);
      if (!cals.length) { this._events = []; return; }
      const key = cals.map((x) => { const s = h.states[x.entity]; return `${x.entity}:${s.state}:${s.attributes.start_time || ""}:${s.attributes.message || ""}`; }).join("|") + Math.floor(Date.now() / 600000);
      if (key === this._calKey) return;
      this._calKey = key;
      const days = Number(c.days) || 7, limit = Date.now() + days * 864e5;
      /* la lettura richiede un attimo: intanto si mostrano gli impegni già letti (anche dalla Home) o, per i calendari
         che non ne hanno, il prossimo scritto negli attributi: la pagina nasce già dell'altezza giusta */
      if (!this._events?.length) {
        const saved = savedCal(h);
        this._events = cals.flatMap((x) => {
          const a = h.states[x.entity].attributes, cut = (v) => (a.all_day ? String(v).slice(0, 10) : v);
          const old = this._parse((Array.isArray(saved[x.entity]) ? saved[x.entity] : []).map((e) => ({ ...e, cal: x })));
          const list = old.length || !a.start_time ? old : this._parse([{ summary: a.message, start: cut(a.start_time), end: cut(a.end_time), cal: x }]);
          return list.filter((e) => e.s < limit);
        });
      }
      /* se la lettura non riesce restano quelli già mostrati */
      h.callWS({ type: "call_service", domain: "calendar", service: "get_events", target: { entity_id: cals.map((x) => x.entity) }, service_data: { duration: { days } }, return_response: true })
        .then((r) => {
          const resp = r?.response || {};
          keepCal(h, resp);
          if (key !== this._calKey) return;
          this._events = cals.flatMap((x) => (resp[x.entity]?.events || []).map((e) => ({ summary: e.summary, start: e.start, end: e.end, cal: x })));
          this._seen = null; this._render();
        })
        .catch(() => {});
    }
    _agenda() { return this._parse(this._events || []); }
    _parse(list) {
      const parse = (v) => (String(v).length <= 10 ? new Date(`${v}T00:00:00`) : new Date(String(v).replace(" ", "T")));
      const now = Date.now();
      return list.map((x) => ({ ...x, s: parse(x.start), e: parse(x.end || x.start), all: String(x.start).length <= 10 }))
        .filter((x) => !isNaN(x.s) && x.e.getTime() > now).sort((a, b) => a.s - b.s);
    }
    _hour(d) { return d.toLocaleTimeString(this._lang(), { hour: "numeric", minute: "2-digit" }); }
    _dayName(d) {
      const t = this._t(), n = new Date(), k = (x, p = 0) => new Date(x.getFullYear(), x.getMonth(), x.getDate() + p).getTime();
      if (k(d) === k(n)) return t.today;
      if (k(d) === k(n, 1)) return t.tomorrow;
      const w = d.toLocaleDateString(this._lang(), { weekday: "long" });
      return w[0].toUpperCase() + w.slice(1);
    }
    _subtitle(ev) {
      const t = this._t(), x = ev[0];
      if (!x) return this._config.subtitle || t.profile;
      const when = x.all ? this._dayName(x.s < new Date() ? new Date() : x.s) : x.s <= new Date() ? t.now : t.at(this._dayName(x.s), this._hour(x.s));
      return `${when}: ${x.summary || ""}`;
    }

    /* ---------- riquadri ---------- */
    _who() {
      const c = this._config, t = this._t(), p = this._st(c.person), s = p?.state;
      const where = !p || PBAD.includes(s) ? t.nowhere : s === "home" ? t.home : s === "not_home" ? t.away : s;
      const pic = p?.attributes.entity_picture, name = c.title || p?.attributes.friendly_name || "";
      const bats = c.batteries.map((b) => {
        const v = num(this._hass, b.entity);
        const chg = /^(charging|on)$/i.test(this._st(b.state_entity)?.state || "");
        return `<span class="bat" style="--k:var(--${v != null && v <= 20 && !chg ? "red" : "ok"})">${picon(b.icon, "phone")}<span>${esc(b.name || this._st(b.entity)?.attributes.friendly_name || "")}${chg ? ` <small>${t.charging}</small>` : ""}</span><em>${v == null ? "–" : `${Math.round(v)}%`}</em><span class="bar"><i style="width:${v == null ? 0 : Math.min(100, Math.max(0, v))}%"></i></span></span>`;
      }).join("");
      return `<button class="card who" data-a="person"><span class="av" style="--k:${s === "home" ? "var(--ok)" : "var(--mut)"};${pic ? `background-image:url('${esc(String(pic).replace(/'/g, "%27"))}')` : ""}">${pic ? "" : esc(name.slice(0, 1))}</span><span class="bats"><b>${esc(where)}</b>${bats}</span></button>`;
    }
    _agendaHtml(ev) {
      const t = this._t(), c = this._config;
      if (!ev.length) return "";
      const rows = ev.slice(0, Number(c.max_events) || 3).map((x) => {
        const d = x.s < new Date() ? new Date() : x.s;
        const cal = x.cal.name || this._st(x.cal.entity)?.attributes.friendly_name || "";
        return `<span class="li"><span class="day">${esc(d.toLocaleDateString(this._lang(), { weekday: "short" }))}<b>${d.getDate()}</b></span><span class="dot" style="--k:${esc(x.cal.color || "var(--blue)")}"></span><span class="x"><b>${esc(x.summary)}</b><small>${esc([x.all ? t.allday : x.s <= new Date() ? t.now : this._hour(x.s), cal].filter(Boolean).join(", "))}</small></span></span>`;
      }).join("");
      return `<h3>${t.agenda}</h3><button class="card list" data-a="calendar">${rows}</button>`;
    }
    _todo() {
      const d = this._config.todo, t = this._t();
      if (!d?.entity) return "";
      return `<button class="card" data-a="todo"><span class="row"><span class="ic" style="--k:var(--blue)">${PI.todo}</span><span class="t"><b>${esc(d.name || t.todo)}</b>${d.subtitle ? `<small>${esc(d.subtitle)}</small>` : ""}</span><span class="num">${esc(this._val(d.entity) ?? "–")}</span></span></button>`;
    }
    _more(id) { return ` data-a="info" data-e="${esc(id)}"`; }
    _fact(n, v, id) { const g = id ? "button" : "span"; return `<${g}${id ? this._more(id) : ""}><small>${esc(n)}</small><b>${esc(v)}</b></${g}>`; }
    /* l'immagine si mostra solo dopo averla caricata davvero: l'entità può esserci e rispondere errore */
    _pic(url) {
      if (url !== this._picWant) {
        this._picWant = url;
        if (!url) this._picOk = "";
        else {
          const im = new Image(), done = (ok) => { if (this._picWant !== url) return; this._picOk = ok ? url : ""; this._seen = null; this._render(); };
          im.onload = () => done(true); im.onerror = () => done(false);
          im.src = url;
        }
      }
      return this._picOk || "";
    }
    _printer() {
      const p = this._config.printer, t = this._t();
      if (!p?.status_entity) return "";
      const raw = this._st(p.status_entity)?.state ?? "unavailable";
      const s = this._st(p.online_entity)?.state === "off" ? "offline" : raw;
      const gone = ["offline", ...PBAD].includes(s);
      const busy = ["running", "prepare", "init", "slicing", "pause"].includes(s);
      const bad = !gone && [p.error_entity, p.alert_entity].find((id) => this._st(id)?.state === "on");
      const k = bad ? "red" : s === "pause" ? "heat" : busy ? "ok" : "mut";
      const job = this._val(p.job_entity), pct = num(this._hass, p.progress_entity);
      const sub = [];
      if (bad) sub.push(`<small class="bad wrap">${esc(this._st(bad).attributes["1-Error"] || t.perr)}</small>`);
      if (busy && job) sub.push(`<small>${esc(job)}</small>`);
      if (!busy && !gone && !bad && job) sub.push(`<small>${esc(s === "idle" ? job : t.last(job, s === "finish"))}</small>`);
      const end = new Date(this._val(p.end_entity) || NaN), la = num(this._hass, p.layer_entity), lb = num(this._hass, p.layers_entity);
      if (s === "running" && !bad && !isNaN(end)) sub.push(`<small>${esc(`${t.ends} ${t.at(this._dayName(end) === t.today ? "" : this._dayName(end).toLowerCase(), this._hour(end)).trim()}`)}</small>`);
      else if (busy && la != null && lb) sub.push(`<small>${esc(t.layer(la, lb))}</small>`);
      const img = this._pic((busy && this._val(p.image_entity) && this._st(p.image_entity).attributes.entity_picture) || "");
      const deg = (id) => { const v = gone ? null : num(this._hass, id); return v == null ? "–" : `${Math.round(v)}°`; };
      const hum = num(this._hass, p.humidity_entity);
      const facts = [p.nozzle_entity && this._fact(t.nozzle, deg(p.nozzle_entity), p.nozzle_entity), p.bed_entity && this._fact(t.bed, deg(p.bed_entity), p.bed_entity), p.chamber_entity && this._fact(t.chamber, deg(p.chamber_entity), p.chamber_entity), p.humidity_entity && `<button${this._more(p.humidity_entity)}><small>${esc(p.humidity_name || "AMS")}</small><b class="hum" aria-label="${hum == null ? "–" : esc(t.hum(Math.round(hum)))}">${PI.drop}${hum == null ? "–" : `${Math.round(hum)}%`}</b></button>`].filter(Boolean).join("");
      const spools = [];
      const slots = (p.slots || []).map((id) => {
        const x = this._st(id), a = x?.attributes || {}, none = !x || PBAD.includes(x.state) || a.empty;
        spools.push(none ? null : /^#[0-9a-f]{6}/i.test(a.color || "") ? a.color.slice(0, 7) : "#8d929d");
        if (none) return `<button class="v"${this._more(id)}><i></i>${x && a.empty ? t.empty : "–"}</button>`;
        const col = /^#[0-9a-f]{6}/i.test(a.color || "") ? a.color.slice(0, 7) : "transparent";
        /* senza etichetta RFID la bobina dà 0: vuol dire «non si sa» */
        return `<button class="${a.active ? "u" : ""}"${this._more(id)}><i style="--f:${col}"></i>${esc(a.type || x.state)}${a.remain > 0 ? `<small>${Math.round(a.remain)}%</small>` : ""}</button>`;
      }).join("");
      /* asciugatura del filamento: va avanti anche a stampante ferma */
      let dry = "";
      if (!gone && this._st(p.drying_entity)?.state === "on") {
        const hours = (id) => { const v = num(this._hass, id); return v == null ? null : /^min/i.test(this._st(id).attributes.unit_of_measurement || "") ? v / 60 : v; };
        const left = hours(p.drying_remaining_entity), all = hours(p.drying_total_entity), m = left == null ? null : Math.round(left * 60);
        const now = num(this._hass, p.drying_temperature_entity), to = num(this._hass, p.drying_target_entity);
        const temp = now == null ? "" : to ? t.of(Math.round(now), Math.round(to)) : `${Math.round(now)}°`;
        const time = !m ? "" : t.left(m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, "0")}` : ""}`);
        dry = `<button class="dry"${this._more(p.drying_remaining_entity || p.drying_entity)}><b>${esc([t.drying, this._val(p.drying_filament_entity)].filter(Boolean).join(" "))}</b><small>${esc([temp, time].filter(Boolean).join(", "))}</small>${left != null && all ? `<span class="bar"><i style="width:${Math.min(100, Math.max(0, (1 - left / all) * 100))}%"></i></span>` : ""}</button>`;
      }
      const showP = busy && pct != null;
      return `<h3>${esc(p.name || t.printer)}</h3><div class="card"><button class="pr" data-a="printer"><span class="th" style="--k:var(--${k})">${img ? `<img src="${esc(img)}" alt="">` : PI.printer(spools)}</span><span class="t"><b>${esc(t.st[s] || s)}</b>${sub.join("")}${showP ? `<span class="bar" style="--k:var(--${k})"><i style="width:${pct}%"></i></span>` : ""}</span>${showP ? `<span class="pct">${Math.round(pct)}%</span>` : ""}</button>${facts ? `<span class="facts">${facts}</span>` : ""}${dry}${slots ? `<span class="ams">${slots}</span>` : ""}</div>`;
    }
    _server() {
      const c = this._config, s = c.server, t = this._t();
      if (!s && !c.services.length) return "";
      let out = `<h3>${esc(c.server_title || t.server)}</h3>`;
      if (s) {
        const bad = this._st(s.problem_entity)?.state === "on", txt = this._val(s.status_entity);
        const facts = (s.facts || []).map((f) => { const v = num(this._hass, f.entity), u = f.unit ?? this._st(f.entity)?.attributes.unit_of_measurement ?? ""; return this._fact(f.name || "", v == null ? "–" : `${Math.round(v)}${u === "%" ? "" : " "}${u}`); }).join("");
        out += `<button class="card" data-a="server"><span class="row"><span class="ic" style="--k:var(--${bad ? "red" : txt ? "ok" : "mut"})">${picon(s.icon, "rack")}</span><span class="t"><b>${esc(s.name || t.server)}</b><small class="${bad ? "bad" : ""}">${esc(txt || t.unav)}</small></span><span class="num">›</span></span>${facts ? `<span class="facts">${facts}</span>` : ""}</button>`;
      }
      return out + c.services.map((x, i) => this._service(x, i)).join("");
    }
    _in(l, s) { return [].concat(l ?? []).includes(s); }
    _prompt(x) { const s = this._val(x.entity); return s && !this._in(x.busy_states, s) ? (x.prompts || []).find((p) => this._in(p.states, s)) : null; }
    _service(x, i) {
      const t = this._t(), s = this._val(x.entity), busy = this._in(x.busy_states, s), alert = this._in(x.alert_states, s);
      const on = x.switch_entity ? this._st(x.switch_entity)?.state === "on" : this._in(x.on_states ?? "on", s);
      const p = this._prompt(x), open = p && this._open?.i === i;
      const k = busy ? "heat" : alert ? "red" : this._in(x.on_states ?? "on", s) ? "ok" : "mut";
      const ask = open ? `<div class="ask">${p.text ? `<p>${esc(p.text)}</p>` : ""}<div class="acts">${(p.buttons || []).map((b, j) => `<button data-a="run" data-i="${i}" data-j="${j}" style="--k:${["ok", "red", "heat", "blue"].includes(b.color) ? `var(--${b.color})` : esc(b.color || "var(--blue)")}">${esc(b.name)}</button>`).join("")}<button data-a="ask" data-i="${i}" style="--k:var(--mut)">${t.cancel}</button></div></div>` : "";
      return `<div class="card"><button class="row" data-a="ask" data-i="${i}" aria-expanded="${!!open}"><span class="ic${busy ? " busyic" : ""}" style="--k:var(--${k})">${picon(x.icon, "rack")}</span><span class="t"><b>${esc(x.name || this._st(x.entity)?.attributes.friendly_name || "")}</b><small class="${alert ? "bad" : ""}">${esc(s ? s + (busy ? "…" : "") : t.unav)}</small></span><span class="tg${on ? " on" : ""}${busy ? " busy" : ""}"><i></i></span></button>${ask}</div>`;
    }

    _render() {
      const h = this._hass, c = this._config;
      if (!h || !c || !this.shadowRoot) return;
      const seen = [h.themes?.darkMode, h.locale?.language, ...this._ids().map((id) => h.states[id])];
      if (this._seen && this._seen.length === seen.length && seen.every((x, i) => x === this._seen[i])) return;
      this._seen = seen;
      this._loadEvents();
      /* se lo stato cambia con la conferma aperta, i pulsanti cambierebbero sotto il dito: si chiude */
      if (this._open && this._val(c.services[this._open.i]?.entity) !== this._open.s) this._open = null;
      const ev = this._agenda(), mt = Number(c.margin_top) || 0;
      const name = c.title || this._st(c.person)?.attributes.friendly_name || "";
      const html = `<style>${PCSS}${c.card_css ? String(c.card_css).replace(/<\/style/gi, "") : ""}${mt ? `@media(max-width:767px){.pg{margin-top:${mt}px}}` : ""}</style><div class="pg" data-scheme="${h.themes?.darkMode ? "dark" : "light"}">${c.show_title === false ? "" : `<div class="hd${c.title_phone_only ? " phone" : ""}"><h2>${esc(name)}</h2><p>${esc(this._subtitle(ev))}</p></div>`}${this._who()}${this._agendaHtml(ev)}${this._todo()}${this._printer()}${this._server()}</div>`;
      if (html === this._html) return;
      this._html = html;
      this.shadowRoot.innerHTML = html;
    }

    _click(e) {
      const el = e.target.closest?.("[data-a]"), c = this._config;
      if (!el) return;
      const { a, i, j } = el.dataset, info = { action: "more-info" };
      const haptic = (d) => this.dispatchEvent(new CustomEvent("haptic", { bubbles: true, composed: true, detail: d }));
      if (a === "info") return this._fire(el.dataset.e, info);
      if (a === "ask") {
        const n = Number(i), x = c.services[n];
        this._open = this._open?.i === n || !this._prompt(x) ? null : { i: n, s: this._val(x.entity) };
        haptic("light");
        this._seen = null; this._render();
        return;
      }
      if (a === "run") {
        const x = c.services[Number(i)], b = this._prompt(x)?.buttons?.[Number(j)];
        const ok = this._open?.s === this._val(x.entity);
        this._open = null; this._seen = null; this._render();
        if (b && ok) this._fire(x.entity, b.tap_action, "medium");
        return;
      }
      if (a === "person") this._fire(c.person, c.person_tap_action || info);
      if (a === "calendar") this._fire(c.calendars[0]?.entity, c.calendar_tap_action || info);
      if (a === "todo") this._fire(c.todo.entity, c.todo.tap_action || info);
      if (a === "printer") this._fire(c.printer.camera_entity || c.printer.status_entity, c.printer.tap_action || info);
      if (a === "server") this._fire(c.server.status_entity, c.server.tap_action || info);
    }
    _fire(entity, action, haptic = "light") {
      if (!action || action.action === "none") return;
      this.dispatchEvent(new CustomEvent("haptic", { bubbles: true, composed: true, detail: haptic }));
      this.dispatchEvent(new CustomEvent("hass-action", { bubbles: true, composed: true, detail: { config: { entity, tap_action: action }, action: "tap" } }));
    }

    static getConfigForm() {
      return {
        schema: [
          { name: "person", required: true, selector: { entity: { domain: "person" } } },
          { name: "title", selector: { text: {} } },
          { name: "margin_top", selector: { number: { min: -80, max: 40, step: 1, unit_of_measurement: "px", mode: "box" } } },
          { name: "max_events", selector: { number: { min: 1, max: 10, step: 1, mode: "box" } } },
          ...["batteries", "calendars", "todo", "printer", "server", "services"].map((name) => ({ name, selector: { object: {} } })),
        ],
        computeLabel: (s) => LABELS[s.name] || s.name,
      };
    }
    static getStubConfig(h) { return { person: Object.keys(h?.states || {}).find((id) => id.startsWith("person.")) || "person.me" }; }
  }
  Object.assign(LABELS, { person: "Persona / Person", max_events: "Impegni mostrati / Events shown", batteries: "Batterie / Batteries", calendars: "Calendari / Calendars", todo: "Lista da fare / To-do list", printer: "Stampante 3D / 3D printer", server: "Server", services: "Servizi con conferma / Services with confirmation" });
  if (!customElements.get(PTAG)) customElements.define(PTAG, GlassProfileCard);
  window.customCards.push({ type: PTAG, name: "Glass Profile Card", description: "A person's page: photo, device batteries, next events, to-do count, 3D printer and servers.", preview: false });

  /* ================= glass-lights-on-card: le luci accese, dalla più recente =================
     Si disegna subito, insieme al resto del pop-up: le card calcolate (auto-entities) arrivano un attimo dopo
     e spingono giù tutto quello che hanno sotto. */
  const LTAG = "glass-lights-on-card";
  const LSTR = {
    it: { now: "Accesa ora", min: (m) => `Accesa da ${m} min`, hour: (h, m) => `Accesa da ${h} h${m ? ` ${String(m).padStart(2, "0")}` : ""}` },
    en: { now: "Just turned on", min: (m) => `On for ${m} min`, hour: (h, m) => `On for ${h} h${m ? ` ${String(m).padStart(2, "0")}` : ""}` },
  };
  const LCSS = `
:host{display:block}:host([hidden]){display:none}
.g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--grid-card-gap,8px)}
ha-card{display:grid;grid-template-columns:36px minmax(0,1fr);column-gap:8px;align-items:center;padding:10px;box-sizing:border-box;height:100%;cursor:pointer;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:manipulation}
.ic{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:rgba(253,216,53,.2);color:var(--yellow,#fdd835);--mdc-icon-size:18px}
b,small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
b{font-size:13px;font-weight:600;line-height:18px;color:var(--primary-text-color)}
small{font-size:11px;font-weight:500;line-height:16px;color:var(--secondary-text-color)}
small.late{color:#ef6c00}
`;
  class GlassLightsOnCard extends HTMLElement {
    constructor() { super(); this.connectedWhileHidden = true; }
    setConfig(config) {
      if (!config || !(config.group || config.entities)) throw new Error("group or entities is required");
      this._config = { exclude: [], late_minutes: {}, ...config };
      if (!this.shadowRoot) this.attachShadow({ mode: "open" });
      this._sig = null;
      this._render();
    }
    set hass(h) { this._hass = h; this._render(); }
    getCardSize() { return 2; }
    getGridOptions() { return { columns: 12, rows: "auto" }; }
    connectedCallback() { clearInterval(this._tick); this._tick = setInterval(() => this._render(), 15000); this._render(); }
    disconnectedCallback() { clearInterval(this._tick); }

    _render() {
      const h = this._hass, c = this._config;
      if (!h || !c || !this.shadowRoot) return;
      const t = LSTR[(h.locale?.language || h.language || "en").slice(0, 2)] || LSTR.en;
      const on = [].concat(c.entities || h.states[c.group]?.attributes.entity_id || []).filter((id) => !c.exclude.includes(id) && h.states[id]?.state === "on")
        .map((id) => ({ id, s: h.states[id], at: Date.parse(h.states[id].last_changed) })).sort((a, b) => b.at - a.at);
      const html = on.map(({ id, s, at }) => {
        const m = Math.max(0, Math.floor((Date.now() - at) / 60000)), late = c.late_minutes[id] && m >= c.late_minutes[id];
        return `<ha-card data-id="${esc(id)}" role="button" tabindex="0"><span class="ic"><ha-state-icon></ha-state-icon></span><span><b>${esc(s.attributes.friendly_name || id)}</b><small class="${late ? "late" : ""}">${m < 1 ? t.now : m < 60 ? t.min(m) : t.hour(Math.floor(m / 60), m % 60)}</small></span></ha-card>`;
      }).join("");
      if (html !== this._sig) {
        this._sig = html;
        this.shadowRoot.innerHTML = `<style>${LCSS}</style><div class="g">${html}</div>`;
        this.shadowRoot.querySelectorAll("ha-card").forEach((el) => this._wire(el));
      }
      this.shadowRoot.querySelectorAll("ha-card").forEach((el) => { const i = el.querySelector("ha-state-icon"); i.hass = h; i.stateObj = h.states[el.dataset.id]; });
      if (this.hidden !== !on.length) {
        this.hidden = !on.length;
        this.dispatchEvent(new CustomEvent("card-visibility-changed", { bubbles: true, composed: true, detail: { value: !this.hidden } }));
      }
    }
    _wire(el) {
      const entity = el.dataset.id;
      const fire = (kind) => {
        this.dispatchEvent(new CustomEvent("haptic", { bubbles: true, composed: true, detail: kind === "hold" ? "heavy" : "light" }));
        this.dispatchEvent(new CustomEvent("hass-action", { bubbles: true, composed: true, detail: { config: { entity, tap_action: { action: "toggle" }, hold_action: { action: "more-info" } }, action: kind } }));
      };
      let timer = null, held = false;
      const stop = () => { clearTimeout(timer); timer = null; };
      el.addEventListener("pointerdown", () => { held = false; stop(); timer = setTimeout(() => { held = true; fire("hold"); }, HOLD_MS); });
      /* lo scorrimento del pop-up manda pointercancel: niente pressione lunga per sbaglio */
      ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => el.addEventListener(ev, stop));
      el.addEventListener("click", () => { if (!held) fire("tap"); held = false; });
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fire("tap"); } });
      el.addEventListener("contextmenu", (e) => e.preventDefault());
    }
    static getConfigForm() {
      return { schema: [{ name: "group", selector: { entity: { domain: ["light", "group"] } } }, { name: "exclude", selector: { entity: { multiple: true } } }, { name: "late_minutes", selector: { object: {} } }], computeLabel: (s) => LABELS[s.name] || s.name };
    }
    static getStubConfig(h) { return { group: Object.keys(h?.states || {}).find((id) => id.startsWith("light.") && h.states[id].attributes.entity_id) || "light.all" }; }
  }
  Object.assign(LABELS, { group: "Gruppo di luci / Light group", exclude: "Luci escluse / Excluded lights", late_minutes: "Minuti dopo cui diventa arancione / Minutes before it turns orange" });
  if (!customElements.get(LTAG)) customElements.define(LTAG, GlassLightsOnCard);
  window.customCards.push({ type: LTAG, name: "Glass Lights On Card", description: "The lights that are on in a group, most recent first, drawn at once.", preview: false });

  console.info(`%c GLASS-HOME-CARD %c ${VERSION} `, "background:#7a5ae0;color:#fff;border-radius:3px 0 0 3px", "background:#eee;color:#333;border-radius:0 3px 3px 0");
})();
