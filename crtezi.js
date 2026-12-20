// Bojanke. Svaki crtež je SVG 300x300.
// class="r" = dio koji se boji, class="d" = tamni detalj, class="l" = linija.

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

// Oblak za crteže (širina oko 120).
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
