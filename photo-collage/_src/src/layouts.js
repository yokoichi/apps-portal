// Layout candidates for a given number of photos (1–16).
// Each layout: { id, name, cells } where cells are [x, y, w, h] in the unit square, in the order photos are placed.

const MAX_CANDIDATES = 12;

// Rows of equal height; counts[r] = number of equally wide cells in row r
function rows(counts) {
  const cells = [];
  const rh = 1 / counts.length;
  counts.forEach((c, r) => {
    for (let i = 0; i < c; i++) cells.push([i / c, r * rh, 1 / c, rh]);
  });
  return cells;
}
const transpose = (cells) => cells.map(([x, y, w, h]) => [y, x, h, w]);
const mirrorX = (cells) => cells.map(([x, y, w, h]) => [1 - x - w, y, w, h]);
const mirrorY = (cells) => cells.map(([x, y, w, h]) => [x, 1 - y - h, w, h]);

// n items into r groups as evenly as possible; the larger groups come last (or first)
function distribute(n, r, largeFirst = false) {
  const base = Math.floor(n / r);
  const rem = n % r;
  const out = Array.from({ length: r }, (_, i) => base + (i >= r - rem ? 1 : 0));
  return largeFirst ? out.reverse() : out;
}

// One large photo on the left, the rest stacked on the right (two columns when there are many)
function heroLeft(n) {
  const rest = n - 1;
  const f = rest <= 2 ? 1 / 2 : rest <= 4 ? 2 / 3 : 1 / 2;
  const side = rest <= 4 ? rows(Array(rest).fill(1)) : rows(distribute(rest, Math.ceil(rest / 2), true));
  return [[0, 0, f, 1], ...side.map(([x, y, w, h]) => [f + x * (1 - f), y, w * (1 - f), h])];
}

// c × r grid whose top-left 2 × 2 block is one large photo (uses c * r - 3 photos)
function gridHero(c, r) {
  const cells = [[0, 0, 2 / c, 2 / r]];
  for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) if (x >= 2 || y >= 2) cells.push([x / c, y / r, 1 / c, 1 / r]);
  return cells;
}

const key = (cells) => cells.map((c) => c.map((v) => Math.round(v * 1000)).join(',')).sort().join('|');

export function layoutsFor(n) {
  if (n < 1) return [];
  if (n === 1) return [{ id: 'single', name: '1枚を全面に', cells: [[0, 0, 1, 1]] }];
  const list = [];
  const seen = new Set();
  const add = (id, name, cells) => {
    const k = key(cells);
    if (seen.has(k) || cells.length !== n) return;
    seen.add(k);
    list.push({ id, name, cells });
  };
  const closeness = (a, b) => Math.abs(a.c - a.r) - Math.abs(b.c - b.r) || b.c - a.c;

  // 1) Uniform grids (c columns × r rows), the most square first
  const grids = [];
  for (let r = 1; r <= n; r++) {
    if (n % r) continue;
    const c = n / r;
    if (n > 4 && (r === 1 || c === 1 || c > 6 || r > 6)) continue;
    grids.push({ c, r });
  }
  grids.sort(closeness);
  const gridName = ({ c, r }) => (r === 1 ? (n === 2 ? '左右2分割' : `横${n}列`) : c === 1 ? (n === 2 ? '上下2分割' : `縦${n}段`) : `${c}×${r} グリッド`);
  const addGrid = (g) => add(`grid-${g.c}x${g.r}`, gridName(g), rows(Array(g.r).fill(g.c)));
  const strips = grids.filter((g) => g.r === 1 || g.c === 1);
  const blocks = grids.filter((g) => g.r > 1 && g.c > 1);
  if (n <= 3) strips.forEach(addGrid);
  blocks.forEach(addGrid);

  // 2) One large photo + small ones
  if (n >= 3 && n <= 9) {
    const base = heroLeft(n);
    add('hero-left', `左1大＋右${n - 1}小`, base);
    add('hero-top', `上1大＋下${n - 1}小`, transpose(base));
    if (n <= 5) {
      add('hero-right', `右1大＋左${n - 1}小`, mirrorX(base));
      add('hero-bottom', `下1大＋上${n - 1}小`, mirrorY(transpose(base)));
    }
  }
  for (const [c, r] of [[3, 3], [4, 3], [3, 4], [4, 4], [5, 3], [3, 5]]) {
    if (c * r - 3 === n) add(`grid-hero-${c}x${r}`, `1大＋${n - 1}小（${c}×${r}）`, gridHero(c, r));
  }
  if (n === 4) strips.forEach(addGrid);

  // 3) Rows / columns with different numbers of photos
  const uneven = [];
  for (let r = 2; r < n; r++) {
    if (n % r === 0) continue;
    const c = Math.ceil(n / r);
    if (c > 6 || r > 6) continue;
    uneven.push({ c, r });
  }
  uneven.sort(closeness);
  for (const { r } of uneven) {
    for (const largeFirst of [false, true]) {
      const counts = distribute(n, r, largeFirst);
      // Skip shapes that are mostly full-width single photos
      if (counts.filter((c) => c === 1).length > (n >= 8 ? 0 : 1)) continue;
      add(`rows-${counts.join('-')}`, `段ごとに ${counts.join('・')} 枚`, rows(counts));
      add(`cols-${counts.join('-')}`, `列ごとに ${counts.join('・')} 枚`, transpose(rows(counts)));
    }
  }
  return list.slice(0, MAX_CANDIDATES);
}
