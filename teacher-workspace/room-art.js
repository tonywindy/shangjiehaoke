// Drawn at seat scale. Appearance is deterministic and unrelated to student attributes.
const shirts = ['#318f82','#efaa4f','#7c9de2','#dc8076','#99ad63','#9a88cf','#3f86ad'];
const hair = ['#414054','#5e453e','#363641','#864f34','#45383a'];
const fringes = [
  'M6 22Q1 4 21 5Q39 3 36 24L30 15Q26 20 11 18L7 25Z',
  'M6 22Q3 10 12 7Q12 3 9 2Q16 0 19 6Q33 1 37 14L35 23L30 15L27 18L24 14L12 20L13 16Z',
  'M5 25Q0 4 19 5Q41 4 36 27L31 20V16L28 20H16L15 15L13 20H9L8 26Z',
  'M5 24Q0 8 13 7Q23 0 31 8Q40 11 35 25L29 16L31 20Q24 19 21 13Q17 19 6 21Z',
  'M5 24Q0 14 6 12Q5 4 13 6Q17 0 23 5Q28 1 32 7Q41 8 37 22L34 24L30 18Q24 20 20 16Q16 21 10 18Z',
];
export function pupil(index) {
  const type = (index*7+Math.floor(index/5))%5;
  const ink = hair[(index*3+Math.floor(index/3))%hair.length];
  const skin = ['#ffdfbc','#f9c699','#ffd3ad'][index%3];
  const top = shirts[(index*3+Math.floor(index/7))%shirts.length];
  const glasses = index%7===1||index%11===8;
  return `<svg class="pupil" viewBox="0 0 42 46" aria-hidden="true">
    <path fill="${top}" d="M4 46Q4 33 21 33T38 46Z"/><path fill="#fff9ec" d="M13 34l4 7 4-4 4 4 4-7"/>
    ${type===2?'<path fill="'+ink+'" d="M11 19Q-1 15 1 33L12 30H30L41 33Q44 15 31 19Z"/>':''}
    ${type===0&&index%2?'<circle cx="15" cy="7" r="7" fill="'+ink+'"/><path stroke="'+top+'" stroke-width="2" d="M9 10l11-4"/>':''}
    <path fill="${skin}" d="M7 20C0 18 1 28 7 28Q10 36 21 36T35 28C41 28 42 18 35 20Q35 8 21 8T7 20"/>
    <path fill="${ink}" d="${fringes[type]}"/><path d="M10 13l4-3m2 1 2-2" stroke="#fff" stroke-opacity=".19" stroke-width="2" stroke-linecap="round"/>
    <g fill="#f08976" opacity=".64"><ellipse cx="11" cy="28" rx="3" ry="1.7"/><ellipse cx="31" cy="28" rx="3" ry="1.7"/></g>
    <g fill="#392e32"><ellipse cx="15" cy="24" rx="1.55" ry="2.05"/><ellipse cx="27" cy="24" rx="1.55" ry="2.05"/></g>
    ${glasses?'<path fill="none" stroke="#473d45" stroke-width="1.35" d="M10 24a5 4.5 0 1 0 10 0 5 4.5 0 1 0-10 0m10 0h2m0 0a5 4.5 0 1 0 10 0 5 4.5 0 1 0-10 0"/>':''}
    <path fill="none" stroke="#87473b" stroke-width="1.3" stroke-linecap="round" d="M18.5 29q2.5 ${index%4?3:5} 5 0"/>
  </svg>`;
}

export const bookshelf = `<svg height="80" width="130" viewBox="0 0 130 80" fill="none" aria-hidden="true">
  <path d="M3 79V47H127V79" fill="#c18a54"/><path d="M9 79V52H121V79" fill="#956a48"/>
  <path d="M0 47H130" stroke="#e2ac76" stroke-width="6"/><path d="M66 51v28" stroke="#c18a54" stroke-width="4"/>
  <g stroke-width="7"><path d="M18 54v25m86-18-6 18" stroke="#8db9bd"/><path d="M26 59v20m50-22v22" stroke="#e8cb85"/><path d="M34 55v24m19-20 6 19" stroke="#edede1"/><path d="M43 57v22m43-19v19" stroke="#d68569"/></g>
  <rect width="40" height="6" x="72" y="38" rx="2" fill="#55958c"/><rect width="37" height="6" x="69" y="32" rx="2" fill="#e6ad4f"/><rect width="36" height="6" x="74" y="26" rx="2" fill="#d06a55"/>
  <path fill="#448d6b" d="M33 32Q7 31 6 12Q28 11 33 32M34 29Q26 9 39 0Q48 9 34 29M36 27Q45 6 59 11Q57 28 36 27"/>
  <path fill="#83b866" d="M29 25Q7 15 18 6Q29 10 29 25M34 32Q47 18 56 27Q46 37 34 32"/>
  <path d="M20 27h27l-4 17H24Z" fill="#fdf8e9"/><rect x="19" y="26" width="29" height="5" rx="2" fill="white"/>
</svg>`;

export const chalkArt = `<svg viewBox="0 0 480 64" preserveAspectRatio="none" fill="none" stroke="#edf8df" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path opacity=".62" d="M16 45l37-25v25ZM45 45v-7h8M67 38h18m-9-9v18m319-27 13 13m-13 0 13-13"/>
  <path stroke="#ffdb84" d="M17 18l4-2 1-6 3 5 6 1-5 4 1 5-5-3-6 2 3-5ZM428 37q-7 0-12 6m-3 5-2 3"/>
  <path d="M425 22 465 12 449 47 442 32ZM442 32l23-20-28 16-2 11 7-7"/>
</svg>`;
