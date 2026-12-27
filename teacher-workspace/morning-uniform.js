// One local SVG palette per classroom. Seat buttons reference it without loading
// individual images or redrawing the figures on every recording mode change.
const cuts = [
  'M9 28Q6 22 9 17L6 18Q7 11 16 10Q16 7 23 6L21 4Q28 3 33 7Q45 6 47 16L50 15L47 26Q45 34 38 35L36 38L32 37L28 40L21 37L17 38L15 35Q9 34 9 28Z',
  'M8 25C4 2 49 0 48 24Q46 36 28 40Q10 37 8 25Z',
  'M6 23Q6 6 27 5Q47 5 49 23Q50 34 55 37Q37 43 28 42Q10 42 1 37Q6 32 6 23Z',
  'M8 25C3 0 52 0 48 25Q45 36 28 39Q12 36 8 25Z',
  'M9 25L6 15L11 17L7 7L20 10L29 2L29 8L44 6L41 11L50 12L46 22L46 31L40 30Q38 35 29 38Q21 38 15 34L10 34Z',
  'M9 26Q3 17 11 13Q12 5 20 8Q25 1 32 7Q44 4 43 12Q50 14 47 22Q50 29 43 30Q41 38 33 36Q30 42 23 37Q13 40 12 33Q5 32 9 26Z',
  'M6 26Q6 5 28 5Q50 5 50 26L48 40Q36 43 28 40Q19 43 8 40Z',
  'M7 24Q7 6 30 6Q50 7 49 25L45 38L39 35L33 39L28 38L20 41L16 37L10 38Z',
];

function haircut(d, k) {
  const bun=k===1||k===6, tails=k===3||k===7;
  return `<g id="uniform-cut-${k}" fill="url(#uniform-hair)">
    ${bun?'<ellipse cx="28" cy="10" rx="11" ry="9"/>':''}
    <path d="${d}"/>
    <path d="M14 19Q17 12 25 11M19 18Q24 12 30 12M36 13l6 5" stroke="#ffffff" stroke-opacity=".09" stroke-linecap="round" stroke-width="2" fill="none"/>
    ${tails?'<ellipse cx="7" cy="30" rx="6" ry="11"/><ellipse cx="49" cy="30" rx="6" ry="11"/><path d="M4 22h7m34 0h7" stroke="currentColor" stroke-width="3"/>':''}
    ${bun?'<path d="M21 14Q29 18 36 13" fill="none" stroke="currentColor" stroke-width="2"/>':''}
    ${k===2||k===7?'<path d="M38 20l6 -3M39 23l6 -3" stroke="currentColor" stroke-width="2"/>':''}
  </g>`;
}
export function uniformPalette() {
  return `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
    <radialGradient id="uniform-hair" cx="31%" cy="20%" r="80%">
      <stop stop-color="#434554"/><stop offset=".58" stop-color="#282937"/><stop offset="1" stop-color="#161722"/>
    </radialGradient>
    <radialGradient id="uniform-blue" cx="24%" cy="23%" r="84%">
      <stop stop-color="#5878a6"/><stop offset=".56" stop-color="#2c456b"/><stop offset="1" stop-color="#152742"/>
    </radialGradient>
    <linearGradient id="uniform-chair" x2="0" y2="1">
      <stop stop-color="#fff"/><stop offset=".65" stop-color="#f5f6f6"/><stop offset="1" stop-color="#c9cfd2"/>
    </linearGradient>
    <g id="uniform-coat">
      <path d="M5 56C-3 46 4 31 19 31H37C52 31 59 46 51 56Z" fill="url(#uniform-blue)"/>
      <path d="M14 35Q8 39 8 48M42 35Q48 39 48 48" fill="none" stroke="#fafbff" stroke-width="2.7" stroke-linecap="round"/>
      <path fill="#fff" d="M11 32Q28 54 45 32Z"/>
      <g fill="#e99f78"><circle cx="10" cy="26" r="5"/><circle cx="46" cy="26" r="5"/></g>
    </g>
    <g id="uniform-chair-back">
      <path stroke="#a8b0b4" stroke-width="4" d="M11 59v8M45 59v8"/>
      <rect x="5" y="51" width="46" height="13" rx="4" fill="#929ca2"/>
      <rect x="5" y="49" width="46" height="13" rx="4" fill="url(#uniform-chair)"/>
    </g>
    <g id="uniform-face">
      <path fill="#ffd2a8" d="M11 24Q20 19 32 19L37 14L44 23Q46 38 28 40Q10 38 11 24"/>
      <g fill="#34252b"><circle cx="21" cy="27" r="2"/><circle cx="35" cy="27" r="2"/></g>
      <path stroke="#a24945" stroke-width="1.6" fill="none" d="M25 33q3 3 6 0"/>
    </g>
    ${cuts.map(haircut).join('')}
  </defs></svg>`;
}

// The visual follows the same student through seating changes. No name or
// classroom information is copied into the drawing.
export function uniformPupil(id, facingTeacher=false) {
  let seed=0;
  for(const c of String(id))seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
  const cut=seed%cuts.length;
  const book=['#dc9479','#89b7a9','#8ca7ca','#deb560','#bc9eb8'][seed%5];
  return `<svg class="pupil" aria-hidden="true" focusable="false" viewBox="0 0 56 ${facingTeacher?55:68}" color="${book}">
    <use href="#uniform-coat"/>
    <g transform="rotate(${seed%11-5} 28 35)">
      <use href="#uniform-cut-${cut}"/>
      ${facingTeacher?'<use href="#uniform-face"/>':''}
    </g>
    ${facingTeacher?'':'<use href="#uniform-chair-back"/>'}
  </svg>`;
}
