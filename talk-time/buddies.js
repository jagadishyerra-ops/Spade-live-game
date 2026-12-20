// Talk Time buddies: soft line-art animal faces. Each kid picks one.
(() => {
  const S = 'stroke="#3d3a48" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  const eyes = (mood, lx, rx, y, r) => mood === 'sleepy'
    ? `<path d="M${lx - 6} ${y} q6 5 12 0M${rx - 6} ${y} q6 5 12 0" fill="none" ${S}/>`
    : `<circle cx="${lx}" cy="${y}" r="${r || 4.5}" fill="#3d3a48"/><circle cx="${rx}" cy="${y}" r="${r || 4.5}" fill="#3d3a48"/><circle cx="${lx + 1.6}" cy="${y - 1.6}" r="1.4" fill="#fff"/><circle cx="${rx + 1.6}" cy="${y - 1.6}" r="1.4" fill="#fff"/>`;
  const smile = (y) => `<path d="M53 ${y} q3.5 4 7 0 q3.5 4 7 0" fill="none" ${S}/>`;
  const cheeks = (y) => `<ellipse cx="38" cy="${y}" rx="6" ry="4" fill="#f4b3a8" opacity=".7"/><ellipse cx="82" cy="${y}" rx="6" ry="4" fill="#f4b3a8" opacity=".7"/>`;
  const B = {
    bear: {name:'Bear', tint:'#f6ead9', ring:'#e2c9a6', draw:m => `
      <circle cx="31" cy="34" r="14" fill="#d8b38c" ${S}/><circle cx="31" cy="34" r="6" fill="#f2dcc2"/>
      <circle cx="89" cy="34" r="14" fill="#d8b38c" ${S}/><circle cx="89" cy="34" r="6" fill="#f2dcc2"/>
      <circle cx="60" cy="65" r="38" fill="#d8b38c" ${S}/>
      <ellipse cx="60" cy="80" rx="17" ry="12" fill="#f2dcc2" ${S}/>
      <ellipse cx="60" cy="74" rx="5.5" ry="4" fill="#3d3a48"/>${eyes(m, 45, 75, 60)}${smile(80)}${cheeks(72)}`},
    bunny: {name:'Bunny', tint:'#fbecee', ring:'#ecc3c9', draw:m => `
      <ellipse cx="45" cy="28" rx="9" ry="24" fill="#f7f3ef" ${S}/><ellipse cx="45" cy="30" rx="4" ry="15" fill="#f6c9cf"/>
      <ellipse cx="75" cy="28" rx="9" ry="24" fill="#f7f3ef" ${S}/><ellipse cx="75" cy="30" rx="4" ry="15" fill="#f6c9cf"/>
      <circle cx="60" cy="72" r="34" fill="#f7f3ef" ${S}/>
      <path d="M56 79 h8 l-4 4z" fill="#ee9aa6" ${S}/>${eyes(m, 47, 73, 69, 4)}${smile(85)}${cheeks(80)}
      <path d="M30 80 h12M30 86 l12 -3M90 80 h-12M90 86 l-12 -3" fill="none" stroke="#3d3a48" stroke-width="2" stroke-linecap="round"/>`},
    fox: {name:'Fox', tint:'#fdebdf', ring:'#efbf9f', draw:m => `
      <path d="M24 22 L46 40 L30 56 Z" fill="#ee9a66" ${S}/><path d="M29 31 L40 41 L32 48 Z" fill="#fbe2cf"/>
      <path d="M96 22 L74 40 L90 56 Z" fill="#ee9a66" ${S}/><path d="M91 31 L80 41 L88 48 Z" fill="#fbe2cf"/>
      <path d="M22 56 Q26 32 60 34 Q94 32 98 56 Q96 86 60 100 Q24 86 22 56 Z" fill="#ee9a66" ${S}/>
      <path d="M28 66 Q40 64 52 78 Q56 92 60 98 Q64 92 68 78 Q80 64 92 66 Q88 88 60 100 Q32 88 28 66 Z" fill="#fff6ef"/>
      <ellipse cx="60" cy="83" rx="5.5" ry="4" fill="#3d3a48"/>${eyes(m, 44, 76, 62)}${smile(88)}`},
    cat: {name:'Cat', tint:'#e9f0ea', ring:'#bccfc1', draw:m => `
      <path d="M26 26 L44 40 L28 54 Z" fill="#b9cbbf" ${S}/><path d="M94 26 L76 40 L92 54 Z" fill="#b9cbbf" ${S}/>
      <circle cx="60" cy="68" r="36" fill="#b9cbbf" ${S}/>
      <path d="M52 38 l2 8M60 36 v9M68 38 l-2 8" fill="none" stroke="#8ea697" stroke-width="3" stroke-linecap="round"/>
      <path d="M56 77 h8 l-4 4z" fill="#ee9aa6" ${S}/>${eyes(m, 46, 74, 66)}${smile(84)}${cheeks(78)}
      <path d="M26 76 h14M27 84 l13 -3M94 76 h-14M93 84 l-13 -3" fill="none" stroke="#3d3a48" stroke-width="2" stroke-linecap="round"/>`},
    owl: {name:'Owl', tint:'#efeaf7', ring:'#cdbfe6', draw:m => `
      <path d="M30 30 L40 44 L26 48 Z" fill="#b6a5da" ${S}/><path d="M90 30 L80 44 L94 48 Z" fill="#b6a5da" ${S}/>
      <ellipse cx="60" cy="68" rx="36" ry="38" fill="#b6a5da" ${S}/>
      <ellipse cx="60" cy="86" rx="20" ry="16" fill="#e4dcf3"/>
      <circle cx="45" cy="60" r="13" fill="#fff" ${S}/><circle cx="75" cy="60" r="13" fill="#fff" ${S}/>
      ${m === 'sleepy' ? `<path d="M39 61 q6 5 12 0M69 61 q6 5 12 0" fill="none" ${S}/>` : `<circle cx="45" cy="61" r="5.5" fill="#3d3a48"/><circle cx="75" cy="61" r="5.5" fill="#3d3a48"/><circle cx="47" cy="59" r="1.6" fill="#fff"/><circle cx="77" cy="59" r="1.6" fill="#fff"/>`}
      <path d="M55 72 L65 72 L60 81 Z" fill="#f2c26b" ${S}/>`},
    panda: {name:'Panda', tint:'#eef0f3', ring:'#c9ced8', draw:m => `
      <circle cx="31" cy="34" r="13" fill="#4a4757" ${S}/><circle cx="89" cy="34" r="13" fill="#4a4757" ${S}/>
      <circle cx="60" cy="66" r="38" fill="#fbfbfa" ${S}/>
      <ellipse cx="45" cy="62" rx="10" ry="12" fill="#4a4757" transform="rotate(-20 45 62)"/><ellipse cx="75" cy="62" rx="10" ry="12" fill="#4a4757" transform="rotate(20 75 62)"/>
      ${m === 'sleepy' ? `<path d="M40 62 q5 4 10 0M70 62 q5 4 10 0" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>` : `<circle cx="46" cy="61" r="3.8" fill="#fff"/><circle cx="74" cy="61" r="3.8" fill="#fff"/><circle cx="46.5" cy="61.5" r="2" fill="#3d3a48"/><circle cx="74.5" cy="61.5" r="2" fill="#3d3a48"/>`}
      <ellipse cx="60" cy="76" rx="5.5" ry="4" fill="#3d3a48"/>${smile(82)}${cheeks(78)}`}
  };
  window.TT_BUDDIES = B;
  window.TT_BUDDY_ORDER = ['bear','bunny','fox','cat','owl','panda'];
  window.buddySVG = (id, mood, cls) => { const b = B[id] || B.bear; return `<svg class="${cls || 'buddy'}" viewBox="0 0 120 120" aria-hidden="true">${b.draw(mood || 'happy')}</svg>`; };
})();

// Line icons (24x24, stroke = currentColor) and pastel palettes for card types and interest areas.
(() => {
  const P = (d) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  window.TT_ICONS = {
    smile: P('<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01"/>'),
    cloud: P('<path d="M7 18a4 4 0 0 1-.6-8 5.5 5.5 0 0 1 10.7 1.2A3.5 3.5 0 0 1 17 18H7z"/><path d="M12 3v1M4.5 5.5l.7.7"/>'),
    heart: P('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'),
    book: P('<path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V19c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z"/><path d="M12 6v13.5"/>'),
    dice: P('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01"/>'),
    people: P('<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2A4.5 4.5 0 0 1 21 18.5"/>'),
    search: P('<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>'),
    bulb: P('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'),
    question: P('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 0 1 5 1c0 1.8-2.5 2-2.5 3.7M12 17h.01"/>'),
    star: P('<path d="m12 3 2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.5l-5.3 2.8 1.1-5.9L3.4 9.3l6-.8z"/>'),
    moon: P('<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'),
    flag: P('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
    paw: P('<circle cx="7" cy="9" r="1.8"/><circle cx="11" cy="6" r="1.8"/><circle cx="15.5" cy="7" r="1.8"/><circle cx="18" cy="11" r="1.8"/><path d="M8 17c0-3 2.2-5 4.5-5s4.5 2 4.5 5c0 1.8-1.5 2.5-4.5 2.5S8 18.8 8 17z"/>'),
    leaf: P('<path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19c3-4 6-6.5 9-8"/>'),
    rocket: P('<path d="M12 3c3 2 5 5.5 5 9.5L14.5 16h-5L7 12.5C7 8.5 9 5 12 3z"/><circle cx="12" cy="10" r="1.8"/><path d="M9.5 16 8 20l3-1.5M14.5 16l1.5 4-3-1.5"/>'),
    flask: P('<path d="M9 3h6M10 3v6L4.8 18a2 2 0 0 0 1.7 3h11a2 2 0 0 0 1.7-3L14 9V3"/><path d="M7.5 14h9"/>'),
    blocks: P('<rect x="3.5" y="12" width="8" height="8" rx="1.5"/><rect x="12.5" y="12" width="8" height="8" rx="1.5"/><rect x="8" y="3.5" width="8" height="8" rx="1.5"/>'),
    code: P('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'),
    palette: P('<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-1.5-1.3-1.8-1.3-3 0-1 .8-1.6 2-1.6H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>'),
    music: P('<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
    numbers: P('<path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16"/>'),
    globe: P('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>'),
    ball: P('<circle cx="12" cy="12" r="9"/><path d="m12 7 3.8 2.8-1.5 4.4H9.7L8.2 9.8z"/><path d="M12 3v4M20.5 9.5l-4.7.3M17.5 19.5l-3.2-5.3M6.5 19.5l3.2-5.3M3.5 9.5l4.7.3"/>')
  };
  const PAL = {
    blush:{bg:'#fbebe7', line:'#ecbcb1', ink:'#bf6b58'}, sage:{bg:'#e9f1eb', line:'#bad0c0', ink:'#5b8569'},
    butter:{bg:'#fdf3de', line:'#ecd194', ink:'#a97c1c'}, powder:{bg:'#eaeff8', line:'#b9c8e1', ink:'#5874a3'},
    lavender:{bg:'#f1ecf8', line:'#cdbfe7', ink:'#7a60b4'}
  };
  window.TT_PAL = PAL;
  window.TT_TYPE_LOOK = {
    warm:['butter','smile'], imag:['powder','cloud'], refl:['blush','heart'], story:['blush','book'], game:['butter','dice'],
    askp:['sage','people'], find:['sage','search'], teach:['powder','bulb'], wond:['lavender','question'], gold:['butter','star'],
    close:['powder','moon'], riddle:['lavender','question'], qcheck:['sage','flag'], wcheck:['lavender','question'], spark:['butter','star']
  };
  window.TT_DOM_LOOK = {
    animals:['sage','paw'], nature:['sage','leaf'], space:['powder','rocket'], science:['powder','flask'], building:['butter','blocks'],
    tech:['powder','code'], art:['blush','palette'], music:['lavender','music'], stories:['blush','book'], numbers:['butter','numbers'],
    people:['sage','globe'], sports:['butter','ball']
  };
})();
