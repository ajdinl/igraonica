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
