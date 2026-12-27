import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

function parseInvaders(svg) {
  const weeks = new Map(), seen = new Set();
  const rects = svg.match(/<rect\b[^>]*>/g) || [];
  for (const rect of rects) {
    const cls = rect.match(/\bclass="([^"]+)"/)?.[1];
    if (!cls || !/^gc(?: a\d+)?$/.test(cls)) continue;
    const x = Number(rect.match(/\bx="(\d+)"/)?.[1]);
    const y = Number(rect.match(/\by="(\d+)"/)?.[1]);
    if (!Number.isInteger(x) || !Number.isInteger(y) || seen.has(`${x},${y}`)) throw new Error("Unexpected contribution grid");
    seen.add(`${x},${y}`);
    weeks.set(x, (weeks.get(x) || 0) + Number(cls !== "gc"));
  }
  if (seen.size < 360 || seen.size > 371 || weeks.size < 52 || weeks.size > 54) throw new Error("Unexpected contribution calendar dimensions");
  const columns = [...weeks].sort((a,b) => a[0]-b[0]).map(([,v]) => v);
  return columns;
}

function renderCity(weeks, source = "GitHub contribution calendar") {
  if (!Array.isArray(weeks) || weeks.length < 52 || weeks.length > 54 || !weeks.every(n => Number.isInteger(n) && n >= 0 && n <= 7)) throw new Error("Invalid weekly activity");
  if (!["GitHub contribution calendar", "Commit Invaders snapshot"].includes(source)) throw new Error("Invalid calendar source");
  const sum = weeks.reduce((a,b)=>a+b,0);
  const step = 798 / weeks.length;
  const ground=205;
  const fmt=n=>Number(n.toFixed(2));
  let stars="", backdrop="", towers="", grid="";
  for(let i=0;i<39;i++){
    const x=26+(i*137+67)%798, y=50+(i*41)%87;
    stars+=`<circle cx="${x}" cy="${y}" r="${i%9===0?1.3:0.65}" fill="${i%8===0?"#c57aff":"#6781a4"}" opacity="${i%4===0?.58:.26}"/>`;
  }
  for(let i=0;i<30;i++){
    const x=19+i*27.3, w=22+(i*7)%10, h=25+(i*37)%65, y=ground-h;
    backdrop+=`<path d="M${fmt(x)} ${ground}V${y}H${fmt(x+w)}V${ground}Z" fill="${i%3===0?"#17122c":"#111026"}" stroke="#29203e" stroke-width=".7"/>`;
    if(i%4===0) backdrop+=`<path d="M${fmt(x+w/2)} ${y}v-9" stroke="#50326b" stroke-width=".8"/>`;
    for(let j=0;j<3;j++) backdrop+=`<path d="M${fmt(x+4)} ${y+8+j*8}h${w-8}" stroke="#58347b" stroke-opacity=".16" stroke-width="1"/>`;
  }
  for(let i=0;i<weeks.length;i++){
    const n=weeks[i], x=27+i*step, w=step-2.2;
    const h=18+n*17.5, y=ground-h;
    const accent=n>=4?"#f4abff":n>=2?"#c879ff":"#65dbe9";
    towers+=`<g><title>Week ${i+1}: ${n} active ${n===1?"day":"days"}</title><path d="M${fmt(x)} ${ground}V${fmt(y+4)}L${fmt(x+3)} ${fmt(y)}H${fmt(x+w)}V${ground}Z" fill="${n?"url(#tower)":"#17142b"}" stroke="${n?accent:"#39304f"}" stroke-opacity="${n?.95:.7}" stroke-width=".8"/>`;
    if(n){
      towers+=`<path d="M${fmt(x+1)} ${fmt(y+3)}H${fmt(x+w-1)}" stroke="${accent}" stroke-width="1.1"/><path d="M${fmt(x+w/2)} ${fmt(y)}v-8" stroke="${accent}" opacity=".7"/><circle class="beacon" style="animation-delay:-${(i%7)*.43}s" cx="${fmt(x+w/2)}" cy="${fmt(y-8)}" r="1.5" fill="${accent}"/>`;
      for(let j=0;j<n;j++) towers+=`<rect class="window" style="animation-delay:-${fmt((i*3+j)%11*.35)}s" x="${fmt(x+3)}" y="${fmt(ground-7-j*11)}" width="${fmt(w-6)}" height="3.5" rx=".8" fill="${accent}"/>`;
    }
    towers+="</g>";
  }
  for(let i=-5;i<=5;i++) grid+=`<path d="M${425+i*27} 205L${425+i*98} 234"/>`;
  for(const y of [210,218,232]) grid+=`<path d="M17 ${y}H833"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="850" height="270" viewBox="0 0 850 270" role="img" aria-labelledby="title desc">
<title id="title">Samurai OS 4.0 — Cyber City</title>
<desc id="desc">Neon skyline based on ${sum} active days in ${weeks.length} calendar weeks. Each foreground building is one week; its height and lit windows represent active days. Background scenery is decorative. Source: ${source}.</desc>
<defs>
  <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#090b17"/><stop offset=".7" stop-color="#160d2b"/><stop offset="1" stop-color="#241039"/></linearGradient>
  <linearGradient id="tower" x2="0" y2="1"><stop stop-color="#51215e"/><stop offset="1" stop-color="#110e20"/></linearGradient>
  <radialGradient id="haze"><stop stop-color="#973bba" stop-opacity=".22"/><stop offset="1" stop-color="#973bba" stop-opacity="0"/></radialGradient>
  <linearGradient id="moon" x2="0" y2="1"><stop stop-color="#d17de4"/><stop offset="1" stop-color="#713282"/></linearGradient>
  <clipPath id="frame"><rect width="850" height="270" rx="14"/></clipPath>
</defs>
<style>
.window{animation:glow 4s ease-in-out infinite;opacity:.85}
.beacon{animation:glow 2.7s ease-in-out infinite;opacity:.9}
.traffic{animation:drive 10s linear infinite}
.traffic.reverse{animation:driveBack 13s linear infinite}
@keyframes glow{0%,100%{opacity:.65}50%{opacity:1}}
@keyframes drive{from{transform:translateX(-60px)}to{transform:translateX(860px)}}
@keyframes driveBack{from{transform:translateX(860px)}to{transform:translateX(-60px)}}
@media(prefers-reduced-motion:reduce){.window,.beacon,.traffic{animation:none}}
</style>
<g clip-path="url(#frame)">
  <rect width="850" height="270" fill="url(#sky)"/>
  <ellipse cx="660" cy="155" rx="280" ry="105" fill="url(#haze)"/>
  ${stars}
  <circle cx="697" cy="88" r="35" fill="url(#moon)" opacity=".48"/>
  <g stroke="#190e2d" opacity=".8"><path d="M663 94h68M666 101h62M671 108h52M678 115h38"/></g>
  <path d="M23 42H827" stroke="#4b2c68" opacity=".65"/>
  <g font-family="monospace">
    <text x="24" y="27" font-size="14" font-weight="bold" letter-spacing="2" fill="#e6c5ff">SAMURAI // CYBER CITY</text>
    <text x="826" y="27" font-size="11" text-anchor="end" fill="#7ddde5">v4.0</text>
  </g>
  ${backdrop}
  ${towers}
  <rect x="0" y="205" width="850" height="31" fill="#100d20"/>
  <g stroke="#713e9e" stroke-width=".7" opacity=".45">${grid}</g>
  <path d="M0 205H850" stroke="#aa54d8" stroke-opacity=".75"/>
  <g fill="#77dce9"><rect class="traffic" x="-20" y="211" width="18" height="1.4" rx=".7" opacity=".85"/><rect class="traffic reverse" x="-30" y="222" width="28" height="1.3" rx=".65" fill="#e98aff" opacity=".9"/></g>
  <rect y="236" width="850" height="34" fill="#0b0d17"/>
  <path d="M0 236H850" stroke="#332246"/>
  <g font-family="monospace" font-size="11">
    <text x="24" y="250" fill="#d1b6e7">${sum} ACTIVE DAYS · ${weeks.length} WEEKS</text>
    <text x="24" y="263" fill="#a397ad" font-size="9">${source}</text>
    <text x="826" y="250" text-anchor="end" fill="#9a88ae">TOWER HEIGHT = ACTIVE DAYS / WEEK</text>
  </g>
</g>
<rect x=".7" y=".7" width="848.6" height="268.6" rx="13" fill="none" stroke="#623985" stroke-width="1.4"/>
</svg>\n`;
}

async function calendar(login) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("Missing GitHub token");
  const query = `query($login:String!) {
    user(login:$login) {
      contributionsCollection {
        contributionCalendar { weeks { contributionDays { contributionCount } } }
      }
    }
  }`;
  const response = await fetch(process.env.GITHUB_GRAPHQL_URL || 'https://api.github.com/graphql', {
    method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { login } }), signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error("Calendar API HTTP " + response.status);
  const data = await response.json();
  const weeks = data.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
  if (data.errors?.length || !Array.isArray(weeks)) throw new Error("Calendar API did not return weekly data");
  if (!weeks.every(w=>Array.isArray(w.contributionDays) && w.contributionDays.length<=7 && w.contributionDays.every(d=>Number.isInteger(d.contributionCount)&&d.contributionCount>=0))) throw new Error("Invalid contribution days");
  return weeks.map(w => w.contributionDays.filter(d => d.contributionCount > 0).length);
}

async function main() {
  const login = process.env.GITHUB_USER || 'tiosamu';
  let weeks, source = 'GitHub contribution calendar';
  try {
    weeks = await calendar(login);
    renderCity(weeks, source);
  } catch (error) {
    console.warn('Calendar API unavailable; using the existing Commit Invaders calendar snapshot:', error.message);
    weeks = parseInvaders(await readFile(process.env.INVADERS_SVG || '.city-source/commit-invaders-dark.svg', 'utf8'));
    source = 'Commit Invaders snapshot';
  }
  const svg = renderCity(weeks, source);
  await writeFile('assets/cyber-city.svg', svg, 'utf8');
  console.log('Cyber City updated:', weeks.reduce((a,b)=>a+b,0), 'active days from', source);
}

export { renderCity, parseInvaders };
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
