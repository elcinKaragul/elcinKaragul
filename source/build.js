// Makes every image in ../assets. Run: npm i opentype.js && node build.js
const fs = require('fs'), path = require('path'), ot = require('opentype.js');
const fb = fs.readFileSync(path.join(__dirname, 'press-start-2p.ttf'));
const font = ot.parse(fb.buffer.slice(fb.byteOffset, fb.byteOffset + fb.length));
const OUT = path.join(__dirname, '..', 'assets');
const C = { night:'#0b0710', plum:'#140a1c', violet:'#5b2a86', crimson:'#b3123a', gold:'#d4a64a', moon:'#f3e9c6', ghost:'#c9b8ff', ink:'#2a160c' };

// text is drawn as shapes, so it looks the same everywhere
const tw = (s, z) => font.getAdvanceWidth(s, z);
function text(s, x, y, z, fill, anchor = 'start') {
  for (const ch of s) if (!font.charToGlyphIndex(ch)) throw Error('missing glyph ' + ch);
  if (anchor === 'middle') x -= tw(s, z) / 2;
  return `<path fill="${fill}" d="${font.getPath(s, x, y, z).toPathData(2)}"/>`;
}
function pix(rows, pal, x = 0, y = 0, s = 1) {
  const d = {};
  rows.forEach((r, j) => { for (let i = 0; i < r.length;) { let k = i; while (k < r.length && r[k] === r[i]) k++;
    if (pal[r[i]]) (d[r[i]] ??= []).push(`M${i} ${j}h${k - i}v1h${i - k}z`); i = k; } });
  return `<g transform="translate(${x} ${y}) scale(${s})" shape-rendering="crispEdges">${Object.entries(d).map(([c, p]) => `<path fill="${pal[c]}" d="${p.join('')}"/>`).join('')}</g>`;
}
const calm = '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';
const save = (n, w, h, label, body, css = '') => fs.writeFileSync(path.join(OUT, n + '.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}"><title>${label}</title>${css ? `<style>${css}${calm}</style>` : ''}${body}</svg>\n`);
const rect = (x, y, w, h, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;

const batUp = ['X...........X','XX...X.X...XX','XXX.XrXrX.XXX','XXXXXXXXXXXXX','.XXXX.X.XXXX.','..XX.....XX..','.............'];
const batDown = ['.....X.X.....','....XrXrX....','..XXXXXXXXX..','.XXXXXXXXXXX.','XXXX.XXX.XXXX','XX....X....XX','X...........X'];
const batHang = ['..X.X..','.XXXXX.','XXpXpXX','XXXXXXX','.XXXXX.','.XrXrX.','..X.X..'];
const hangPal = { X:'#4a2d6b', p:'#6b4496', r:'#ff2e55' };

function arch(x, y, w, h, frac, steps) {
  const L = [[0, 1]];
  for (let i = 0; i <= steps; i++) { const t = .5 * i / steps, v = frac * (1 - Math.sqrt(Math.max(0, 1 - (1 - t) ** 2)) / Math.sqrt(.75));
    L.push([t, v]); if (i < steps) L.push([.5 * (i + 1) / steps, v]); }
  const R = L.slice().reverse().map(([a, b]) => [1 - a, b]);
  return [...L, ...R].map(([a, b]) => `${(x + a * w).toFixed(1)},${(y + b * h).toFixed(1)}`).join(' ');
}

function castle() {
  const W = 160, H = 72, g = Array.from({ length: H }, () => Array(W).fill('.'));
  const set = (x, y, c) => { x = Math.round(x); if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };
  const R = (a, b, c, d, k = 'C') => { for (let x = a; x < b; x++) for (let y = c; y < d; y++) set(x, y, k); };
  const solid = (x, y) => x >= 0 && x < W && g[y][x] !== '.';
  for (let x = 0; x < W; x++) R(x, x + 1, Math.round(60 - 9 * Math.exp(-(((x - 80) / 42) ** 2)) + 1.6 * Math.sin(x * .9) + (x % 5 ? 0 : 1)), H, 'K');
  const tower = (x, w, top, sp) => { R(x, x + w, top, 62); const cx = x + w / 2;
    for (let i = 0; i < sp; i++) { const h = (w / 2 + 1) * (1 - i / sp); for (let q = Math.ceil(cx - h); q < Math.floor(cx + h); q++) set(q, top - 1 - i, 'C'); }
    set(Math.floor(cx), top - 1 - sp, 'C'); set(Math.floor(cx) - 1 + (w % 2), top - 1 - sp, 'C'); };
  R(18, 142, 46, 62); for (let x = 18; x < 142; x += 3) set(x, 45, 'C');
  tower(22, 8, 36, 13); tower(130, 8, 34, 15); tower(44, 10, 26, 17); tower(106, 10, 24, 19);
  R(58, 102, 30, 62); for (let x = 58; x < 102; x += 2) set(x, 29, 'C');
  tower(56, 5, 24, 9); tower(99, 5, 24, 9); tower(73, 14, 14, 13);
  [[25,40,'W'],[133,38,'L'],[47,30,'W'],[47,38,'L'],[109,28,'L'],[109,36,'W'],[62,36,'W'],[68,44,'L'],[90,36,'L'],[95,44,'W'],[62,48,'W'],[95,52,'L'],[78,18,'L']]
    .forEach(([x, y, c]) => { set(x + 1, y, c); R(x, x + 3, y + 1, y + 4, c); });
  for (let y = 23; y < 30; y++) for (let x = 76; x < 85; x++) { const d = Math.hypot(x - 80, y - 26.5); if (d < 3.2) set(x, y, d < 1.2 ? 'W' : (x + y) % 2 ? 'R' : 'V'); }
  R(76, 84, 52, 62, 'D'); R(77, 83, 51, 52, 'D'); R(78, 82, 50, 51, 'D'); R(79, 81, 49, 50, 'D'); for (let y = 52; y < 62; y += 2) R(76, 84, y, y + 1, 'P');
  const garg = ['X........','XX...XX..','XXX.XrXX.','.XXXXXXXX','..XXXXX..','..XX.XX..','.XXX.XXX.'];
  const st = (x0, yb, l) => garg.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && set(l ? x0 + 8 - i : x0 + i, yb - 6 + j, c === 'r' ? 'r' : 'G')));
  R(40, 44, 30, 31); st(36, 29, 1); R(116, 120, 28, 29); st(115, 27, 0); R(14, 18, 46, 47); st(10, 45, 1); R(142, 146, 46, 47); st(141, 45, 0); R(54, 58, 34, 35); st(50, 33, 1); R(102, 106, 34, 35); st(102, 33, 0);
  for (let y = 0; y < H; y++) for (let x = W - 1; x >= 0; x--) if ('CK'.includes(g[y][x]) && !solid(x + 1, y)) g[y][x] = g[y][x] === 'C' ? 'E' : 'k';
  return g.map(r => r.join(''));
}

// ---- banner ----
{ const W = 840, H = 510, b = 6, mr = [];
  for (let y = 0; y < 14; y++) { let s = ''; for (let x = 0; x < 14; x++) s += Math.hypot(x - 6.5, y - 6.5) < 6.6 ? ((x-4)**2+(y-5)**2 < 3 || (x-8)**2+(y-9)**2 < 2 || (x-9)**2+(y-4)**2 < 1.2 ? 'c' : 'M') : '.'; mr.push(s); }
  let stars = '', seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) stars += rect(Math.floor(rnd() * W), Math.floor(rnd() * 330), 2, 2, i % 3 ? '#fff' : C.ghost, `opacity="${(.25 + rnd() * .5).toFixed(2)}"`);
  const flock = [[3,13,0,120,85],[2,17,-6,165,125],[1.6,11,-3,250,215],[2.4,19,-12,95,150],[1.6,15,-9,300,265]];
  const bats = flock.map(([s], i) => `<g class="b b${i}"><g class="u">${pix(batUp, { X:'#6b4496', r:'#ff2e55' }, 0, 0, s)}</g><g class="d">${pix(batDown, { X:'#6b4496', r:'#ff2e55' }, 0, 0, s)}</g></g>`).join('');
  const css = flock.map(([s, t, d, a, c], i) => `.b${i}{animation:f${i} ${t}s linear ${d}s infinite}@keyframes f${i}{0%{transform:translate(-60px,${a}px)}25%{transform:translate(210px,${c}px)}50%{transform:translate(420px,${a}px)}75%{transform:translate(630px,${c}px)}100%{transform:translate(900px,${a}px)}}`).join('')
    + '.u{animation:u .36s steps(1) infinite}.d{opacity:0;animation:d .36s steps(1) infinite}@keyframes u{0%{opacity:1}50%{opacity:0}}@keyframes d{0%{opacity:0}50%{opacity:1}}.fl{opacity:0;animation:l 9s infinite}@keyframes l{0%,90%,92.5%,94.5%,100%{opacity:0}91%{opacity:.2}93.5%{opacity:.12}}';
  const T = 'ELCIN.EXE', S = 'GAME & FULL-STACK DEVELOPER', sw = tw(S, 14);
  save('banner', W, H, 'ELCIN.EXE, game and full-stack developer. A pixel art gothic castle at night with flying bats.',
    `<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${C.gold}"/><stop offset="1" stop-color="#8a6a2a"/></linearGradient><linearGradient id="s" x2="0" y2="1"><stop stop-color="#07040c"/><stop offset=".55" stop-color="#1a0b2e"/><stop offset="1" stop-color="#4a1440"/></linearGradient><radialGradient id="h"><stop stop-color="#5a2670" stop-opacity=".8"/><stop offset="1" stop-color="#5a2670" stop-opacity="0"/></radialGradient><radialGradient id="m"><stop offset=".45" stop-color="${C.moon}" stop-opacity=".45"/><stop offset="1" stop-color="${C.moon}" stop-opacity="0"/></radialGradient><linearGradient id="fg" x2="0" y2="1"><stop stop-color="#2a1236" stop-opacity="0"/><stop offset="1" stop-color="#2a1236" stop-opacity=".85"/></linearGradient><clipPath id="c"><polygon points="${arch(b, b, W-2*b, H-2*b, .42, 22)}"/></clipPath></defs>
<polygon points="${arch(0, 0, W, H, .42, 22)}" fill="url(#g)"/><g clip-path="url(#c)">${rect(0,0,W,H,'url(#s)')}<ellipse cx="420" cy="230" rx="380" ry="250" fill="url(#h)"/>${stars}<circle cx="773" cy="256" r="64" fill="url(#m)"/>${pix(mr, { M:C.moon, c:'#d9cba0' }, 740, 222, 4.8)}<rect class="fl" width="${W}" height="${H}" fill="${C.ghost}"/>${pix(castle(), { C:'#0b0712', K:'#08050c', E:'#4a3470', k:'#1d1426', G:'#2a2140', r:'#ff2e55', W:'#ffcf5a', L:'#ff3b3b', R:C.crimson, V:C.violet, D:'#1a0a10', P:'#3a2a2a' }, 0, 132, 5.25)}${rect(0,430,W,80,'url(#fg)')}${bats}${text(T,426,152,40,'#000','middle')}${text(T,423,149,40,C.crimson,'middle')}${text(T,420,146,40,C.moon,'middle')}${rect(420-sw/2-12,170,sw+24,30,'#07040c','opacity=".85"')}${text(S,420,193,14,C.ghost,'middle')}</g>`, css);
}

// ---- divider ----
{ const a = ['.....XX.....','....X..X....','...X....X...','..X......X..','..X......X..','.X........X.','.X........X.','X..........X','X..........X','XXXXXXXXXXXX'].map(r => r.repeat(23) + 'X'.repeat(0));
  const hb = [[150,0],[530,-1],[720,-2]].map(([x, d]) => `<g transform="translate(${x} 30)"><g class="w" style="animation-delay:${d}s">${pix(batHang, hangPal, 0, 0, 3)}</g></g>`).join('');
  save('divider', 840, 56, 'Row of gothic arches with small hanging bats', pix(a, { X:C.violet }, 6, 0, 3) + hb, '.w{transform-origin:10px 0;animation:w 3s ease-in-out infinite}@keyframes w{50%{transform:rotate(8deg)}}'); }

// ---- headings ----
for (const [n, t] of [['h-player','PLAYER 1'],['h-quest','CURRENT QUEST'],['h-done','COMPLETED QUESTS'],['h-spells','SPELLBOOK'],['h-relics','RELICS COLLECTED']])
  save(n, 840, 48, t, rect(0,0,840,48,C.plum) + rect(0,0,840,3,C.gold) + rect(0,45,840,3,C.gold) + pix(batUp, { X:C.gold, r:C.crimson }, 16, 15, 3) + text(t, 70, 34, 18, C.gold));

// ---- current quest ----
{ const chips = ['Unity 6','URP','C#','Pixel art','Mobile']; let x = 262, cs = '';
  for (const c of chips) { const w = tw(c, 11) + 18; cs += `<rect x="${x}" y="180" width="${w}" height="26" fill="none" stroke="${C.violet}" stroke-width="2"/>` + text(c, x + 9, 199, 11, C.ghost); x += w + 9; }
  save('quest', 840, 230, 'Secret project, work in progress. A mobile game is in the making. Unity 6, URP, C#, pixel art.',
   rect(0,0,840,230,C.gold) + rect(4,4,832,222,C.plum) + rect(20,20,220,190,'#000') + rect(24,24,212,182,'#221a3a') + `<polygon points="120,24 178,24 128,206 60,206" fill="${C.moon}" opacity=".16"/>` +
   `<g class="q">${text('?',138,150,72,C.crimson,'middle')}${text('?',134,146,72,C.moon,'middle')}</g>` + pix(batHang, hangPal, 48, 24, 4) + pix(batHang, hangPal, 196, 24, 3) +
   rect(262,22,214,26,C.gold) + text('WORK IN PROGRESS',272,41,12,C.plum) + text('??? SECRET PROJECT',264,88,24,C.crimson) + text('??? SECRET PROJECT',262,86,24,C.moon) +
   ['Something is stirring in the castle...','A mobile game is in the making.','More will be revealed soon.'].map((l, i) => text(l, 262, 114 + i * 22, 13, '#e6edf3')).join('') + cs,
   '.q{animation:q 2.4s ease-in-out infinite}@keyframes q{50%{opacity:.5}}'); }

// ---- spellbook ----
{ const ch = { L: [['I','GAMEPLAY ARCANA',['Unity 6 · URP','C#','three.js']],['II','WEB SORCERY',['JavaScript','TypeScript','React · Material UI','Node.js · Nest.js','ASP.NET Core · Blazor']],['III','ANCIENT TONGUES',['Java · C · Python','MySQL · SQL Server','Entity Framework']]],
              R: [['IV',"ARTIFICER'S TOOLS",['Git','Unity Version Control','Vite','VS Code']],['V','NOW STUDYING',['Mobile games','Pixel art · HD-2D']]] };
  const H = 548; let o = rect(0,0,840,H,C.gold) + rect(4,4,832,H-8,'#000') + rect(8,8,824,H-16,'#3a0f1e') + rect(20,20,390,H-40,'url(#p)') + rect(430,20,390,H-40,'url(#p)') + rect(410,20,20,H-40,'url(#sp)');
  for (const [k, X] of [['L',36],['R',446]]) { let y = 40; for (const [n, t, it] of ch[k]) { const v = n === 'V';
    o += rect(X,y,46,46,C.gold) + rect(X+3,y+3,40,40,v ? C.violet : C.crimson) + text(n, X+24, y+30, 12, C.moon, 'middle') + text(t, X+60, y+20, 14, '#5a0c22');
    it.forEach((l, i) => { const yy = y + 48 + i * 25; o += rect(X+61, yy-9, 5, 5, C.crimson) + text(l, X+74, yy, 13, C.ink); }); y += 48 + it.length * 25 + 14; } }
  // a small gold bat fills the empty corner of the page
  o += pix(batUp, { X:'#b08a4a', r:C.crimson }, 573, 400, 8) + `<polygon points="792,8 810,8 810,64 801,54 792,64" fill="${C.crimson}"/>`;
  save('spellbook', 840, H, 'Spellbook of skills. The same list is written as text below the image.', `<defs><radialGradient id="p"><stop stop-color="#f1e2b8"/><stop offset="1" stop-color="#d8bf86"/></radialGradient><linearGradient id="sp"><stop stop-color="#6b5226"/><stop offset=".5" stop-color="#2a1a08"/><stop offset="1" stop-color="#6b5226"/></linearGradient></defs>` + o); }

// ---- relics ----
{ const P = { y:'#ffcf5a', g:'#3fae5a', b:'#7a4a22', m:C.moon, r:'#ff4b5c', v:'#b58cff', k:'#0b0710', s:'#a9c4e8', w:'#ffffff' };
  const I = {
   tree:['.....y.....','....ggg....','...ggrgg...','....ggg....','...ggggg...','..gyggggg..','...ggggg...','..ggggrgg..','.ggyggggyg.','.....b.....','.....b.....'],
   key:['...yyyyy...','..yy...yy..','..y.....y..','..yy...yy..','...yyyyy...','.....y.....','.....y.....','.....yyy...','.....y.....','.....yyy...','.....yy....'],
   pad:['...........','...........','.mmmmmmmmm.','mmmmmmmmmmm','mmkmmmmmrmm','mkkkmmmrmrm','mmkmmmmmrmm','mmmmmmmmmmm','mmm.....mmm','mm.......mm','...........'],
   scroll:['.mmmmmmmmm.','mbmmmmmmmbm','.mmmmmmmmm.','..mkkkkkm..','..mmmmmmm..','..mkkkkmm..','..mmmmmmm..','..mkkkkkm..','.mmmmmmmmm.','mbmmmmmmmbm','.mmmmmmmmm.'],
   orb:['...vvvvv...','..vwwvvvv..','.vwwvvvvvv.','.vwvvvvvvv.','.vvvvvvvvv.','.vvvvvvvvv.','..vvvvvvv..','...vvvvv...','...yyyyy...','..yyyyyyy..','.yyyyyyyyy.'],
   snake:['..ggggg....','.gggkggg...','.ggggggrr..','.gg........','.gggggggg..','..gggggggg.','.......ggg.','.......ggg.','.ggggggggg.','ggggggggg..','.gg........'],
   shield:['sssssssssss','swwwwsssssss'.slice(0,11),'swwsssssyss','swssssssyys'.slice(0,11),'swssssyysss','ssyssyyssss','.ssyyyssss.','.sssyssss..'.slice(0,11),'..sssssss..','...sssss...','.....s.....'],
   castle:['.....r.....','.....rr....','m.m.mmm.m.m','mmm.mkm.mmm','mkm.mmm.mkm','mmmmmmmmmmm','mmmmmmmmmmm','mmkmmmmmkmm','mmmmkkkmmmm','mmmmkkkmmmm','mmmmkkkmmmm'] };
  const list = [['tree',['JINGLE WEB JAM','2ND PLACE']],['key',['SOFTWARE ENG.','INTERN']],['pad',['UNITY 3D','GAME DEV']],['scroll',['GAME PROG.','101 & 201']],['orb',['C#','PROGRAMMING']],['snake',['PYTHON','I & II']],['shield',['CYBERSECURITY','CAMP']],['castle',['GERMAN A1.2','BERLIN']]];
  let o = '', d = ''; const w = 201, h = 214;
  list.forEach(([ic, l], i) => { const x = (i % 4) * 213, y = Math.floor(i / 4) * 228;
    d += `<clipPath id="r${i}"><polygon points="${arch(x+5,y+5,w-10,h-10,.46,9)}"/></clipPath>`;
    o += `<polygon points="${arch(x,y,w,h,.46,9)}" fill="${C.gold}"/><g clip-path="url(#r${i})">${rect(x,y,w,h,'#3b1a6b')}<polygon points="${x},${y+110} ${x+w},${y+40} ${x+w},${y+95} ${x},${y+165}" fill="#7a0c27"/><polygon points="${x},${y+165} ${x+w},${y+95} ${x+w},${y+150} ${x},${y+220}" fill="#1d3a6b"/>${rect(x,y+154,w,60,C.night,'opacity=".72"')}</g>${pix(I[ic], P, x + w/2 - 33, y + 72, 6)}${l.map((t, j) => text(t, x + w/2, y + 180 + j * 20, 12, j && i === 0 ? '#ffcf5a' : C.moon, 'middle')).join('')}`; });
  save('relics', 840, 442, 'Relics collected. The same list is written as text below the image.', `<defs>${d}</defs>${o}`); }

// ---- buttons ----
save('start', 420, 70, 'Press start to see my repositories', rect(0,0,420,70,C.gold) + rect(4,4,412,62,C.plum) + `<g class="k"><polygon points="82,16 98,26 82,36" fill="${C.moon}"/>${text('PRESS START',112,35,18,C.moon)}</g>` + text('TO ENTER THE CASTLE',210,57,10,C.ghost,'middle'), '.k{animation:k 1.4s steps(1) infinite}@keyframes k{60%{opacity:.25}}');
for (const [n, t] of [['linkedin','LINKEDIN'],['email','EMAIL ME']]) save(n, 200, 46, t, rect(0,0,200,46,C.violet) + rect(3,3,194,40,C.plum) + text(t,101,31,14,C.gold,'middle'));
save('avatar', 500, 500, 'Pixel bat', `<defs><radialGradient id="a" cy=".42"><stop stop-color="${C.violet}"/><stop offset="1" stop-color="${C.night}"/></radialGradient></defs>${rect(0,0,500,500,'url(#a)')}` + pix(batUp, { X:C.moon, r:'#ff2e55' }, 94, 172, 24));
