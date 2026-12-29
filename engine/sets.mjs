// Illustrated places for the call scenes. Each fills a 1060 x 1080 box.
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

export const office = () => `<svg class="set" viewBox="0 0 1060 1080" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="o-wall" x2="0" y2="1"><stop stop-color="#24301a"/><stop offset="1" stop-color="#12180e"/></linearGradient>
  <linearGradient id="o-sky" x2="0" y2="1"><stop stop-color="#1d3a4a"/><stop offset=".6" stop-color="#d98a4e"/><stop offset="1" stop-color="#f4c06a"/></linearGradient>
  <radialGradient id="o-lamp"><stop stop-color="#ffe9a8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient></defs>
  <rect width="1060" height="1080" fill="url(#o-wall)"/>
  <rect x="80" y="150" width="600" height="560" rx="14" fill="#0c100a"/><rect x="96" y="166" width="568" height="528" fill="url(#o-sky)"/>
  <circle cx="500" cy="520" r="52" fill="#ffe3a0"/>
  <g fill="#2c3f45"><rect x="96" y="540" width="70" height="154"/><rect x="172" y="500" width="54" height="194"/><rect x="600" y="520" width="64" height="174"/><rect x="545" y="565" width="50" height="129"/></g>
  <g stroke="#1b2a2e" fill="none" stroke-width="9"><path d="M96 640h568" stroke-width="13"/><path d="M250 660V430M280 660V430M470 660V430M500 660V430M250 430h30M470 430h30"/><path d="M96 610Q200 560 265 432Q375 610 485 432Q550 560 664 610"/></g>
  <g stroke="#1b2a2e" stroke-width="4">${range(24, (i) => `<path d="M${110 + i * 24} 640V${[265, 485].some((t) => Math.abs(110 + i * 24 - t) < 26) ? 460 : 575 + 20 * Math.cos(i)}"/>`)}</g>
  <path d="M96 648h568v46H96z" fill="#24505c"/><g class="water" stroke="#f4c06a" stroke-width="3" opacity=".6">${range(9, (i) => `<path d="M${120 + i * 60} ${660 + (i % 3) * 10}h34"/>`)}</g>
  <path d="M374 166v528M96 430h568" stroke="#0c100a" stroke-width="11"/>
  <g transform="translate(770 210)"><rect width="190" height="250" rx="12" fill="#1a2313" stroke="#51731A" stroke-width="5"/><path d="M40 170V130M75 170V104M110 170V78M145 170V52" stroke="#A3E635" stroke-width="18" stroke-linecap="round"/><path d="M34 205h122" stroke="#51731A" stroke-width="8" stroke-linecap="round"/></g>
  <circle cx="890" cy="690" r="230" fill="url(#o-lamp)" class="lamp"/>
  <path d="M0 930h1060v150H0z" fill="#3a2a1c"/><path d="M0 930h1060v14H0z" fill="#5c4430"/>
  <g transform="translate(770 640)"><path d="M120 292V170L50 90" stroke="#FBF8F3" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 118L62 48l44 40-46 62z" fill="#A3E635"/><ellipse cx="120" cy="294" rx="58" ry="12" fill="#FBF8F3"/></g>
  <g transform="translate(30 770)"><path d="M60 170q-54-70-46-150q42 40 46 150q-6-110 22-170q30 70-22 170q14-90 74-120q0 80-74 120z" fill="#6f9f22"/><path d="M20 160h84l-12 76H32z" fill="#b5603a"/></g>
</svg>`;

const sweets = (x, y, colour, shape) => range(5, (i) => shape === 'box'
  ? `<path d="M${x + i * 36} ${y}l17-17 17 17-17 17z" fill="${colour}"/>`
  : `<circle cx="${x + 16 + i * 36}" cy="${y}" r="17" fill="${colour}"/><circle cx="${x + 11 + i * 36}" cy="${y - 5}" r="4" fill="#fff" opacity=".45"/>`);

export const shop = () => `<svg class="set" viewBox="0 0 1060 1080" preserveAspectRatio="xMidYMid slice">
  <defs><linearGradient id="s-wall" x2="0" y2="1"><stop stop-color="#7a3b22"/><stop offset="1" stop-color="#3d1c12"/></linearGradient>
  <radialGradient id="s-lamp"><stop stop-color="#ffdf8c" stop-opacity=".75"/><stop offset="1" stop-color="#ffdf8c" stop-opacity="0"/></radialGradient>
  <linearGradient id="s-glass" x1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></linearGradient></defs>
  <rect width="1060" height="1080" fill="url(#s-wall)"/>
  <g>${range(3, (r) => `<rect x="60" y="${330 + r * 190}" width="940" height="16" rx="4" fill="#26110a"/>` + range(8, (i) => {
    const x = 80 + i * 116, y = 330 + r * 190, fill = ['#f2a93b', '#e4572e', '#A3E635', '#f7d488', '#c8553d'][(i * 2 + r) % 5];
    return `<rect x="${x}" y="${y - 104}" width="80" height="104" rx="12" fill="#ffffff20"/><rect x="${x + 6}" y="${y - 74}" width="68" height="68" rx="8" fill="${fill}"/><rect x="${x + 8}" y="${y - 118}" width="64" height="18" rx="6" fill="#d9b06a"/><rect x="${x + 12}" y="${y - 92}" width="8" height="78" rx="4" fill="#fff" opacity=".3"/>`;
  }))}</g>
  <g class="lamps">${[210, 850].map((x) => `<circle cx="${x}" cy="250" r="280" fill="url(#s-lamp)"/><path d="M${x} 0v170" stroke="#1d0d08" stroke-width="6"/><path d="M${x - 48} 214q48-88 96 0z" fill="#d9b06a"/><circle cx="${x}" cy="220" r="17" fill="#fff3cf"/>`).join('')}</g>
  <g class="garland">${range(22, (i) => `<circle cx="${i * 50}" cy="${18 + 34 * Math.abs(Math.sin((i * Math.PI) / 5.5))}" r="17" fill="${i % 2 ? '#f2a93b' : '#e4572e'}"/>`)}</g>
</svg>`;

/** Drawn in front of the owner. */
export const counter = () => `<svg class="set" viewBox="0 0 1060 1080" preserveAspectRatio="xMidYMid slice">
  <rect y="900" width="1060" height="180" fill="#26110a"/>
  <rect x="30" y="852" width="1000" height="150" rx="10" fill="#4a2415"/>
  ${sweets(60, 960, '#f2a93b')}${sweets(300, 960, '#f7ecd6', 'box')}${sweets(540, 960, '#8a3d1e')}${sweets(780, 960, '#A3E635', 'box')}
  ${sweets(78, 930, '#f6b850')}${sweets(318, 930, '#fff8ea', 'box')}${sweets(558, 930, '#a04c28')}${sweets(798, 930, '#c5f26b', 'box')}
  <rect x="30" y="852" width="1000" height="150" rx="10" fill="url(#s-glass)" stroke="#d9b06a" stroke-width="6"/>
  <path d="M90 856l-34 142M250 856l-34 142M640 856l-34 142" stroke="#fff" stroke-width="12" opacity=".12"/>
  <rect x="0" y="834" width="1060" height="24" rx="6" fill="#d9b06a"/>
  <text x="530" y="1060" text-anchor="middle" font-family="Geist Variable" font-size="44" font-weight="600" letter-spacing="3" fill="#f7d488" data-decor>SHARMA SWEETS</text>
</svg>`;
