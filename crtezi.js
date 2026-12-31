// Coloring pages. Every picture is an SVG, 300x300.
// class="r" = part to be colored, class="d" = dark detail, class="l" = line.

function zraci(cx, cy, n, unutra, vani, sirina) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const p = (ug, r) => `${(cx + Math.cos(ug) * r).toFixed(1)} ${(cy + Math.sin(ug) * r).toFixed(1)}`;
    s += `<path class="r" d="M${p(a - sirina, unutra)} L${p(a, vani)} L${p(a + sirina, unutra)} Z"/>`;
  }
  return s;
}

function latice(cx, cy, n, udaljenost, r) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    s += `<circle class="r" cx="${(cx + Math.cos(a) * udaljenost).toFixed(1)}" cy="${(cy + Math.sin(a) * udaljenost).toFixed(1)}" r="${r}"/>`;
  }
  return s;
}

const CRTEZI = [
  {
    id: 'sunce', ime: 'Sunce',
    svg: zraci(150, 150, 8, 66, 138, 0.3) + `
      <circle class="r" cx="150" cy="150" r="72"/>
      <circle class="d" cx="125" cy="138" r="8"/>
      <circle class="d" cx="175" cy="138" r="8"/>
      <path class="l" d="M116 168 Q150 200 184 168"/>`
  },
  {
    id: 'riba', ime: 'Riba',
    svg: `
      <path class="r" d="M80 150 L18 92 L18 208 Z"/>
      <path class="r" d="M100 104 Q135 6 222 98 Z"/>
      <path class="r" d="M122 200 Q150 272 208 204 Z"/>
      <ellipse class="r" cx="160" cy="150" rx="108" ry="70"/>
      <path class="r" d="M128 89 Q104 150 128 211 L160 220 Q136 150 160 80 Z"/>
      <circle class="r" cx="218" cy="132" r="18"/>
      <circle class="d" cx="222" cy="132" r="8"/>
      <path class="l" d="M262 166 Q250 176 236 168"/>
      <circle class="r" cx="276" cy="70" r="13"/>
      <circle class="r" cx="256" cy="36" r="10"/>`
  },
  {
    id: 'kuca', ime: 'Kuća',
    svg: `
      <rect class="r" x="0" y="240" width="300" height="60" style="stroke:none"/>
      <path class="l" d="M0 240 H300"/>
      <circle class="r" cx="46" cy="46" r="28"/>
      <rect class="r" x="192" y="50" width="32" height="70"/>
      <rect class="r" x="62" y="138" width="176" height="112"/>
      <path class="r" d="M38 146 L150 52 L262 146 Z"/>
      <circle class="r" cx="150" cy="110" r="17"/>
      <rect class="r" x="128" y="182" width="44" height="68" rx="6"/>
      <circle class="d" cx="162" cy="218" r="4.5"/>
      <rect class="r" x="78" y="164" width="40" height="40" rx="4"/>
      <rect class="r" x="182" y="164" width="40" height="40" rx="4"/>
      <path class="l" d="M98 164 V204 M78 184 H118 M202 164 V204 M182 184 H222"/>`
  },
  {
    id: 'auto', ime: 'Auto',
    svg: `
      <rect class="r" x="0" y="240" width="300" height="60" style="stroke:none"/>
      <path class="l" d="M0 240 H300"/>
      <path class="r" d="M28 200 L28 168 Q28 150 50 148 L88 145 L118 104 Q124 96 136 96 L206 96 Q216 96 224 106 L252 145 L266 148 Q282 152 282 172 L282 200 Q282 212 270 212 L40 212 Q28 212 28 200 Z"/>
      <path class="r" d="M127 109 L170 109 L170 143 L102 143 Z"/>
      <path class="r" d="M182 109 L211 109 L236 143 L182 143 Z"/>
      <ellipse class="r" cx="268" cy="168" rx="9" ry="11"/>
      <path class="l" d="M176 150 V206"/>
      <rect class="d" x="188" y="158" width="18" height="6" rx="3"/>
      <circle class="r" cx="85" cy="212" r="30"/>
      <circle class="r" cx="85" cy="212" r="12"/>
      <circle class="r" cx="225" cy="212" r="30"/>
      <circle class="r" cx="225" cy="212" r="12"/>`
  },
  {
    id: 'cvijet', ime: 'Cvijet',
    svg: `
      <path class="r" d="M150 202 Q100 158 86 186 Q104 216 150 210 Z"/>
      <path class="r" d="M150 186 Q200 142 214 170 Q196 200 150 194 Z"/>
      <rect class="r" x="142" y="140" width="16" height="90"/>
      <path class="r" d="M106 232 L194 232 L182 292 L118 292 Z"/>
      <rect class="r" x="94" y="216" width="112" height="22" rx="6"/>` +
      latice(150, 92, 6, 44, 31) + `
      <circle class="r" cx="150" cy="92" r="30"/>
      <circle class="d" cx="140" cy="86" r="4.5"/>
      <circle class="d" cx="160" cy="86" r="4.5"/>
      <path class="l" d="M138 100 Q150 110 162 100"/>`
  },
  {
    id: 'macka', ime: 'Mačka',
    svg: `
      <path class="r" d="M196 262 Q276 262 266 180 Q262 158 244 168 Q252 236 192 238 Z"/>
      <ellipse class="r" cx="150" cy="226" rx="68" ry="60"/>
      <ellipse class="r" cx="150" cy="240" rx="34" ry="38"/>
      <path class="r" d="M92 104 L86 20 L150 70 Z"/>
      <path class="r" d="M208 104 L214 20 L150 70 Z"/>
      <circle class="r" cx="150" cy="122" r="62"/>
      <ellipse class="d" cx="126" cy="114" rx="7" ry="11"/>
      <ellipse class="d" cx="174" cy="114" rx="7" ry="11"/>
      <path class="d" d="M141 136 L159 136 L150 146 Z"/>
      <path class="l" d="M150 146 Q150 156 138 158 M150 146 Q150 156 162 158"/>
      <path class="l" d="M110 140 L76 132 M110 150 L76 156 M190 140 L224 132 M190 150 L224 156"/>
      <ellipse class="r" cx="118" cy="282" rx="24" ry="14"/>
      <ellipse class="r" cx="182" cy="282" rx="24" ry="14"/>`
  },
  {
    id: 'leptir', ime: 'Leptir',
    svg: `
      <ellipse class="r" cx="92" cy="112" rx="64" ry="54" transform="rotate(-20 92 112)"/>
      <ellipse class="r" cx="208" cy="112" rx="64" ry="54" transform="rotate(20 208 112)"/>
      <ellipse class="r" cx="102" cy="204" rx="48" ry="40" transform="rotate(20 102 204)"/>
      <ellipse class="r" cx="198" cy="204" rx="48" ry="40" transform="rotate(-20 198 204)"/>
      <circle class="r" cx="84" cy="108" r="20"/>
      <circle class="r" cx="216" cy="108" r="20"/>
      <circle class="r" cx="100" cy="208" r="15"/>
      <circle class="r" cx="200" cy="208" r="15"/>
      <ellipse class="r" cx="150" cy="160" rx="15" ry="80"/>
      <circle class="r" cx="150" cy="72" r="20"/>
      <path class="l" d="M143 55 Q130 26 112 22 M157 55 Q170 26 188 22"/>
      <circle class="d" cx="110" cy="22" r="6"/>
      <circle class="d" cx="190" cy="22" r="6"/>`
  },
  {
    id: 'sladoled', ime: 'Sladoled',
    svg: `
      <path class="r" d="M102 166 L198 166 L150 292 Z"/>
      <path class="l" d="M122 190 L178 190 M132 220 L168 220 M141 248 L159 248"/>
      <circle class="r" cx="112" cy="146" r="42"/>
      <circle class="r" cx="188" cy="146" r="42"/>
      <circle class="r" cx="150" cy="94" r="46"/>
      <circle class="r" cx="150" cy="36" r="15"/>
      <path class="l" d="M152 22 Q156 8 170 4"/>`
  },
];

// Cloud for the pictures (about 120 wide).
function oblakCrtez(cx, cy) {
  return `<path class="r" d="M${cx - 40} ${cy + 16} C${cx - 58} ${cy + 16} ${cx - 58} ${cy - 12} ${cx - 36} ${cy - 10} C${cx - 34} ${cy - 34} ${cx - 2} ${cy - 38} ${cx + 6} ${cy - 18} C${cx + 20} ${cy - 34} ${cx + 52} ${cy - 26} ${cx + 44} ${cy - 2} C${cx + 62} ${cy} ${cx + 60} ${cy + 16} ${cx + 42} ${cy + 16} Z"/>`;
}
const kap = (x, y) => `<path class="r" d="M${x} ${y} C${x + 10} ${y + 14} ${x + 8} ${y + 22} ${x} ${y + 22} C${x - 8} ${y + 22} ${x - 10} ${y + 14} ${x} ${y} Z"/>`;
const traka = (R, d) => `<path class="r" d="M${150 - R} 232 A${R} ${R} 0 0 1 ${150 + R} 232 L${150 + R - d} 232 A${R - d} ${R - d} 0 0 0 ${150 - R + d} 232 Z"/>`;

CRTEZI.push(
  {
    id: 'sova', ime: 'Sova',
    svg: `
      <ellipse class="r" cx="122" cy="282" rx="20" ry="10"/>
      <ellipse class="r" cx="178" cy="282" rx="20" ry="10"/>
      <path class="r" d="M58 150 C22 180 30 232 72 246 C66 212 68 180 58 150 Z"/>
      <path class="r" d="M242 150 C278 180 270 232 228 246 C234 212 232 180 242 150 Z"/>
      <path class="r" d="M72 84 L58 24 L122 60 Z"/>
      <path class="r" d="M228 84 L242 24 L178 60 Z"/>
      <path class="r" d="M150 46 C222 46 252 112 248 172 C244 240 204 276 150 276 C96 276 56 240 52 172 C48 112 78 46 150 46 Z"/>
      <path class="r" d="M150 162 C196 162 212 198 206 228 C200 258 178 270 150 270 C122 270 100 258 94 228 C88 198 104 162 150 162 Z"/>
      <circle class="r" cx="112" cy="118" r="38"/>
      <circle class="r" cx="188" cy="118" r="38"/>
      <circle class="d" cx="116" cy="121" r="14"/>
      <circle class="d" cx="184" cy="121" r="14"/>
      <path class="r" d="M136 148 L164 148 L150 174 Z"/>
      <path class="l" d="M124 204 q13 10 26 0 q13 10 26 0 M124 232 q13 10 26 0 q13 10 26 0"/>`
  },
  {
    id: 'zeko', ime: 'Zeko',
    svg: `
      <ellipse class="r" cx="122" cy="66" rx="20" ry="52" transform="rotate(-10 122 66)"/>
      <ellipse class="r" cx="178" cy="66" rx="20" ry="52" transform="rotate(10 178 66)"/>
      <ellipse class="r" cx="122" cy="70" rx="8" ry="34" transform="rotate(-10 122 70)"/>
      <ellipse class="r" cx="178" cy="70" rx="8" ry="34" transform="rotate(10 178 70)"/>
      <circle class="r" cx="222" cy="244" r="18"/>
      <ellipse class="r" cx="150" cy="236" rx="70" ry="56"/>
      <ellipse class="r" cx="150" cy="248" rx="38" ry="36"/>
      <ellipse class="r" cx="114" cy="284" rx="26" ry="12"/>
      <ellipse class="r" cx="186" cy="284" rx="26" ry="12"/>
      <circle class="r" cx="150" cy="148" r="56"/>
      <circle class="d" cx="129" cy="140" r="7"/>
      <circle class="d" cx="171" cy="140" r="7"/>
      <ellipse class="d" cx="150" cy="160" rx="7" ry="5"/>
      <path class="l" d="M150 165 V174 M138 178 Q150 186 150 174 Q150 186 162 178"/>
      <path class="l" d="M112 160 L84 154 M112 168 L86 172 M188 160 L216 154 M188 168 L214 172"/>
      <path class="r" d="M150 212 L152 184 L164 208 Z M162 214 L184 196 L176 222 Z"/>
      <path class="r" d="M134 216 C146 202 170 206 172 222 L132 270 C124 268 122 260 124 252 Z"/>
      <path class="l" d="M142 232 L150 237 M134 248 L141 252 M152 222 L160 226"/>`
  },
  {
    id: 'kornjaca', ime: 'Kornjača',
    svg: `
      <ellipse class="r" cx="88" cy="216" rx="22" ry="30"/>
      <ellipse class="r" cx="212" cy="216" rx="22" ry="30"/>
      <path class="r" d="M42 186 L12 198 L44 204 Z"/>
      <path class="r" d="M46 196 C46 92 254 92 254 196 Z"/>
      <rect class="r" x="34" y="188" width="232" height="22" rx="11"/>
      <circle class="r" cx="150" cy="150" r="26"/>
      <circle class="r" cx="96" cy="166" r="17"/>
      <circle class="r" cx="204" cy="166" r="17"/>
      <circle class="r" cx="122" cy="118" r="12"/>
      <circle class="r" cx="178" cy="118" r="12"/>
      <circle class="r" cx="260" cy="150" r="32"/>
      <circle class="d" cx="270" cy="142" r="6"/>
      <path class="l" d="M250 166 Q262 174 274 164"/>`
  },
  {
    id: 'raketa', ime: 'Raketa',
    svg: `
      <path class="r" d="M50 56 L57 73 L74 80 L57 87 L50 104 L43 87 L26 80 L43 73 Z"/>
      <path class="r" d="M252 120 L257 132 L269 137 L257 142 L252 154 L247 142 L235 137 L247 132 Z"/>
      <path class="r" d="M240 30 L244 40 L254 44 L244 48 L240 58 L236 48 L226 44 L236 40 Z"/>
      <path class="r" d="M124 234 Q150 304 176 234 Z"/>
      <path class="r" d="M138 234 Q150 278 162 234 Z"/>
      <path class="r" d="M110 168 L62 238 L114 228 Z"/>
      <path class="r" d="M190 168 L238 238 L186 228 Z"/>
      <path class="r" d="M150 18 C198 58 206 140 192 236 L108 236 C94 140 102 58 150 18 Z"/>
      <path class="r" d="M150 18 C170 34 182 56 188 78 L112 78 C118 56 130 34 150 18 Z"/>
      <circle class="r" cx="150" cy="134" r="27"/>
      <circle class="r" cx="150" cy="134" r="15"/>
      <rect class="r" x="144" y="192" width="12" height="52" rx="6"/>`
  },
  {
    id: 'brod', ime: 'Brod',
    svg: `
      <circle class="r" cx="252" cy="52" r="28"/>
      <path class="l" d="M36 72 q10 -10 20 0 q10 -10 20 0 M88 46 q8 -8 16 0 q8 -8 16 0"/>
      <rect class="r" x="146" y="38" width="8" height="160"/>
      <path class="r" d="M140 54 L140 184 L54 184 Z"/>
      <path class="r" d="M160 74 L160 184 L234 184 Z"/>
      <path class="r" d="M154 38 L190 49 L154 60 Z"/>
      <path class="r" d="M40 194 L260 194 L224 252 L76 252 Z"/>
      <circle class="r" cx="110" cy="214" r="9"/>
      <circle class="r" cx="150" cy="214" r="9"/>
      <circle class="r" cx="190" cy="214" r="9"/>
      <path class="r" d="M0 240 Q25 226 50 240 T100 240 T150 240 T200 240 T250 240 T300 240 V300 H0 Z" style="stroke-width:4"/>`
  },
  {
    id: 'gljiva', ime: 'Gljiva',
    svg: `
      <path class="r" d="M118 150 L182 150 Q192 220 196 262 L104 262 Q108 220 118 150 Z"/>
      <path class="r" d="M38 162 C38 56 262 56 262 162 Q150 186 38 162 Z"/>
      <circle class="r" cx="100" cy="112" r="17"/>
      <circle class="r" cx="160" cy="90" r="20"/>
      <circle class="r" cx="214" cy="124" r="14"/>
      <circle class="r" cx="142" cy="140" r="11"/>
      <circle class="r" cx="68" cy="146" r="9"/>
      <circle class="d" cx="138" cy="200" r="6"/>
      <circle class="d" cx="162" cy="200" r="6"/>
      <path class="l" d="M136 218 Q150 230 164 218"/>
      <rect class="r" x="238" y="222" width="18" height="40" rx="6"/>
      <path class="r" d="M214 228 C214 194 280 194 280 228 Q247 236 214 228 Z"/>
      <path class="r" d="M0 262 Q75 244 150 258 T300 254 V300 H0 Z"/>
      ${latice(48, 222, 5, 12, 9)}
      <circle class="r" cx="48" cy="222" r="8"/>`
  },
  {
    id: 'drvo', ime: 'Drvo',
    svg: `
      <rect class="r" x="0" y="254" width="300" height="46" style="stroke:none"/>
      <path class="l" d="M0 254 H300"/>
      <circle class="r" cx="42" cy="42" r="22"/>
      <path class="r" d="M128 272 L136 168 L164 168 L172 272 Z"/>
      <ellipse class="d" cx="150" cy="212" rx="8" ry="11"/>
      <path class="r" d="M80 170 C40 170 34 112 72 102 C66 58 116 36 140 58 C160 24 222 36 222 80 C262 86 266 150 228 166 C214 186 186 182 176 172 L124 172 C112 184 88 182 80 170 Z"/>
      <circle class="r" cx="110" cy="108" r="13"/>
      <circle class="r" cx="170" cy="88" r="13"/>
      <circle class="r" cx="204" cy="136" r="13"/>
      <circle class="r" cx="146" cy="138" r="13"/>
      <circle class="r" cx="86" cy="148" r="13"/>
      <circle class="r" cx="214" cy="262" r="13"/>
      <path class="l" d="M110 95 V89 M170 75 V69 M204 123 V117 M146 125 V119 M86 135 V129 M214 249 V243"/>`
  },
  {
    id: 'duga', ime: 'Duga',
    svg: `
      <circle class="r" cx="258" cy="48" r="24"/>
      ${traka(132, 22)}${traka(110, 22)}${traka(88, 22)}${traka(66, 22)}
      ${oblakCrtez(46, 230)}
      ${oblakCrtez(254, 230)}
      ${kap(30, 256)}${kap(60, 266)}${kap(240, 256)}${kap(270, 266)}`
  },
);

// v32: eight new pictures.
CRTEZI.push(
  {
    id: 'medo', ime: 'Medo',
    svg: `
      <circle class="r" cx="96" cy="62" r="28"/>
      <circle class="r" cx="204" cy="62" r="28"/>
      <circle class="r" cx="96" cy="62" r="13"/>
      <circle class="r" cx="204" cy="62" r="13"/>
      <ellipse class="r" cx="76" cy="206" rx="20" ry="36" transform="rotate(28 76 206)"/>
      <ellipse class="r" cx="224" cy="206" rx="20" ry="36" transform="rotate(-28 224 206)"/>
      <ellipse class="r" cx="150" cy="222" rx="68" ry="60"/>
      <ellipse class="r" cx="150" cy="228" rx="40" ry="38"/>
      <circle class="r" cx="98" cy="270" r="25"/>
      <circle class="r" cx="202" cy="270" r="25"/>
      <circle class="r" cx="98" cy="272" r="11"/>
      <circle class="r" cx="202" cy="272" r="11"/>
      <circle class="r" cx="150" cy="110" r="66"/>
      <ellipse class="r" cx="150" cy="132" rx="30" ry="24"/>
      <circle class="d" cx="124" cy="100" r="7"/>
      <circle class="d" cx="176" cy="100" r="7"/>
      <ellipse class="d" cx="150" cy="122" rx="10" ry="7"/>
      <path class="l" d="M150 129 V138 M136 138 Q150 152 164 138"/>
      <path class="r" d="M150 180 L116 164 L116 196 Z"/>
      <path class="r" d="M150 180 L184 164 L184 196 Z"/>
      <circle class="r" cx="150" cy="180" r="9"/>`
  },
  {
    id: 'slon', ime: 'Slon',
    svg: `
      <rect class="r" x="0" y="262" width="300" height="38" style="stroke:none"/>
      <path class="l" d="M0 262 H300"/>
      <path class="l" d="M262 160 Q286 172 278 204"/>
      <rect class="r" x="196" y="206" width="38" height="66" rx="12"/>
      <rect class="r" x="128" y="206" width="38" height="66" rx="12"/>
      <ellipse class="r" cx="184" cy="168" rx="84" ry="66"/>
      <path class="r" d="M56 124 C40 160 44 196 34 218 C30 232 14 230 10 220 L4 234 C16 254 48 252 56 226 C64 204 66 186 82 170 Z"/>
      <circle class="r" cx="96" cy="124" r="54"/>
      <path class="r" d="M112 78 C160 56 186 96 174 136 C164 172 130 176 116 156 C104 136 100 104 112 78 Z"/>
      <path class="r" d="M66 164 C62 184 72 194 86 192 C80 186 80 176 84 168 Z"/>
      <circle class="d" cx="78" cy="114" r="7"/>
      <circle class="r" cx="216" cy="150" r="13"/>
      <circle class="r" cx="196" cy="188" r="10"/>
      <circle class="r" cx="238" cy="182" r="9"/>
      <circle class="r" cx="252" cy="48" r="26"/>`
  },
  {
    id: 'dinosaur', ime: 'Dinosaur',
    svg: `
      <rect class="r" x="0" y="256" width="300" height="44" style="stroke:none"/>
      <path class="l" d="M0 256 H300"/>
      <path class="r" d="M108 122 L112 88 L136 108 Z"/>
      <path class="r" d="M134 116 L148 78 L168 110 Z"/>
      <path class="r" d="M168 116 L190 82 L202 122 Z"/>
      <path class="r" d="M204 128 L236 108 L232 158 Z"/>
      <path class="r" d="M94 210 h36 v42 q0 14 -14 14 h-10 q-12 0 -12 -14 Z"/>
      <path class="r" d="M176 210 h36 v42 q0 14 -14 14 h-10 q-12 0 -12 -14 Z"/>
      <path class="r" d="M30 60 C44 34 92 34 98 70 C102 94 96 106 104 116 C130 100 188 102 214 138 C236 168 256 176 288 164 C282 200 244 216 214 212 C190 236 110 238 88 210 C68 184 74 146 66 118 C48 122 24 112 22 92 C20 78 24 70 30 60 Z"/>
      <path class="r" d="M96 196 C104 168 184 164 200 196 C190 222 110 226 96 196 Z"/>
      <circle class="d" cx="62" cy="66" r="7"/>
      <circle class="d" cx="32" cy="80" r="3.5"/>
      <path class="l" d="M28 98 Q48 106 62 94"/>
      <circle class="r" cx="136" cy="140" r="10"/>
      <circle class="r" cx="166" cy="134" r="8"/>
      <circle class="r" cx="192" cy="150" r="10"/>
      <circle class="r" cx="262" cy="44" r="24"/>`
  },
  {
    id: 'jednorog', ime: 'Jednorog',
    svg: `
      <path class="r" d="M150 84 C196 70 232 104 236 150 C240 190 262 204 246 236 C232 262 196 244 204 214 C208 196 188 184 190 158 Z"/>
      <path class="r" d="M182 120 C214 128 214 160 204 178 C194 196 208 216 190 230 C172 240 158 220 168 204 Z"/>
      <path class="r" d="M136 88 L166 88 C196 118 196 172 206 296 L92 296 C104 262 110 236 108 208 C84 222 50 224 38 204 C28 186 44 172 62 160 C78 128 100 98 136 88 Z"/>
      <path class="r" d="M38 204 C28 186 44 172 60 162 C74 172 80 194 72 214 C58 216 44 214 38 204 Z"/>
      <path class="r" d="M116 92 L76 14 L142 80 Z"/>
      <path class="l" d="M96 54 L109 46 M106 74 L125 62"/>
      <path class="r" d="M148 92 L166 40 L184 98 Z"/>
      <path class="r" d="M118 92 C104 104 96 122 104 140 C118 136 134 126 140 108 C152 112 164 106 166 92 C152 78 130 78 118 92 Z"/>
      <circle class="d" cx="100" cy="152" r="10"/>
      <circle cx="96" cy="148" r="3.5" style="fill:#fff;pointer-events:none"/>
      <circle class="d" cx="52" cy="184" r="4"/>
      <path class="l" d="M48 202 Q60 206 70 198"/>
      <circle class="r" cx="122" cy="180" r="12"/>
      <path class="r" d="M40 60 l6 14 15 1 -12 10 4 15 -13 -8 -13 8 4 -15 -12 -10 15 -1 Z"/>
      <path class="r" d="M252 40 l6 14 15 1 -12 10 4 15 -13 -8 -13 8 4 -15 -12 -10 15 -1 Z"/>`
  },
  {
    id: 'dvorac', ime: 'Dvorac',
    svg: `
      <rect class="r" x="0" y="254" width="300" height="46" style="stroke:none"/>
      <path class="l" d="M0 254 H300"/>
      <path class="l" d="M150 34 V8"/>
      <path class="r" d="M150 8 L182 18 L150 28 Z"/>
      <rect class="r" x="118" y="86" width="64" height="100"/>
      <path class="r" d="M106 90 L150 32 L194 90 Z"/>
      <rect class="r" x="34" y="126" width="54" height="132"/>
      <rect class="r" x="212" y="126" width="54" height="132"/>
      <path class="r" d="M22 130 L61 70 L100 130 Z"/>
      <path class="r" d="M200 130 L239 70 L278 130 Z"/>
      <path class="r" d="M88 258 V164 h20 v14 h20 v-14 h44 v14 h20 v-14 h20 V258 Z"/>
      <path class="r" d="M124 258 V222 A26 26 0 0 1 176 222 V258 Z"/>
      <path class="l" d="M150 197 V258"/>
      <circle class="d" cx="142" cy="230" r="3.5"/>
      <circle class="d" cx="158" cy="230" r="3.5"/>
      <path class="r" d="M138 140 V122 A12 12 0 0 1 162 122 V140 Z"/>
      <path class="r" d="M50 184 V164 A11 11 0 0 1 72 164 V184 Z"/>
      <path class="r" d="M228 184 V164 A11 11 0 0 1 250 164 V184 Z"/>
      <circle class="r" cx="34" cy="36" r="20"/>`
  },
  {
    id: 'torta', ime: 'Torta',
    svg: `
      <ellipse class="r" cx="150" cy="268" rx="130" ry="18"/>
      <rect class="r" x="46" y="192" width="208" height="74" rx="10"/>
      <rect class="r" x="82" y="122" width="136" height="72" rx="10"/>
      <path class="r" d="M46 204 Q46 192 58 192 H242 Q254 192 254 204 V214 q-13 20 -26 0 q-13 20 -26 0 q-13 20 -26 0 q-13 20 -26 0 q-13 20 -26 0 q-13 20 -26 0 q-13 20 -26 0 q-13 20 -26 0 Z"/>
      <path class="r" d="M82 134 Q82 122 94 122 H206 Q218 122 218 134 V142 q-11 18 -22.6 0 q-11 18 -22.6 0 q-11 18 -22.6 0 q-11 18 -22.6 0 q-11 18 -22.6 0 q-11 18 -23 0 Z"/>
      <rect class="r" x="106" y="76" width="14" height="46" rx="3"/>
      <rect class="r" x="143" y="66" width="14" height="56" rx="3"/>
      <rect class="r" x="180" y="76" width="14" height="46" rx="3"/>
      <path class="r" d="M113 40 C125 56 122 70 113 70 C104 70 101 56 113 40 Z"/>
      <path class="r" d="M150 30 C162 46 159 60 150 60 C141 60 138 46 150 30 Z"/>
      <path class="r" d="M187 40 C199 56 196 70 187 70 C178 70 175 56 187 40 Z"/>
      <circle class="r" cx="80" cy="244" r="10"/>
      <circle class="r" cx="115" cy="244" r="10"/>
      <circle class="r" cx="150" cy="244" r="10"/>
      <circle class="r" cx="185" cy="244" r="10"/>
      <circle class="r" cx="220" cy="244" r="10"/>
      <path class="r" d="M150 184 C130 170 134 156 143 158 Q148 159 150 165 Q152 159 157 158 C166 156 170 170 150 184 Z"/>`
  },
  {
    id: 'snjegovic', ime: 'Snjegović',
    svg: `
      <rect class="r" x="0" y="262" width="300" height="38" style="stroke:none"/>
      <path class="l" d="M0 262 H300"/>
      <path class="l" d="M107 162 L42 130 M58 142 L40 148 M58 142 L56 122 M193 162 L258 130 M242 142 L260 148 M242 142 L244 122"/>
      <circle class="r" cx="150" cy="222" r="60"/>
      <circle class="r" cx="150" cy="146" r="46"/>
      <circle class="r" cx="150" cy="86" r="38"/>
      <path class="r" d="M176 118 L202 124 L196 176 L174 170 Z"/>
      <path class="r" d="M112 108 Q150 134 188 108 L192 124 Q150 152 108 124 Z"/>
      <rect class="r" x="120" y="10" width="60" height="42" rx="5"/>
      <rect class="r" x="120" y="36" width="60" height="16"/>
      <rect class="r" x="100" y="50" width="100" height="13" rx="6"/>
      <circle class="d" cx="137" cy="82" r="5"/>
      <circle class="d" cx="163" cy="82" r="5"/>
      <path class="r" d="M148 88 L186 97 L148 102 Z"/>
      <path class="l" d="M132 106 Q144 114 156 108"/>
      <circle class="r" cx="150" cy="162" r="7"/>
      <circle class="r" cx="150" cy="206" r="8"/>
      <circle class="r" cx="150" cy="236" r="8"/>
      <circle class="r" cx="36" cy="44" r="9"/>
      <circle class="r" cx="80" cy="80" r="7"/>
      <circle class="r" cx="262" cy="50" r="9"/>
      <circle class="r" cx="226" cy="88" r="7"/>`
  },
  {
    id: 'balon', ime: 'Balon',
    svg: `
      ${oblakCrtez(54, 218)}
      ${oblakCrtez(248, 60)}
      <path class="l" d="M118 186 L128 232 M182 186 L172 232 M150 190 V232"/>
      <path class="r" d="M150 16 C84 16 52 62 56 106 C60 146 100 168 114 190 L186 190 C200 168 240 146 244 106 C248 62 216 16 150 16 Z"/>
      <path class="r" d="M150 16 C108 26 92 66 96 108 C98 146 118 168 128 190 L172 190 C182 168 202 146 204 108 C208 66 192 26 150 16 Z"/>
      <path class="r" d="M150 16 C134 34 128 70 130 108 C132 146 140 168 142 190 L158 190 C160 168 168 146 170 108 C172 70 166 34 150 16 Z"/>
      <rect class="r" x="110" y="184" width="80" height="14" rx="6"/>
      <path class="r" d="M122 232 H178 L172 276 Q171 284 162 284 H138 Q129 284 128 276 Z"/>
      <rect class="r" x="116" y="226" width="68" height="14" rx="6"/>
      <path class="l" d="M127 256 H173"/>`
  },
);
