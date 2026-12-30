// Alpine print. Paint the terrain once at high resolution and composite
// independently moving cable cars, birds and drifting clouds above it.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let paused = reduced.matches,
  terrain,
  lastPage = -1,
  oldLevel = 0;
function alpine(edition = 0) {
  const dusk = edition === 14,
    gold = edition === 6,
    autumn = edition === 10;
  const art = document.createElement("canvas");
  art.width = 2400;
  art.height = 720;
  const c = art.getContext("2d");
  c.scale(2, 2);
  let seed = 27 + edition * 37;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function polygon(points, color) {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  const fill = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  function jag(a, b, h) {
    if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 5) return [a];
    let mid = [
      (a[0] + b[0]) / 2 + (random() - 0.5) * h * 0.48,
      (a[1] + b[1]) / 2 + (random() - 0.5) * h,
    ];
    return jag(a, mid, h * 0.59).concat(jag(mid, b, h * 0.59));
  }
  const edge = (points, h) =>
    points
      .slice(1)
      .flatMap((p, i) => jag(points[i], p, h))
      .concat([points.at(-1)]);
  function hills(points, col, h = 14) {
    let path = edge(points, h);
    polygon([...path, [points.at(-1)[0], 360], [points[0][0], 360]], col);
    return path;
  }
  function peak(x, y, w, h, light, dark, shade) {
    let top = [x, y],
      bottom = [x - w, y + h],
      end = [x + w * 1.25, y + h],
      left = edge(
        [
          bottom,
          [x - 0.63 * w, y + 0.5 * h],
          [x - 0.43 * w, y + 0.44 * h],
          top,
        ],
        14,
      ),
      right = edge(
        [
          top,
          [x + 0.22 * w, y + 0.27 * h],
          [x + 0.36 * w, y + 0.25 * h],
          [x + 0.73 * w, y + 0.66 * h],
          end,
        ],
        11,
      ),
      spine = edge(
        [
          top,
          [x - 0.055 * w, y + 0.19 * h],
          [x + 0.13 * w, y + 0.48 * h],
          [x + 0.04 * w, y + 0.69 * h],
          [x + 0.22 * w, y + h],
        ],
        10,
      );
    polygon([...left, ...right], light);
    polygon([...right, ...spine.slice().reverse()], dark);
    c.save();
    c.clip();
    for (let i = 0; i < 19; i++) {
      let p = right[Math.floor(random() * right.length)];
      polygon(
        [
          ...edge(
            [
              p,
              [p[0] + random() * 23, p[1] + h * 0.37],
              [p[0] - w * 0.15, p[1] + h * 0.12],
            ],
            6,
          ),
        ],
        shade,
      );
    }
    c.restore();
    c.save();
    polygon([...left, ...spine], light);
    c.clip();
    for (let i = 0; i < 36; i++) {
      let p = left[Math.floor(random() * left.length)];
      polygon(
        edge(
          [
            p,
            [p[0] - random() * w * 0.18, p[1] + random() * h * 0.51],
            [p[0] + random() * w * 0.19, p[1] + random() * h * 0.18],
          ],
          8,
        ),
        i % 2 ? shade : dark,
      );
    }
    c.restore();
    polygon(
      [
        ...left,
        ...right,
        ...edge(
          [
            [x + w * 0.74, y + h * 0.7],
            [x + w * 0.38, y + h * 0.4],
            [x + w * 0.37, y + h * 0.53],
            [x + w * 0.19, y + h * 0.31],
            [x + w * 0.09, y + h * 0.29],
            [x + w * 0.16, y + h * 0.51],
            [x - w * 0.04, y + h * 0.21],
            [x - w * 0.13, y + h * 0.47],
            [x - w * 0.16, y + h * 0.33],
            [x - w * 0.35, y + h * 0.56],
            [x - w * 0.29, y + h * 0.4],
            [x - w * 0.66, y + h * 0.65],
            bottom,
          ],
          8,
        ),
      ],
      "#fff6dc",
    );
    polygon(
      edge(
        [
          top,
          [x + 0.22 * w, y + 0.27 * h],
          [x + 0.36 * w, y + 0.25 * h],
          [x + 0.55 * w, y + 0.48 * h],
          [x + 0.2 * w, y + 0.32 * h],
          [x + 0.1 * w, y + 0.28 * h],
          [x + 0.16 * w, y + 0.51 * h],
          [x - 0.04 * w, y + 0.21 * h],
        ],
        6,
      ),
      "#bcd8d3",
    );
  }
  // sky and sun
  const sky = c.createLinearGradient(0, 0, 0, 290);
  sky.addColorStop(
    0,
    dusk ? "#142447" : gold ? "#f39a69" : autumn ? "#84a7bd" : "#72bfce",
  );
  sky.addColorStop(1, dusk ? "#ee9586" : gold ? "#fff0b3" : "#f6e9ba");
  fill(0, 0, 1200, 360, sky);
  c.fillStyle = dusk ? "#fff1b2" : gold ? "#fff2b7" : "#ffba53";
  c.beginPath();
  c.arc(
    edition ? { 4: 1030, 6: 740, 10: 855, 13: 768, 14: 733 }[edition] : 780,
    dusk ? 69 : 108,
    dusk ? 25 : 67,
    0,
    7,
  );
  c.fill();
  for (let i = 0; i < 16; i++) {
    let x = 370 + random() * 860,
      y = 45 + random() * 132;
    for (let j = 0; j < 6; j++)
      fill(
        x + random() * 60,
        y + random() * 8,
        15 + random() * 80,
        0.4 + random() * 2,
        "#fff5db99",
      );
  }
  hills(
    [
      [230, 216],
      [412, 137],
      [480, 175],
      [570, 93],
      [655, 174],
      [740, 140],
      [845, 182],
      [960, 99],
      [1037, 155],
      [1140, 64],
      [1200, 120],
    ],
    "#8cbbbc",
    20,
  );
  peak(edition ? 609 : 553, 113, 173, 167, "#82b1b4", "#4b8c9e", "#699eac");
  peak(
    edition === 13 ? 994 : 898,
    123,
    186,
    156,
    "#8ab8b8",
    "#4f8c9a",
    "#659ea6",
  );
  peak(
    edition ? { 4: 735, 6: 638, 10: 725, 13: 657, 14: 605 }[edition] : 681,
    edition ? 84 : 59,
    220,
    224,
    "#518fa3",
    "#225b76",
    "#37758c",
  );
  peak(
    edition === 4 ? 960 : 1097,
    edition === 10 ? 57 : 97,
    195,
    171,
    "#4d8999",
    "#235974",
    "#427d91",
  );
  hills(
    [
      [265, 198],
      [425, 153],
      [540, 190],
      [640, 254],
      [750, 262],
      [848, 218],
      [937, 201],
      [1051, 145],
      [1200, 215],
    ],
    "#357782",
    13,
  );
  hills(
    [
      [247, 197],
      [409, 187],
      [512, 227],
      [664, 272],
      [760, 269],
      [873, 259],
      [1015, 222],
      [1200, 194],
    ],
    "#226171",
    12,
  );
  fill(0, 270, 1200, 90, "#87c7bd");
  for (let i = 0; i < 520; i++)
    fill(
      430 + random() * 700,
      270 + random() * 90,
      random() * 35,
      random() * 1.7,
      i % 3 ? "#46989b88" : "#ffe4a477",
    );
  function pine(x, y, h, col) {
    fill(x - h * 0.005, y - h, h * 0.01, h, col);
    for (let j = 0; j < 12; j++) {
      let a = y - h + j * h * 0.065,
        b = h * (0.03 + j * 0.014) * (0.8 + random() * 0.5);
      polygon(
        [
          [x, a],
          [x - b, a + h * 0.22],
          [x, a + h * 0.125],
          [x + b, a + h * 0.21],
        ],
        col,
      );
    }
  }
  function forest(points, col, H) {
    let path = hills(points, col, 6);
    for (let k = 1; k < path.length; k++) {
      let [x, y] = path[k];
      pine(x, y + 2, H * (0.13 + random() * 0.82), col);
    }
  }
  forest(
    [
      [238, 234],
      [436, 234],
      [556, 270],
      [636, 298],
      [753, 321],
      [818, 366],
    ],
    "#205261",
    28,
  );
  forest(
    [
      [724, 370],
      [861, 310],
      [1012, 275],
      [1133, 213],
      [1200, 182],
    ],
    "#17495a",
    34,
  );
  forest(
    [
      [770, 372],
      [924, 333],
      [1034, 294],
      [1200, 225],
    ],
    "#0c3743",
    68,
  );
  forest(
    [
      [240, 260],
      [430, 267],
      [594, 346],
      [630, 370],
    ],
    "#143e48",
    53,
  );
  for (let x = 1080; x < 1220; x += 17)
    pine(x, 330, 80 + (x - 1080) * 0.48 + random() * 119, "#092d38");
  for (let x = 380; x < 539; x += 10)
    pine(x, 368, 60 + random() * 107, "#123640");
  if (edition) {
    // Grade the print before the foreground illustration, keeping its paper texture.
    if (dusk) {
      const wash = c.createLinearGradient(0, 65, 0, 330);
      wash.addColorStop(0, "#10194222");
      wash.addColorStop(0.35, "#29265188");
      wash.addColorStop(1, "#0b1b3add");
      fill(0, 0, 1200, 360, wash);
    } else if (gold || autumn) {
      c.globalCompositeOperation = "soft-light";
      fill(0, 0, 1200, 360, gold ? "#ff9245" : "#f6b36d");
      c.globalCompositeOperation = "source-over";
    }
  }
  if (dusk) {
    // Paint the school into the hillside before the paper grain.
    const ink = "#101e32",
      blue = "#52657e",
      snow = "#f9dac0";
    const poly = (points, col) => polygon(points, col);
    function lamp(x, y, r, alpha) {
      const halo = c.createRadialGradient(x, y, 0, x, y, r);
      halo.addColorStop(0, "rgba(255,170,76," + alpha + ")");
      halo.addColorStop(1, "rgba(255,139,35,0)");
      fill(x - r, y - r, 2 * r, 2 * r, halo);
    }
    function windowPane(x, y, w, h, lit) {
      fill(x - 1.5, y - 2, w + 3, h + 4, ink);
      fill(x, y, w, h, lit ? "#ffbf62" : "#344563");
      if (lit) {
        fill(x, y, w, h * 0.4, "#ffdf94");
        lamp(x + w / 2, y + h / 2, w * 1.8, 0.24);
      }
      fill(x + w / 2 - 0.5, y, 1, h, "#442e34");
      fill(x, y + h * 0.4, w, 1, "#442e34");
      fill(x - 2, y + h + 1, w + 4, 1.2, "#a27b6b");
    }
    function hall(x, y, k, front, side) {
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      poly(
        [
          [0, 0],
          [0, -46],
          [31, -78],
          [63, -45],
          [63, 0],
        ],
        front,
      );
      poly(
        [
          [63, 0],
          [63, -45],
          [144, -53],
          [144, -7],
        ],
        side,
      );
      for (let j = 0; j < 10; j++) {
        fill(0, -43 + j * 4, 63, 0.7, "#301a2938");
        poly(
          [
            [63, -44 + j * 4],
            [144, -52 + j * 4],
            [144, -51 + j * 4],
            [63, -43 + j * 4],
          ],
          "#101a2826",
        );
      }
      poly(
        [
          [31, -83],
          [114, -89],
          [151, -54],
          [65, -43],
        ],
        ink,
      );
      poly(
        [
          [31, -83],
          [114, -90],
          [150, -58],
          [65, -49],
        ],
        blue,
      );
      poly(
        [
          [31, -83],
          [114, -90],
          [118, -86],
          [36, -78],
        ],
        snow,
      );
      for (let j = 0; j < 8; j++) {
        const xx = 40 + j * 10;
        poly(
          [
            [xx, -79 - j * 0.9],
            [xx + 28, -51 - j],
            [xx + 29, -51 - j],
            [xx + 1, -79 - j * 0.9],
          ],
          "#263950",
        );
      }
      poly(
        [
          [-8, -41],
          [31, -83],
          [69, -47],
          [64, -43],
          [31, -74],
          [-4, -38],
        ],
        ink,
      );
      poly(
        [
          [-8, -42],
          [31, -85],
          [67, -50],
          [31, -80],
          [-6, -41],
        ],
        snow,
      );
      fill(0, -44, 63, 3, ink);
      fill(0, -8, 63, 8, ink);
      for (const a of [3, 20, 41, 58]) fill(a, -41, 2, 41, "#392432");
      for (const a of [8, 46]) windowPane(a, -33, 9, 17, true);
      fill(24, -35, 15, 35, ink);
      fill(26, -32, 11, 29, "#664032");
      windowPane(27, -31, 9, 11, true);
      for (let i = 0; i < 5; i++)
        windowPane(70 + i * 15, -36 - i * 1.45, 8, 17, i !== 3);
      fill(16, -4, 31, 4, ink);
      fill(13, 0, 37, 3, "#7b7481");
      fill(9, 3, 45, 3, "#313b51");
      c.restore();
    }
    for (let i = 0; i < 40; i++) {
      const x = 700 + random() * 160,
        y = 261 + random() * 9;
      fill(x, y, random() * 2 + 0.7, 1.2, "#ffc178");
      lamp(x, y, 4, 0.35);
    }
    for (let i = 0; i < 63; i++)
      fill(
        691 + random() * 94,
        272 + random() * 60,
        random() * 11,
        0.7,
        "#f7cb872f",
      );
    hills(
      [
        [705, 363],
        [828, 311],
        [894, 285],
        [984, 275],
        [1090, 260],
        [1200, 245],
      ],
      "#131f33",
      9,
    );
    poly(
      [
        [763, 352],
        [870, 300],
        [923, 282],
        [1045, 276],
        [1005, 297],
        [932, 301],
        [882, 316],
      ],
      "#465271",
    );
    for (let n = 0; n < 27; n++)
      pine(
        1061 + random() * 136,
        282 + random() * 15,
        36 + random() * 108,
        "#0d2033",
      );
    hall(1015, 278, 0.69, "#845545", "#503c46");
    fill(988, 171, 11, 42, ink);
    fill(988, 171, 4, 42, "#9d6960");
    fill(986, 169, 15, 4, "#16233a");
    hall(879, 291, 1.18, "#ae6950", "#654451");
    // Bell loft with a suspended brass bell.
    fill(909, 168, 25, 32, "#773e37");
    fill(912, 170, 15, 22, ink);
    poly(
      [
        [915, 186],
        [918, 176],
        [922, 176],
        [925, 186],
      ],
      "#fcac49",
    );
    fill(914, 185, 12, 2, "#ffdb82");
    poly(
      [
        [901, 169],
        [918, 138],
        [943, 167],
      ],
      ink,
    );
    poly(
      [
        [902, 168],
        [918, 138],
        [917, 166],
      ],
      "#98a4ac",
    );
    fill(917, 126, 1.7, 14, ink);
    c.beginPath();
    c.arc(915.5, 222, 9, 0, Math.PI * 2);
    c.fillStyle = ink;
    c.fill();
    c.beginPath();
    c.arc(915.5, 222, 7, 0, Math.PI * 2);
    c.fillStyle = "#ffe2a4";
    c.fill();
    fill(915, 217, 1.4, 6, ink);
    fill(911, 222, 5, 1.4, ink);
    poly(
      [
        [908, 297],
        [930, 297],
        [873, 317],
        [966, 342],
        [946, 360],
        [898, 360],
        [941, 343],
        [852, 317],
      ],
      "#928991",
    );
    for (const [x, y] of [
      [898, 297],
      [866, 310],
      [894, 327],
      [947, 349],
    ]) {
      fill(x, y - 14, 2, 17, ink);
      fill(x - 1, y - 17, 4, 5, "#ffcd71");
      lamp(x, y - 15, 16, 0.64);
    }
    for (let i = 0; i < 33; i++)
      pine(1024 + random() * 192, 365, 40 + random() * 84, "#091928");
    for (let i = 0; i < 30; i++)
      pine(650 + random() * 199, 374, 18 + random() * 62, "#0c2032");
    pine(851, 321, 109, ink);
    pine(868, 324, 72, ink);
    pine(1097, 323, 151, "#0d1c2d");
  }

  // Warm paper on the type side of the poster.
  let fog = c.createLinearGradient(
    edition ? 380 : 225,
    0,
    edition ? 715 : 585,
    0,
  );
  fog.addColorStop(0, "#fff2d3");
  fog.addColorStop(0.29, "#fff2d3ea");
  fog.addColorStop(0.67, "#fff2d363");
  fog.addColorStop(1, "#fff2d300");
  if (dusk) {
    fog = c.createLinearGradient(370, 0, 730, 0);
    fog.addColorStop(0, "#11243a");
    fog.addColorStop(1, "#11243a00");
  }
  fill(0, 0, edition ? 715 : 595, 360, fog);
  let pixels = c.getImageData(0, 0, 2400, 720),
    arr = pixels.data;
  for (let i = 0; i < arr.length; i += 4) {
    let n = (random() - 0.5) * 24;
    for (let j = 0; j < 3; j++) arr[i + j] += n;
  }
  c.putImageData(pixels, 0, 0);
  return art;
}
function cabin() {
  return `<g class="swing" stroke="#112f35" stroke-width="3" stroke-linejoin="round">
 <path d="M-19 3L19-3M-16 8L18 2" stroke-width="6"/><circle cx="-14" cy="1" r="4"/><circle cx="13" cy="-3" r="4"/>
 <path d="M0 3 Q-16 30 0 39L0 49" stroke-width="6" fill="none"/>
 <path d="M-23 50L-20 43H19L24 50Z" fill="#173841"/>
 <path d="M-50 61L-39 52L22 47L46 55L53 92L48 116L32 127L-33 132L-52 118L-56 91Z" fill="#f9582b"/>
 <path d="M20 48L46 55L53 92L48 116L32 127L26 101Z" fill="#b4301f" stroke="none"/>
 <path d="M-54 94L28 90L52 86L52 93L28 98L-54 102Z" fill="#ffe7b0" stroke="none"/>
 <path d="M-45 65L-17 62L-17 91L-50 94ZM-11 62L15 60L20 88L-11 91ZM24 60L41 63L47 85L29 87Z" fill="#163e4b"/>
 <path d="M-43 67L-26 65L-48 87ZM-10 65L11 62L-9 82Z" fill="#82c2ca" stroke="none"/>
 <path d="M-53 61L-43 53L19 47L46 54L21 55Z" fill="#ffca7b"/>
 <path d="M-37 131L32 126L25 132L-31 137Z" fill="#122e37"/>
 <text x="-27" y="121" fill="#fff3cc" stroke="none" font-size="18" font-family="Barlow">0${Math.min(9, (1 + (decide(s, alg) ?? 9) / 3) | 0)}</text>
 </g>`;
}
function scenery() {
  return `<div class="scenery" aria-hidden="true"><canvas id="land"></canvas><svg viewBox="0 0 1200 360" preserveAspectRatio="none">
 <g class="clouds" fill="#fff7df"><path d="M430 77h152l-41-6q-11-20-33-12q-26-34-54 9zM807 103h92l-21-5q-16-19-32-4zM1030 49h129l-37-7q-29-29-50 1z"/></g>
 <g class="flock" stroke="#16353d" stroke-width="2.5" fill="none">${[0, 1, 2, 3, 4].map((n) => `<g transform="translate(${539 + n * 18},${36 + [14, 6, 19, 1, 10][n]})"><path class="bird" style="animation-delay:-${n * 0.23}s" d="M-7 -2Q-2 -2 0 2Q2 -2 7 -3"/></g>`).join("")}</g>
 <defs><linearGradient id="cable"><stop offset="0" stop-color="#112f35" stop-opacity="0"/><stop offset=".2" stop-color="#112f35"/></linearGradient></defs><path d="M390 203L1200 -5M390 207L1200 -1" stroke="url(#cable)" stroke-width="1.65" fill="none"/>
 <g class="tram"><g transform="scale(1.04)">${cabin()}</g></g><g class="smalltram"><g transform="scale(.42)">${cabin()}</g></g>
 </svg></div>`;
}
function motion() {
  paused = !paused;
  try {
    localStorage.setItem("al.motion", paused ? "off" : "on");
  } catch {}
  document.body.classList.toggle("paused", paused);
  let b = $("motion");
  if (b) {
    b.innerHTML = icon(paused ? "Play" : "Pause", 15);
    b.setAttribute("aria-label", paused ? "Play animation" : "Pause animation");
  }
}
function landscape() {
  let canvas = $("land");
  document.body.classList.toggle("paused", paused);
  if (canvas) {
    terrain ??= alpine();
    canvas.width = terrain.width;
    canvas.height = terrain.height;
    canvas.getContext("2d").drawImage(terrain, 0, 0);
    let progress = $("completion");
    if (progress && !paused)
      progress.animate(
        [{ width: oldLevel + "%" }, { width: sum(s.m) * 12.5 + "%" }],
        { duration: 650, easing: "ease-out" },
      );
    oldLevel = sum(s.m) * 12.5;
  }
  if (lastPage !== page && !paused)
    $("main").firstElementChild.animate(
      [
        { opacity: 0.35, transform: "translateY(12px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 340, easing: "ease-out" },
    );
  lastPage = page;
}
function celebrate(el) {
  for (let i = 0; i < 22; i++) {
    let chip = document.createElement("i");
    chip.style.cssText =
      "position:absolute;left:48%;top:20%;width:6px;height:10px;pointer-events:none;background:" +
      colors[i % 4];
    el.appendChild(chip);
    let x = (Math.random() - 0.5) * 350;
    chip.animate(
      [
        { transform: "translateY(0)" },
        {
          transform: "translate(" + x + "px,-50px) rotate(160deg)",
          offset: 0.35,
        },
        {
          transform: "translate(" + x + "px,150px) rotate(420deg)",
          opacity: 0,
        },
      ],
      { duration: 750 + Math.random() * 350 },
    ).onfinish = () => chip.remove();
  }
}
let trial;
function playground() {
  trial = [...s.m];
  return (
    '<section class="sandbox"><div class="between"><h2>Try a different learner state</h2>' +
    btn("Reset levels", "resetTrial()", "RotateCcw", "flat") +
    "</div><p>Change one or more levels to replay " +
    alg +
    ' with the same response and budget. Your session stays unchanged.</p><div class="adjust">' +
    TOP.map(
      (x, i) =>
        "<label>" +
        x +
        '<select aria-label="' +
        x +
        ' mastery" onchange="trial[' +
        i +
        ']=this.selectedIndex;previewTrial()">' +
        options(LEV, LEV[s.m[i]]) +
        "</select></label>",
    ).join("") +
    '</div><div id="pipeline">' +
    flow() +
    "</div></section>"
  );
}
function flow() {
  const state = { ...s, m: [...trial] },
    e = explain(state, alg);
  const items = [
    ["Layers", "Mastery", sum(trial) + "/8 points"],
    ["Route", "Path agent", e ? TOP[(e.a / 3) | 0] : "Ended"],
    ["SlidersHorizontal", "Practice agent", e ? DIF[e.a % 3] : "—"],
    ["Cpu", "Q-value", e ? (e.seen ? num(e.q[e.a]) : "0 · Unseen") : "—"],
  ];
  return items
    .map(
      ([ic, title, result], i) =>
        '<div class="row node" style="--delay:' +
        i * 0.16 +
        's">' +
        tile(ic, i) +
        "<div><small>" +
        title +
        "</small><b>" +
        result +
        "</b></div></div>",
    )
    .join('<div class="wire"></div>');
}
function previewTrial() {
  $("pipeline").innerHTML = flow();
  if ($("scores")) $("scores").innerHTML = policyGrid();
}
function resetTrial() {
  trial = [...s.m];
  document
    .querySelectorAll(".adjust select")
    .forEach((x, i) => (x.selectedIndex = trial[i]));
  previewTrial();
}
