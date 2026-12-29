// Simple reusable people. The mouth, eyes, head and hand are moved by the stage, from the clock.
const face = ({ skin, dark, brow, extra = '' }) => `
  <ellipse cx="168" cy="230" rx="15" ry="9" fill="#e0664f" opacity=".22"/><ellipse cx="232" cy="230" rx="15" ry="9" fill="#e0664f" opacity=".22"/>
  <ellipse cx="170" cy="198" rx="15" ry="13" fill="#fff"/><ellipse cx="230" cy="198" rx="15" ry="13" fill="#fff"/>
  <ellipse class="eye" data-ry="10" cx="171" cy="199" rx="8.5" ry="10" fill="#1d1512"/><ellipse class="eye" data-ry="10" cx="229" cy="199" rx="8.5" ry="10" fill="#1d1512"/>
  <circle cx="174" cy="195" r="2.6" fill="#fff"/><circle cx="232" cy="195" r="2.6" fill="#fff"/>
  <g class="lids"><ellipse cx="170" cy="198" rx="16" ry="14" fill="${skin}"/><path d="M155 200q15 9 30 0" stroke="${dark}" stroke-width="4" fill="none"/><ellipse cx="230" cy="198" rx="16" ry="14" fill="${skin}"/><path d="M215 200q15 9 30 0" stroke="${dark}" stroke-width="4" fill="none"/></g>
  <g class="brows"><path d="M152 173q17-12 34-2M214 171q17-10 34 2" stroke="${brow}" stroke-width="7" fill="none" stroke-linecap="round"/></g>
  <path d="M199 204q-10 22 4 26" stroke="${dark}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>
  ${extra}
  <path class="smile" d="M174 250q26 20 52 0" stroke="#6b2a20" stroke-width="7" fill="none" stroke-linecap="round"/>
  <g class="mouth"><ellipse cx="200" cy="256" rx="20" ry="15" fill="#5b1d18"/><path d="M184 249q16-8 32 0v3h-32z" fill="#fff"/><ellipse cx="200" cy="265" rx="11" ry="5" fill="#d2695e"/></g>`;

export const caller = () => `<svg class="person caller" viewBox="0 0 400 520">
  <defs><linearGradient id="kurta" x1="0" x2="1" y2="1"><stop stop-color="#b8f04f"/><stop offset="1" stop-color="#6f9f22"/></linearGradient></defs>
  <g class="head-back"><path d="M100 215q-18-160 100-160t100 160q14 90 2 165q-50 26-102 26t-102-26q-12-75 2-165z" fill="#1c1311"/></g>
  <path d="M34 520q2-160 118-176h96q116 16 118 176z" fill="url(#kurta)"/>
  <path d="M34 520q2-160 118-176l20 0q-70 60-74 176z" fill="#fff" opacity=".13"/>
  <path d="M156 342q44 62 88 0l-8-14h-72z" fill="#b5764c"/><path d="M150 343q50 78 100 0" stroke="#51731A" stroke-width="7" fill="none"/>
  <rect x="170" y="280" width="60" height="72" rx="28" fill="#b5764c"/>
  <g class="head">
    <ellipse cx="200" cy="205" rx="80" ry="98" fill="#d0905f"/><path d="M252 132q34 60 16 118q-20 46-68 53q60 6 80-98z" fill="#a9683f" opacity=".35"/>
    <path d="M117 200q-6-122 86-126q88 0 80 126q-16-66-78-84q-60 14-88 84z" fill="#1c1311"/><path d="M150 108q34-26 82-14" stroke="#54392f" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/>
    ${face({ skin: '#d0905f', dark: '#8a5231', brow: '#241613' })}
    <circle cx="200" cy="152" r="5" fill="#c8362b"/>
    <path d="M110 200q-4-136 90-136t90 136" stroke="#FBF8F3" stroke-width="13" fill="none"/>
    <rect x="94" y="178" width="34" height="66" rx="16" fill="#51731A"/><rect x="272" y="178" width="34" height="66" rx="16" fill="#51731A"/><rect x="99" y="186" width="9" height="50" rx="4" fill="#A3E635"/>
    <path d="M111 244q8 48 56 40" stroke="#FBF8F3" stroke-width="8" fill="none"/><rect x="158" y="275" width="24" height="16" rx="8" fill="#51731A"/>
  </g>
  <g class="hand"><path d="M352 540q26-60 6-118" stroke="#8fc238" stroke-width="54" fill="none" stroke-linecap="round"/><path d="M356 412l2 22" stroke="#FBF8F3" stroke-width="50"/>
    <circle cx="354" cy="376" r="27" fill="#d0905f"/><path d="M334 366l-15-32M345 354l-7-40M359 352l3-41M372 358l13-34M331 384l-27-12" stroke="#d0905f" stroke-width="13" stroke-linecap="round"/></g>
</svg>`;

export const owner = () => `<svg class="person owner" viewBox="0 0 400 520">
  <defs><linearGradient id="shirt" x1="0" x2="1" y2="1"><stop stop-color="#f4ead7"/><stop offset="1" stop-color="#cbb893"/></linearGradient></defs>
  <path d="M22 520q4-164 128-176h100q124 12 128 176z" fill="url(#shirt)"/>
  <path d="M124 350l14 170h124l14-170-34-8q-42 40-84 0z" fill="#9c3f2b"/><path d="M124 350l14 170h30l-10-172z" fill="#fff" opacity=".1"/>
  <rect x="164" y="282" width="72" height="72" rx="30" fill="#99613c"/>
  <g class="head">
    <ellipse cx="112" cy="212" rx="16" ry="25" fill="#a5693f"/><ellipse cx="288" cy="212" rx="16" ry="25" fill="#a5693f"/>
    <ellipse cx="200" cy="207" rx="88" ry="100" fill="#ba7a4e"/><path d="M258 134q36 56 18 118q-22 48-76 55q68 4 88-100z" fill="#8f5733" opacity=".35"/>
    <path d="M109 186q-8-106 91-108t91 108q-14-46-44-56-46 14-94 0-30 10-44 56z" fill="#34302e"/><path d="M116 176q2-26 14-40M284 176q-2-26-14-40" stroke="#a7a19a" stroke-width="9" fill="none" stroke-linecap="round"/>
    ${face({ skin: '#ba7a4e', dark: '#7d4a2a', brow: '#2d2826', extra: '<path d="M150 240q26-24 50-8 24-16 50 8-24 12-50 0-26 12-50 0z" fill="#34302e"/>' })}
  </g>
  <g class="phone-arm"><path d="M356 530q30-110-34-252" stroke="#d6c6a6" stroke-width="58" fill="none" stroke-linecap="round"/><path d="M336 330q-6-30-18-60" stroke="#ba7a4e" stroke-width="42" fill="none" stroke-linecap="round"/>
    <rect x="282" y="146" width="34" height="122" rx="12" fill="#1a1817" stroke="#6b655c" stroke-width="4" transform="rotate(6 299 207)"/><circle cx="314" cy="252" r="28" fill="#ba7a4e"/><path d="M296 232h-20M294 248h-22M296 264h-18" stroke="#ba7a4e" stroke-width="13" stroke-linecap="round"/></g>
</svg>`;
