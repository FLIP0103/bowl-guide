// Line drawings for the Daily page, built as SVG strings: food, pots, bowls and shopping packs seen on the counter, and a side-view figure doing the exercises. A fixed seed per drawing keeps every picture the same on each visit.

function seeded(seed) {
  let state = seed;
  return function () {
    state = state + 0x6D2B79F5 | 0;
    let value = Math.imul(state ^ state >>> 15, 1 | state);
    value ^= value + Math.imul(value ^ value >>> 7, 61 | value);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
}

function num(value) {
  return value.toFixed(1);
}

function svg(width, height, label, body) {
  const name = label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true"';
  return '<svg class="draw" viewBox="0 0 ' + width + ' ' + height + '" ' + name + '>' + body + '</svg>';
}

function group(x, y, angle, scale, body) {
  return '<g transform="translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + scale + ')">' + body + '</g>';
}

function path(d, extra) {
  return '<path d="' + d + '" ' + (extra || '') + '/>';
}

function circle(x, y, radius, extra) {
  return '<circle cx="' + num(x) + '" cy="' + num(y) + '" r="' + radius + '" ' + (extra || '') + '/>';
}

function flat(colour) {
  return 'fill="' + colour + '" stroke="none"';
}

function shape(d, colour, shift) {
  const offset = shift === undefined ? 2.5 : shift;
  const touch = colour ? path(d, flat(colour) + ' transform="translate(' + offset + ' ' + offset + ')"') : '';
  return path(d, flat('#fff')) + touch + path(d);
}

function smooth(points) {
  const count = points.length;
  let d = 'M' + num(points[0][0]) + ' ' + num(points[0][1]);
  for (let i = 0; i < count; i += 1) {
    const before = points[(i + count - 1) % count];
    const start = points[i];
    const end = points[(i + 1) % count];
    const after = points[(i + 2) % count];
    d += 'C' + num(start[0] + (end[0] - before[0]) / 6) + ' ' + num(start[1] + (end[1] - before[1]) / 6);
    d += ' ' + num(end[0] - (after[0] - start[0]) / 6) + ' ' + num(end[1] - (after[1] - start[1]) / 6);
    d += ' ' + num(end[0]) + ' ' + num(end[1]);
  }
  return d + 'Z';
}

function oval(cx, cy, rx, ry, random, wobble, count) {
  const points = [];
  const total = count || 14;
  for (let i = 0; i < total; i += 1) {
    const angle = i / total * Math.PI * 2;
    const size = 1 + (random() - 0.5) * 2 * (wobble === undefined ? 0.006 : wobble);
    points.push([cx + Math.cos(angle) * rx * size, cy + Math.sin(angle) * ry * size]);
  }
  return smooth(points);
}

function round(cx, cy, radius, random, wobble, count) {
  return oval(cx, cy, radius, radius, random, wobble, count);
}

function scallop(cx, cy, radius, bumps, random) {
  const start = random() * 6.3;
  const points = [];
  for (let i = 0; i < bumps; i += 1) {
    const angle = start + (i + (random() - 0.5) * 0.5) / bumps * Math.PI * 2;
    const size = radius * (0.84 + random() * 0.2);
    points.push([cx + Math.cos(angle) * size, cy + Math.sin(angle) * size]);
  }
  let d = 'M' + num(points[0][0]) + ' ' + num(points[0][1]);
  for (let i = 0; i < bumps; i += 1) {
    const next = points[(i + 1) % bumps];
    const curve = num(Math.hypot(next[0] - points[i][0], next[1] - points[i][1]) * (0.54 + random() * 0.12));
    d += 'A' + curve + ' ' + curve + ' 0 0 1 ' + num(next[0]) + ' ' + num(next[1]);
  }
  return d + 'Z';
}

function pick(list, random) {
  return list[Math.floor(random() * list.length)];
}

function grain(x, y, angle, outlined, random) {
  const colour = pick(['#e2bb86', '#d7a768', '#ebcd9d'], random);
  if (!outlined) {
    return group(num(x), num(y), num(angle), 1, path('M-5 0C-3-3 3-3 5 0C3 3-3 3-5 0Z', flat(colour)));
  }
  const d = 'M-7 0C-4-4.4 4-4.4 7 0C4 4.4-4 4.4-7 0Z';
  return group(num(x), num(y), num(angle), 1, path(d, flat(colour) + ' transform="translate(1.3 1.3)"') + path(d, 'class="fine"'));
}

function lentil(x, y, angle, outlined, random) {
  const colour = pick(['#b39a4e', '#a98552', '#97914a'], random);
  if (!outlined) return group(num(x), num(y), num(angle), 1, '<ellipse rx="4" ry="3.500" ' + flat(colour) + '/>');
  const disc = '<ellipse cx="1.200" cy="1.200" rx="5.800" ry="5" ' + flat(colour) + '/><ellipse class="fine" rx="5.800" ry="5"/>';
  return group(num(x), num(y), num(angle), 1, disc + path('M-2.800-.8q1-2 3.400-2.100', 'class="fine"'));
}

function riceBed(cx, cy, rx, ry, random, skip) {
  const step = 10.5;
  let flatGrains = '';
  let linedGrains = '';
  for (let row = -Math.ceil(ry / step); row <= ry / step; row += 1) {
    for (let column = -Math.ceil(rx / step); column <= rx / step; column += 1) {
      const x = cx + (column + (row % 2) / 2 + (random() - 0.5) * 0.5) * step;
      const y = cy + (row + (random() - 0.5) * 0.5) * step;
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 0.92) continue;
      if (skip && skip(x, y)) continue;
      const outlined = random() < 0.2;
      const item = random() < 0.16 ? lentil(x, y, random() * 180, outlined, random) : grain(x, y, random() * 180, outlined, random);
      if (outlined) linedGrains += item;
      else flatGrains += item;
    }
  }
  return path(oval(cx, cy, rx, ry, random, 0.004, 28), flat('#f7e9cd')) + flatGrains + linedGrains;
}

function budEdge(cx, cy, radius, start, random) {
  let angle = start;
  let d = 'M' + num(cx + Math.cos(angle) * radius) + ' ' + num(cy + Math.sin(angle) * radius);
  for (let i = 0; i < 3; i += 1) {
    angle += 0.55 + random() * 0.4;
    const size = num(radius * (0.3 + random() * 0.1));
    d += 'A' + size + ' ' + size + ' 0 0 1 ' + num(cx + Math.cos(angle) * radius) + ' ' + num(cy + Math.sin(angle) * radius);
  }
  return path(d, 'class="fine"');
}

function budMarks(cx, cy, radius, count, random) {
  let marks = '';
  for (let i = 0; i < count; i += 1) {
    const angle = i / count * Math.PI * 2 + random();
    const x = cx + Math.cos(angle) * radius * 0.42;
    const y = cy + Math.sin(angle) * radius * 0.42;
    marks += path(scallop(x, y, radius * (0.2 + random() * 0.1), 6, random), flat('#98c25a'));
    marks += circle(cx + Math.cos(angle + 1) * radius * 0.62, cy + Math.sin(angle + 1) * radius * 0.62, 1.2, flat('#3f5a1c'));
  }
  if (radius < 22) return marks;
  const start = random() * 6.3;
  return marks + budEdge(cx, cy, radius * 0.62, start, random) + budEdge(cx, cy, radius * 0.3, start + 2.6, random);
}

function floret(x, y, radius, angle, random) {
  const stalk = 'M-6-19C14-13 26-11 37-13L50-22C55-25 61-21 58-15L50-6L60-4C66-2 66 10 60 12C54 15 45 12 36 12C24 12 12 17-6 21Z';
  const stem = shape(stalk, '#c3d992', 2) + path('M18-1C30 0 38-3 47-13M30 1C40 3 49 4 57 4', 'class="fine"');
  const colour = pick(['#74a737', '#85b546', '#699a31'], random);
  const crown = shape(scallop(x, y, radius, 8 + Math.floor(random() * 5), random), colour, 3);
  return group(x, y, angle, radius / 40, stem) + crown + budMarks(x, y, radius, 3 + Math.floor(random() * 3), random);
}

function sideFloret(x, y, size, angle, random) {
  const trunk = 'M-44-9C-30-9-20-9-12-13C-6-22 2-30 14-33L22-22C14-20 8-15 6-9C14-11 22-11 32-9L32 7C22 7 14 8 8 10C10 16 16 20 24 24L14 34C4 30-6 22-12 13C-22 9-32 10-44 11C-49 6-49-4-44-9Z';
  let body = shape(trunk, '#c3d992') + '<ellipse cx="-44" cy="1" rx="4" ry="10" fill="#e3eec4"/>';
  body += path('M-34-2C-20-3-10-4 4-16M-32 4C-16 3 0 0 18-1M-14 5C-6 10 2 18 12 24', 'class="fine"');
  for (const [a, b, radius] of [[28, -28, 19], [29, 28, 17], [43, 0, 23]]) {
    body += shape(scallop(a, b, radius, 8, random), pick(['#74a737', '#85b546'], random), 3);
    body += budMarks(a, b, radius, 3, random);
  }
  return group(x, y, angle, size, body);
}

function slice(x, y, length, width, angle) {
  const h = length / 2;
  const w = width / 2;
  const outer = smooth([[-h, 0], [-h * 0.72, -w * 0.9], [-h * 0.1, -w * 1.05], [h * 0.55, -w * 0.9], [h, -w * 0.3], [h * 0.9, w * 0.55], [h * 0.25, w * 0.85], [-h * 0.45, w * 0.8], [-h * 0.9, w * 0.55]]);
  const inner = smooth([[-h * 0.86, w * 0.12], [-h * 0.6, -w * 0.45], [-h * 0.05, -w * 0.58], [h * 0.52, -w * 0.45], [h * 0.84, -w * 0.05], [h * 0.76, w * 0.45], [h * 0.2, w * 0.66], [-h * 0.45, w * 0.62], [-h * 0.78, w * 0.44]]);
  let fibres = '';
  for (let i = -2; i <= 2; i += 1) {
    fibres += 'M' + num(i * h * 0.27 - h * 0.1) + ' ' + num(-w * 0.3) + 'q' + num(h * 0.16) + ' ' + num(w * 0.25) + ' ' + num(h * 0.2) + ' ' + num(w * 0.72);
  }
  const body = path(outer, flat('#cf8f3d')) + path(inner, flat('#fdf6e8')) + path(fibres, 'class="fine" style="stroke:#c79b66"') + path(outer);
  return group(x, y, angle, 1, body);
}

function eggHalf(x, y, angle, scale) {
  const white = 'M0-37C17-37 29-10 29 8C29 27 16 37 0 37S-29 27-29 8C-29-10-17-37 0-37Z';
  const yolk = circle(0, 8, 15, flat('#f4ac18') + ' transform="translate(2 2)"') + circle(0, 8, 15);
  return group(x, y, angle, scale, shape(white, '#f1ead6', 3) + yolk + path('M-8 5q2-7 9-8', 'class="fine" style="stroke:#fff"'));
}

function wholeEgg(x, y, angle, scale) {
  const d = 'M0-27C13-27 22-7 22 6C22 20 12 28 0 28S-22 20-22 6C-22-7-13-27 0-27Z';
  return group(x, y, angle, scale, shape(d, '#f0dfc0', 3) + path('M-12 0q2-11 9-15', 'class="fine"'));
}

function walnut(x, y, angle, scale) {
  const points = [];
  for (let i = 0; i < 20; i += 1) {
    const turn = i / 20 * Math.PI * 2 - Math.PI / 2;
    let size = i % 2 ? 1.06 : 0.94;
    if (i % 10 === 0) size = 0.8;
    points.push([Math.cos(turn) * 22 * size, Math.sin(turn) * 27 * size]);
  }
  const seam = 'M-2-21C-7-12 1-7-3 1S1 13-2 22M3-21C-1-12 7-7 3 1S7 13 3 22';
  const folds = 'M7-15q9 1 6 8q9 0 4 9q6 6-3 9q0 7-8 5M-7-15q-9 1-6 8q-9 0-4 9q-6 6 3 9q0 7 8 5M5-3q6-3 8 4M-6 4q-6 3-9-3';
  return group(x, y, angle, scale, shape(smooth(points), '#bd8a55', 3) + path(seam, 'class="fine"') + path(folds, 'class="fine"'));
}

function halfApple(x, y, angle, scale) {
  const d = 'M0-29C9-41 38-36 39-3C39 25 19 43 7 37Q0 34-7 37C-19 43-39 25-39-3C-38-36-9-41 0-29Z';
  let body = shape(d, '#cf4436', 3) + path(d, flat('#fcf3d9') + ' transform="scale(.86)"');
  body += path('M0-19C13-13 17 5 0 20C-17 5-13-13 0-19ZM0-29L0-19M0 20L0 34', 'class="fine"') + path('M0-30q0-12 8-17');
  body += path('M-5-2q-5 6-1 10q5-3 1-10ZM6-2q5 6 1 10q-5-3-1-10Z', flat('#6b4226'));
  return group(x, y, angle, scale, body);
}

function rim(cx, cy, radius, gap, random) {
  return shape(round(cx, cy, radius, random, 0.005), '') + path(round(cx, cy, radius - gap, random, 0.006));
}

function water(cx, cy, radius, random) {
  return path(round(cx, cy, radius, random, 0.012, 22), 'fill="#d2e9f4" style="stroke:#3f93bd"');
}

function ripples(d) {
  return path(d, 'style="stroke:#3f93bd"');
}

function arrow(x1, y1, cx, cy, x2, y2) {
  const angle = Math.atan2(y2 - cy, x2 - cx);
  let head = '';
  for (const turn of [2.6, -2.6]) {
    head += 'M' + x2 + ' ' + y2 + 'l' + num(Math.cos(angle + turn) * 13) + ' ' + num(Math.sin(angle + turn) * 13);
  }
  return path('M' + x1 + ' ' + y1 + 'Q' + cx + ' ' + cy + ' ' + x2 + ' ' + y2) + path(head);
}

function chickenFan(x, y, scale) {
  const slices = [[-60, 33, 86, 38, 80], [-30, 27, 108, 42, 71], [-1, 17, 122, 43, 63], [30, 5, 120, 43, 56], [60, -8, 104, 41, 50], [87, -24, 74, 36, 44]];
  return group(x, y, 0, scale, slices.map(([a, b, length, width, angle]) => slice(a, b, length, width, angle)).join(''));
}

function heroBowl(type) {
  const random = seeded(7);
  const egg = type === 'egg';
  let body = rim(207, 196, 182, 15, random) + riceBed(207, 196, 162, 162, random);
  body += sideFloret(168, 88, 0.8, 196, random) + sideFloret(322, 208, 0.84, -24, random);
  body += floret(240, 84, 40, 215, random) + floret(314, 132, 37, 20, random) + floret(244, 158, 31, 160, random);
  if (egg) {
    body += eggHalf(174, 296, -28, 1.12) + eggHalf(236, 318, 12, 1.12) + eggHalf(271, 250, 38, 1.12) + eggHalf(328, 272, 68, 1.05);
  } else {
    body += chickenFan(226, 271, 1);
  }
  body += walnut(34, 362, -38, 0.95) + walnut(82, 384, 58, 0.82) + walnut(23, 309, 12, 0.6) + halfApple(379, 362, -28, 0.95);
  const protein = egg ? 'halved boiled eggs' : 'sliced chicken';
  return svg(430, 406, 'Bowl of brown rice and lentils with broccoli, ' + protein + ', with walnuts and half an apple', body);
}

function riceStart() {
  const random = seeded(11);
  let body = rim(80, 150, 77, 15, random);
  for (let i = 0; i < 56; i += 1) {
    const angle = i * 2.4;
    const distance = Math.sqrt(i / 56) * 54;
    const x = 80 + Math.cos(angle) * distance;
    const y = 150 + Math.sin(angle) * distance;
    if (Math.hypot(x - 100, y - 130) > 21) body += lentil(x, y, random() * 180, true, random);
  }
  body += shape(smooth([[91, 128], [97, 121], [106, 123], [111, 132], [103, 138], [94, 136]]), '#9a9ea3', 2);
  body += path('M118 116C106 104 82 108 80 127S92 154 108 149S128 126 114 111', 'style="stroke:#d3402a"');
  body += arrow(76, 58, 118, 2, 181, 48);
  body += shape('M190 108h-10q-9 0-9 9v38q0 9 9 9h10Z', '') + shape('M378 108h10q9 0 9 9v38q0 9-9 9h-10Z', '');
  body += rim(284, 136, 98, 10, random) + water(284, 136, 77, random) + riceBed(284, 140, 56, 54, random);
  body += ripples('M222 116q4-18 19-29M234 120q3-9 10-15M338 186q-9 11-21 16');
  return svg(398, 236, 'Plate of lentils with a stone circled, and the rice cooker pot with rice, lentils and water', body);
}

function cookerPot(random) {
  let body = shape('M88 30v-9q0-9 9-9h48q9 0 9 9v9Z', '') + shape('M88 222v9q0 9 9 9h48q9 0 9-9v-9Z', '');
  return body + rim(121, 126, 103, 10, random) + water(121, 126, 83, random);
}

function cookerLid(random) {
  let body = '';
  for (const angle of [30, 120, 210, 300]) {
    body += path('M289 63q2-9 10-9.500q14-2 28 0q8 .5 10 9.500', 'transform="rotate(' + angle + ' 313 138)"');
  }
  body += rim(313, 138, 78, 12, random);
  body += '<g transform="rotate(-28 313 138)"><rect x="274" y="125" width="78" height="26" rx="13" fill="#fff"/><rect class="fine" x="287" y="133" width="52" height="10" rx="5"/></g>';
  return body + circle(293, 98, 13) + circle(293, 98, 6, 'fill="#d3402a"') + path('M293 85v-6M293 111v5') + circle(338, 177, 7);
}

function breast(shift) {
  const d = 'M-4-56C16-60 34-42 34-18C34 6 22 20 16 36C11 50 4 62-6 60C-14 58-12 46-18 36C-28 22-33 4-30-18C-27-42-18-54-4-56Z';
  return shape(d, '#f2b9a6', shift);
}

function chickenPot() {
  const random = seeded(23);
  let body = cookerPot(random);
  for (const [x, y, angle, scale] of [[97, 112, -38, 1], [142, 147, -52, 0.94]]) {
    body += group(x, y, angle, scale, breast(3) + path('M8-42C-2-22 12-2 2 22S-4 40-5 48M16-22q7 8 6 18', 'class="fine"'));
  }
  body += ripples('M51 100q4-20 20-32M178 184q-10 11-24 15');
  return svg(398, 248, 'Pressure cooker with two raw chicken breasts in water, lid beside it', body + cookerLid(random));
}

function foil(cx, cy, radius, count, random) {
  let d = '';
  for (let i = 0; i < count; i += 1) {
    const angle = i / count * Math.PI * 2;
    const size = radius * ((i % 2 ? 0.93 : 1.04) + random() * 0.04);
    d += (i ? 'L' : 'M') + num(cx + Math.cos(angle) * size) + ' ' + num(cy + Math.sin(angle) * size);
  }
  return d + 'Z';
}

function eggPot() {
  const random = seeded(29);
  let body = cookerPot(random);
  body += path(foil(121, 126, 66, 34, random), 'fill="#cfd4da"') + path(foil(121, 126, 40, 22, random), 'fill="#d2e9f4"');
  body += path('M121 62l-5 14 8 9M180 126l-15 5-8-8M121 190l6-14-8-8M62 126l15-4 8 8', 'class="fine"');
  body += wholeEgg(94, 99, -35, 1.05) + wholeEgg(150, 101, 40, 1.05) + wholeEgg(147, 154, 130, 1.05) + wholeEgg(92, 152, 225, 1.05);
  body += ripples('M51 100q4-20 20-32M178 184q-10 11-24 15');
  return svg(398, 248, 'Pressure cooker with four eggs resting on a foil ring above water, lid beside it', body + cookerLid(random));
}

function servingSpoon() {
  const d = 'M0-48C20-48 26-22 21 0C18 14 8 18 8 28L9 92C9 102-9 102-9 92L-8 28C-8 18-18 14-21 0C-26-22-20-48 0-48Z';
  return shape(d, '#e3c59a', 3);
}

function riceSplit() {
  const random = seeded(31);
  let body = shape('M42 95h-10q-9 0-9 9v38q0 9 9 9h10Z', '') + shape('M262 95h10q9 0 9 9v38q0 9-9 9h-10Z', '');
  body += rim(152, 123, 112, 11, random);
  body += riceBed(152, 123, 90, 90, random, (x) => Math.abs(x - 152) < 13);
  body += path('M152 28C146 70 158 96 151 128S156 190 152 218');
  body += group(336, 112, 16, 1, servingSpoon() + path('M-6-32q-7 12-4 26', 'class="fine"'));
  return svg(398, 248, 'Rice cooker pot with fluffed rice divided into two halves, and a paddle', body);
}

function bowlFilling(type) {
  const random = seeded(37);
  let body = rim(199, 160, 96, 10, random);
  body += floret(168, 168, 27, 200, random) + floret(196, 210, 28, 150, random) + floret(230, 184, 24, 40, random);
  body += group(64, 62, 130, 0.95, servingSpoon() + riceBed(0, -22, 24, 29, random));
  body += arrow(108, 50, 156, 28, 176, 120);
  if (type === 'egg') {
    body += eggHalf(314, 46, -30, 0.65) + eggHalf(358, 50, 25, 0.65) + eggHalf(322, 96, -70, 0.65) + eggHalf(368, 100, 15, 0.65);
  } else {
    body += chickenFan(336, 80, 0.55);
  }
  body += arrow(296, 46, 248, 30, 222, 120);
  const protein = type === 'egg' ? 'two peeled eggs' : 'chicken';
  return svg(398, 262, 'Bowl with broccoli, with rice on a spoon and ' + protein + ' going in', body);
}

function fridge(x, y, width, height, inside) {
  let body = '<rect x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '" rx="12" fill="#fff"/>';
  body += path('M' + (x + width) + ' ' + (y + 8) + 'l22 10v' + (height - 36) + 'l-22 10');
  body += path('M' + (x + 8) + ' ' + num(y + height * 0.36) + 'h' + (width - 16) + 'M' + (x + 8) + ' ' + num(y + height * 0.7) + 'h' + (width - 16));
  return body + inside;
}

function box(x, y, width, height, contents) {
  let body = '<rect x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '" rx="18" fill="#fff"/>';
  body += contents;
  body += '<rect x="' + (x + 7) + '" y="' + (y + 7) + '" width="' + (width - 14) + '" height="' + (height - 14) + '" rx="12"/>';
  return body + '<rect x="' + num(x + width / 2 - 20) + '" y="' + (y - 7) + '" width="40" height="11" rx="5" fill="#fff"/>';
}

function packedMeal(type) {
  const random = seeded(41);
  const egg = type === 'egg';
  let contents = riceBed(egg ? 101 : 68, 122, egg ? 66 : 42, 46, random);
  if (!egg) contents += slice(123, 102, 66, 30, 68) + slice(142, 122, 70, 30, 62) + slice(159, 142, 60, 28, 56);
  let body = box(16, 54, 170, 134, contents);
  let shelf = '<rect x="260" y="114" width="80" height="40" rx="9" fill="#f7e9cd"/><rect x="255" y="108" width="90" height="11" rx="5" fill="#fff"/>';
  if (egg) shelf += wholeEgg(278, 196, -8, 0.8) + wholeEgg(322, 196, 10, 0.8);
  body += fridge(240, 34, 120, 204, shelf) + arrow(190, 76, 214, 40, 236, 78);
  const extra = egg ? ' and two unpeeled eggs' : '';
  return svg(398, 248, 'Lidded container of rice' + (egg ? '' : ' and chicken') + ' going onto a fridge shelf' + extra, body);
}

function secondBowl(type) {
  const random = seeded(43);
  let body = path('M150 44c-12-13 10-19-2-32M199 40c-12-13 10-19-2-32M248 44c-12-13 10-19-2-32');
  body += rim(199, 158, 98, 10, random) + riceBed(199, 158, 82, 82, random);
  body += floret(232, 118, 30, 20, random) + floret(160, 126, 26, 190, random);
  if (type === 'egg') {
    body += eggHalf(150, 188, -50, 0.68) + eggHalf(184, 208, -10, 0.68) + eggHalf(222, 204, 22, 0.68) + eggHalf(254, 180, 58, 0.68);
  } else {
    body += chickenFan(202, 188, 0.58);
  }
  body += group(352, 158, 12, 1, shape('M-15-78v30q0 16 11 19l-3 92q0 10 7 10t7-10l-3-92q11-3 11-19v-30h-6v28h-6v-28h-6v28h-6v-28Z', ''));
  return svg(398, 262, 'Steaming second bowl of rice, broccoli and ' + (type === 'egg' ? 'peeled eggs' : 'chicken'), body);
}

function zipBag(x, y, angle, scale, frozen) {
  const bag = 'M-22-26h44l3 48q0 8-8 8h-34q-8 0-8-8Z';
  let body = shape(bag, frozen ? '#d2e9f4' : '#f4f6f7', 2) + path('M-22-17h44', 'class="fine"');
  body += group(0, 6, -35, 0.34, breast(5));
  return group(x, y, angle, scale, body);
}

function splitBags() {
  const body = zipBag(18, 27, -8, 0.72) + zipBag(50, 25, 3, 0.72) + zipBag(82, 28, 9, 0.72) + zipBag(34, 73, -5, 0.72) + zipBag(68, 74, 6, 0.72);
  return svg(100, 100, 'Chicken split into five bags', body);
}

function fridgeBag() {
  return svg(100, 100, 'One bag of chicken on a fridge shelf', fridge(14, 4, 62, 92, zipBag(45, 51, 0, 0.62)));
}

function freezerBags() {
  let body = '<rect x="6" y="8" width="88" height="84" rx="12"/>' + path('M6 34h88M62 21h18');
  body += path('M26 13v16M19 17l14 8M33 17l-14 8', 'style="stroke:#3f93bd"');
  body += zipBag(28, 66, -10, 0.68, true) + zipBag(50, 65, 0, 0.68, true) + zipBag(72, 66, 10, 0.68, true);
  return svg(100, 100, 'The other bags in the freezer', body);
}

function tonightThaw() {
  let body = '<rect x="30" y="18" width="126" height="126" rx="14"/>' + path('M30 56h126M106 37h30');
  body += path('M62 24v26M51 30.500l22 13M73 30.500l-22 13', 'style="stroke:#3f93bd"');
  body += zipBag(70, 104, -9, 0.9, true) + zipBag(112, 104, 7, 0.9, true);
  body += fridge(240, 8, 100, 140, zipBag(290, 86, 0, 0.66)) + arrow(142, 92, 190, 30, 237, 66);
  return svg(398, 156, 'One bag of chicken moving from the freezer to the fridge', body);
}

function tonightEgg() {
  let carton = shape('M148 82h100l-6 26h-88Z', '#d9d6d0', 2);
  for (const x of [164, 186, 208, 230]) carton += wholeEgg(x, 74, 0, 0.45);
  const moon = shape('M70 34C44 40 34 70 50 92S94 108 106 90C84 94 64 80 62 62S64 42 70 34Z', '#f6d674', 3);
  return svg(398, 156, 'Eggs resting in the fridge overnight, nothing to thaw', moon + fridge(138, 8, 120, 140, carton));
}

function weekBowl(type) {
  const random = seeded(47);
  let body = shape(round(50, 50, 47, random), '') + path(round(50, 50, 40, random), flat('#f4e2c0'));
  body += shape(scallop(64, 34, 17, 8, random), '#85b546', 2) + shape(scallop(34, 32, 13, 7, random), '#74a737', 2);
  if (type === 'egg') {
    body += eggHalf(36, 66, -24, 0.45) + eggHalf(66, 68, 28, 0.45);
  } else {
    body += chickenFan(48, 68, 0.3);
  }
  return svg(100, 100, '', body);
}

function packWord(x, y, size, colour, word) {
  return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="800" ' + flat(colour) + '>' + word + '</text>';
}

function dryBag(random, label, word, item) {
  const bag = 'M4 24Q50 19 96 24L98 76Q50 81 2 76Z';
  let body = shape(bag, '#f1e2c4', 2);
  for (let i = 0; i < 90; i += 1) {
    body += item(7 + random() * 86, 26 + random() * 48, random() * 180, false, random);
  }
  body += '<rect x="17" y="37" width="66" height="28" rx="2" ' + flat(label) + '/>';
  return body + packWord(50, 56, word.length > 5 ? 14 : 18, '#fff', word) + path('M5 29q45-4 90 0', 'class="fine"');
}

function chickenTray() {
  let body = '<rect x="22" y="3" width="56" height="94" rx="9" fill="#eef0f1"/>';
  for (const [x, y, angle] of [[47, 17, 82], [53, 32, 98], [48, 47, 86]]) {
    body += group(x, y, angle, 1, shape(oval(0, 0, 9, 21, seeded(3), 0.08, 8), '#f2b9a6', 2));
  }
  body += '<rect x="22" y="61" width="56" height="30" ' + flat('#47811f') + '/>' + packWord(50, 80, 10.5, '#fff', 'CHICKEN');
  return body + '<rect x="22" y="3" width="56" height="94" rx="9"/>';
}

function eggCarton() {
  let body = shape('M3 50C3 36 11 32 18 32h64c7 0 15 4 15 18Z', '#dcd8d0', 2);
  body += shape('M3 50h94l-4 9q-2 17-9 17t-8-12q-1 12-8 12t-8-12q-1 12-10 12t-10-12q-1 12-8 12t-8-12q-1 12-8 12T7 59Z', '#d2cdc4', 2);
  body += '<rect x="24" y="36" width="52" height="19" rx="3" fill="#fff" class="fine"/>';
  return body + packWord(50, 51, 14, '#3f6785', 'EGGS');
}

function broccoliBag(random) {
  const bag = 'M11 9q39-5 78 0l3 82q-42 5-84 0Z';
  let body = shape(bag, '#f1f6ea', 2) + path('M12 16q38-4 76 0', 'class="fine"');
  for (const [x, y, radius] of [[31, 31, 13], [63, 29, 14], [48, 40, 11], [76, 45, 9], [23, 48, 8]]) {
    body += shape(scallop(x, y, radius, 8, random), pick(['#74a737', '#5f8f2a'], random), 2);
  }
  body += '<rect x="10" y="59" width="81" height="25" ' + flat('#a23674') + '/>';
  return body + packWord(50, 76, 13, '#fff', 'BROCCOLI');
}

function walnutPouch() {
  const bag = 'M23 4h54l5 86q0 7-8 7H26q-8 0-8-7Z';
  let body = shape(bag, '#cfeaf8', 2) + '<rect x="21" y="14" width="58" height="34" ' + flat('#167bab') + '/>';
  body += packWord(50, 36, 10, '#fff', 'WALNUTS');
  for (const [x, y, angle] of [[37, 64, -30], [63, 67, 40], [48, 82, 80]]) {
    body += walnut(x, y, angle, 0.55);
  }
  return body + path('M23 11h54', 'class="fine"');
}

function fruitPair() {
  let body = shape('M33 14C43 5 62 11 62 31C62 50 47 58 34 55C17 57 5 45 6 30C7 12 23 6 33 14Z', '#d8503f');
  body += path('M27 26q7 6 14-1M34 29q-1-13 8-21') + shape('M42 9q10-10 21-4q-8 11-21 4Z', '#8ab04a', 1.5);
  body += shape('M14 66C35 73 61 62 71 37L70 30L77 28L79 36C86 62 57 89 27 82C20 80 13 76 12 72C10 68 11 65 14 66Z', '#f3c532');
  return body + path('M18 73C42 80 68 67 75 40', 'class="fine"');
}

function shopPack(id) {
  const random = seeded(53);
  if (id === 'rice') return svg(100, 100, 'Bag of brown rice with a red label', dryBag(random, '#962b2a', 'RICE', grain));
  if (id === 'lentils') return svg(100, 100, 'Bag of lentils with a teal label', dryBag(random, '#1c7d8e', 'LENTILS', lentil));
  if (id === 'chicken') return svg(100, 100, 'Tray of chicken breasts with a green label', chickenTray());
  if (id === 'eggs') return svg(100, 100, 'Grey carton of 18 eggs', eggCarton());
  if (id === 'broccoli') return svg(100, 100, 'Bag of broccoli with a plum label', broccoliBag(random));
  if (id === 'walnuts') return svg(100, 100, 'Blue pouch of walnuts', walnutPouch());
  return svg(88, 88, 'Apple and banana', fruitPair());
}

const BODY = { torso: 55, neck: 20.5, thigh: 48, shin: 45, upper: 33, fore: 29, hand: 11 };
const FLOOR = 210;
const SKIN = '#c58a63';
const SKIN_FAR = '#aa7452';
const SHIRT = '#7fa8a2';
const SHIRT_FAR = '#678d88';
const SHORTS = '#59607a';
const SHORTS_FAR = '#474d63';

function toward(p, angle, length) {
  return [p[0] + Math.cos(angle * Math.PI / 180) * length, p[1] + Math.sin(angle * Math.PI / 180) * length];
}

function between(a, b, part) {
  return [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part];
}

function capsule([a, r1, b, r2], inset) {
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const spread = Math.acos((r1 - r2) / Math.hypot(b[0] - a[0], b[1] - a[1]));
  const points = [];
  for (let i = 0; i <= 24; i += 1) points.push(toward(b, (angle - spread + 2 * spread * i / 24) * 180 / Math.PI, r2 - inset));
  for (let i = 0; i <= 32; i += 1) points.push(toward(a, (angle + spread + (2 * Math.PI - 2 * spread) * i / 32) * 180 / Math.PI, r1 - inset));
  return 'M' + points.map(p => num(p[0]) + ' ' + num(p[1])).join('L') + 'Z';
}

function limb(pieces, colour) {
  const lined = pieces.map(piece => path(capsule(piece, 0), 'fill="#fff"')).join('');
  const white = pieces.map(piece => path(capsule(piece, 0), flat('#fff'))).join('');
  const tint = pieces.map(piece => path(capsule(piece, 0.15), flat(colour) + ' transform="translate(.25 .25)"')).join('');
  return '<g stroke-width="4">' + lined + '</g>' + white + tint;
}

function trainer(ankle, angle) {
  const d = 'M-5-5C-9-3-10 6-6 9L15 9C22 9 23 3 16 2C11 1 8-1 5-5Q0-2-5-5Z';
  const sole = path('M-7 5.500L19 5.500', 'class="fine" style="stroke:#cf4436;stroke-width:2.500"');
  return group(num(ankle[0]), num(ankle[1]), angle, 1, shape(d, '#e9ebee', 1.5) + sole + path(d));
}

function head(centre, angle) {
  const skull = 'M-12-2C-12-19 12-19 12-4C12-1 14 2 12 4C12 10 9 14 4 14C0 14-3 12-4 9C-9 8-12 4-12-2Z';
  const hair = 'M-10 7C-16-5-11-17 1-16C9-16 14-10 12-6C8-8 3-7 2-3C1 0-1 0-2-2C-5-3-6 1-5 5Z';
  return group(num(centre[0]), num(centre[1]), angle, 0.9, shape(skull, SKIN, 1.2) + path(hair, flat('#2d2622')) + path('M-3 1q-3-3-4 0t3 5', 'class="fine"'));
}

function leg(joints, foot, colour) {
  const [hip, knee, ankle] = joints;
  const length = Math.hypot(ankle[0] - knee[0], ankle[1] - knee[1]);
  const back = [-(ankle[1] - knee[1]) / length, (ankle[0] - knee[0]) / length];
  const calf = [[0.3, 6.9, 1.1], [0.64, 5, 0.6]].map(([part, radius, bulge]) => {
    const p = between(knee, ankle, part);
    return [[p[0] + back[0] * bulge, p[1] + back[1] * bulge], radius];
  });
  const points = [[knee, 6.6]].concat(calf, [[ankle, 3.8]]);
  const shin = points.slice(1).map((end, i) => points[i].concat(end));
  return limb([[hip, 11.5, knee, 6.6]].concat(shin), colour) + trainer(ankle, foot);
}

function arm(joints, colour, sleeve, folded) {
  const [shoulder, elbow, wrist, tip] = joints;
  const upper = [[shoulder, 7.2, elbow, 4.8]];
  const angle = Math.atan2(tip[1] - wrist[1], tip[0] - wrist[0]) * 180 / Math.PI;
  const lower = [[elbow, 4.8, between(elbow, wrist, 0.3), 5.3], [between(elbow, wrist, 0.3), 5.3, wrist, 3.2], [wrist, 3.2, tip, 2.6], [wrist, 3, toward(wrist, angle - 36, 7), 1.5]];
  const skin = (folded ? limb(upper, colour) + limb(lower, colour) : limb(upper.concat(lower), colour));
  const cuff = limb([[shoulder, 8, between(shoulder, elbow, 0.5), 6.2]], sleeve);
  const join = sleeve === SHIRT ? circle(shoulder[0], shoulder[1], 9.6, flat(sleeve)) : '';
  return skin + cuff + join;
}

function person(pose) {
  const { hip, shoulder } = pose;
  const up = [(shoulder[0] - hip[0]) / BODY.torso, (shoulder[1] - hip[1]) / BODY.torso];
  const front = (p, amount) => [p[0] - up[1] * amount, p[1] + up[0] * amount];
  const neckAngle = pose.neck * Math.PI / 180;
  const skull = [shoulder[0] + Math.cos(neckAngle) * BODY.neck, shoulder[1] + Math.sin(neckAngle) * BODY.neck];
  const chest = front(between(shoulder, hip, 0.2), 1.5);
  const waist = front(between(shoulder, hip, 0.68), 0);
  const seat = front(hip, -1.5);
  const thighOf = joints => [hip, 12.8, between(hip, joints[1], 0.6), 9.6];
  return arm(pose.farArm, SKIN_FAR, SHIRT_FAR, pose.folded)
    + leg(pose.farLeg, pose.farFoot, SKIN_FAR)
    + limb([thighOf(pose.farLeg)], SHORTS_FAR)
    + leg(pose.nearLeg, pose.nearFoot, SKIN)
    + limb([[waist, 11, seat, 13.2], thighOf(pose.nearLeg)], SHORTS)
    + path(capsule([front(shoulder, 1), 7, between(shoulder, skull, 0.85), 6.6], 0), 'fill="' + SKIN + '"')
    + limb([[front(shoulder, -0.5), 10.5, chest, 13.8], [chest, 13.8, waist, 10.8], [waist, 10.8, front(between(shoulder, hip, 0.8), 0), 11.6]], SHIRT)
    + head(skull, pose.head)
    + arm(pose.nearArm, SKIN, pose.sleeve || SHIRT, pose.folded);
}

function legFrom(hip, thigh, shin) {
  const knee = toward(hip, thigh, BODY.thigh);
  return [hip, knee, toward(knee, shin, BODY.shin)];
}

function armFrom(shoulder, upper, fore, hand) {
  const elbow = toward(shoulder, upper, BODY.upper);
  const wrist = toward(elbow, fore, BODY.fore);
  return [shoulder, elbow, wrist, toward(wrist, hand, BODY.hand)];
}

function shifted(joints, x, y) {
  return joints.map(p => [p[0] + x, p[1] + y]);
}

function figure(label, left, top, width, body) {
  const floor = path('M' + (left + 8) + ' ' + (FLOOR + 1) + 'q' + num(width / 2) + ' 1.500 ' + (width - 16) + ' 0');
  return svg(width, FLOOR + 6 - top, label, group(-left, -top, 0, 1, floor + body));
}

function highKnees() {
  const hip = [100, FLOOR - 108];
  const shoulder = toward(hip, -86, BODY.torso);
  return figure('A person running on the spot with one knee raised to hip height', 38, 2, 150, person({
    hip: hip, shoulder: shoulder, neck: -86, head: 0,
    farLeg: legFrom(hip, 93, 95), farFoot: 34,
    nearLeg: legFrom(hip, -2, 97), nearFoot: 28,
    farArm: armFrom(shoulder, 58, -36, -38),
    nearArm: armFrom(shoulder, 122, 34, 30)
  }));
}

function squat() {
  const ankle = [112, FLOOR - 9];
  const knee = toward(ankle, -64, BODY.shin);
  const hip = toward(knee, 182, BODY.thigh);
  const shoulder = toward(hip, -53, BODY.torso);
  const nearLeg = [hip, knee, ankle];
  const nearArm = armFrom(between(shoulder, hip, 0.14), 3, -2, -2);
  return figure('A person at the bottom of a squat with arms held forward', 48, 56, 150, person({
    hip: hip, shoulder: shoulder, neck: -70, head: 4,
    farLeg: [hip, [knee[0] + 8, knee[1] - 1], [ankle[0] + 9, ankle[1]]], farFoot: 0,
    nearLeg: nearLeg, nearFoot: 0,
    farArm: shifted(nearArm, 4, -6),
    nearArm: nearArm
  }));
}

function proneLine(shoulderHeight) {
  const ankle = [50, FLOOR - 21];
  const length = BODY.thigh + BODY.shin + BODY.torso;
  const tilt = -Math.asin((ankle[1] - (FLOOR - shoulderHeight)) / length) * 180 / Math.PI;
  const knee = toward(ankle, tilt, BODY.shin);
  const hip = toward(knee, tilt, BODY.thigh);
  return { tilt: tilt, hip: hip, shoulder: toward(hip, tilt, BODY.torso), leg: [hip, knee, ankle] };
}

function prone(line, farArm, nearArm, sleeve) {
  const farLeg = [line.hip].concat(shifted([line.leg[1]], -7, -4), shifted([line.leg[2]], -7, 0));
  return person({
    hip: line.hip, shoulder: line.shoulder, neck: line.tilt + 3, head: 82,
    farLeg: farLeg, farFoot: 80, nearLeg: line.leg, nearFoot: 80,
    farArm: farArm, nearArm: nearArm, sleeve: sleeve, folded: true
  });
}

function pushUp() {
  const line = proneLine(36);
  const shoulder = line.shoulder;
  const wrist = [shoulder[0], FLOOR - 2.8];
  const elbow = [shoulder[0] - 18, FLOOR - 29];
  const nearArm = [shoulder, elbow, wrist, [wrist[0] + 11, FLOOR - 2.2]];
  const farArm = [shoulder].concat(shifted([elbow], 11, -3), shifted(nearArm.slice(2), 11, 0));
  return figure('A person in a lowered push-up, body in one straight line', 28, 130, 240, prone(line, farArm, nearArm, SHIRT_FAR));
}

function plank() {
  const line = proneLine(41);
  const shoulder = line.shoulder;
  const elbow = [shoulder[0], FLOOR - 4.4];
  const wrist = [elbow[0] + BODY.fore, FLOOR - 2.8];
  const nearArm = [shoulder, elbow, wrist, [wrist[0] + 11, FLOOR - 2.2]];
  const farArm = [shoulder].concat(shifted([elbow], 8, -2), shifted(nearArm.slice(2), 8, 0));
  return figure('A person holding a plank on the forearms, body in one straight line', 28, 122, 252, prone(line, farArm, nearArm));
}
