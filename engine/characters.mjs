// Simple reusable people. The mouth and eyes are moved by the stage, from the clock.
const face = (extra = '') => `
  <ellipse class="eye" cx="170" cy="196" rx="8" ry="10" fill="#191817"/>
  <ellipse class="eye" cx="230" cy="196" rx="8" ry="10" fill="#191817"/>
  <path d="M155 172q15-10 30 0M215 172q15-10 30 0" stroke="#2b1c14" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M200 200q-9 22 3 26" stroke="#00000040" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${extra}
  <path class="smile" d="M176 248q24 18 48 0" stroke="#5b231b" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse class="mouth" cx="200" cy="253" rx="18" ry="13" fill="#5b231b"/>`;

export const caller = () => `<svg class="person caller" viewBox="0 0 400 520">
  <path d="M108 210q-14-150 92-150t92 150q8 90-6 130h-172q-14-40-6-130z" fill="#241a17"/>
  <path d="M50 520q0-150 150-150t150 150z" fill="#A3E635"/>
  <path d="M160 372q40 44 80 0l-14-20h-52z" fill="#b9794f"/>
  <rect x="172" y="290" width="56" height="86" rx="26" fill="#b9794f"/>
  <ellipse cx="200" cy="205" rx="78" ry="98" fill="#cd8d62"/>
  <path d="M120 190q4-96 84-100 72 0 78 96-30-58-76-66-56 14-86 70z" fill="#241a17"/>
  <path d="M112 200q0-122 88-122t88 122" stroke="#FBF8F3" stroke-width="13" fill="none"/>
  <rect x="98" y="182" width="30" height="60" rx="14" fill="#51731A"/><rect x="272" y="182" width="30" height="60" rx="14" fill="#51731A"/>
  <path d="M112 242q6 44 54 38" stroke="#FBF8F3" stroke-width="8" fill="none"/><circle cx="168" cy="279" r="9" fill="#51731A"/>
  ${face()}
</svg>`;

export const owner = () => `<svg class="person owner" viewBox="0 0 400 520">
  <path d="M40 520q0-156 160-156t160 156z" fill="#d9cfbd"/>
  <path d="M130 372l22 148h96l22-148-40 16h-60z" fill="#8c3b2a"/>
  <rect x="168" y="290" width="64" height="86" rx="28" fill="#9b6440"/>
  <ellipse cx="200" cy="205" rx="86" ry="100" fill="#b37850"/>
  <ellipse cx="114" cy="212" rx="14" ry="22" fill="#a66d47"/>
  <path d="M112 180q-2-94 88-94t88 94q-14-40-40-48-50 10-96 0-28 10-40 48z" fill="#3a3533"/>
  ${face('<path d="M156 236q22-20 44-6 22-14 44 6-20 8-44 0-24 8-44 0z" fill="#3a3533"/>')}
  <g class="handset"><rect x="284" y="150" width="36" height="112" rx="12" fill="#191817" stroke="#5a554c" stroke-width="4"/><path d="M302 520q60-90 14-240" stroke="#9b6440" stroke-width="42" fill="none" stroke-linecap="round"/><circle cx="308" cy="262" r="27" fill="#b37850"/></g>
</svg>`;
