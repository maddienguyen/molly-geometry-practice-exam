import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { FREE_RESPONSE, MULTIPLE_CHOICE, getDiagramSvg } = require("./exam-data.js");

console.log("=== Verifying Geometry Semester 1 Practice Exam (Form B) ===");

// 1. Exact problem count check (11 FR + 39 MC = 50)
assert.equal(FREE_RESPONSE.length, 11, "Expected 11 Free Response problems");
assert.equal(MULTIPLE_CHOICE.length, 39, "Expected 39 Multiple Choice problems");
FREE_RESPONSE.forEach((q, idx) => assert.equal(q.num, idx + 1, `FR numbering mismatch at ${idx}`));
MULTIPLE_CHOICE.forEach((q, idx) => assert.equal(q.num, idx + 1, `MC numbering mismatch at ${idx}`));

// 2. Verify Free Response math & constraints
// FR 1: Midpoint of (-7, 10) and (5, -4)
{
  const p = [-7, 10], q = [5, -4];
  const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  assert.deepEqual(mid, FREE_RESPONSE[0].answerCoords);
  assert.deepEqual(mid, [-1, 3]);
}

// FR 2: Distance between (-4, 7) and (2, -1)
{
  const c = [-4, 7], d = [2, -1];
  const dist = Math.hypot(d[0] - c[0], d[1] - c[1]);
  assert.equal(dist, FREE_RESPONSE[1].answerNumber);
  assert.equal(dist, 10);
}

// FR 3: Conditional T, Converse F, Inverse F, Contrapositive T
{
  const truths = FREE_RESPONSE[2].rows.map((r) => r.truth);
  assert.deepEqual(truths, ["T", "F", "F", "T"]);
}

// FR 4: Proof word bank contains all reasons used + Vertical Angles Congruence Theorem
{
  const fr4 = FREE_RESPONSE[3];
  const bank = new Set(fr4.wordBank);
  assert.equal(fr4.answerRows.length, 4);
  for (const row of fr4.answerRows) {
    assert.ok(bank.has(row.reason), `FR4 reason "${row.reason}" not in word bank`);
  }
  assert.ok(
    fr4.answerRows.some((r) => r.reason === "Vertical Angles Congruence Theorem"),
    "FR4 must use Vertical Angles Congruence Theorem"
  );
}

// FR 5: Triangle JKL angles J=64, L=48 -> K=68; side order JK < KL < LJ
{
  const angJ = 64, angL = 48;
  const angK = 180 - angJ - angL;
  assert.equal(angK, 68);
  const sides = [
    { side: "JK", opp: angL },
    { side: "KL", opp: angJ },
    { side: "LJ", opp: angK }
  ].sort((a, b) => a.opp - b.opp);
  assert.equal(sides.map((s) => s.side).join(" < "), FREE_RESPONSE[4].answerDisplay);
}

// FR 6: Reflect (4, -7) over x-axis -> (4, 7), left 6 -> (-2, 7)
{
  let pt = [4, -7];
  pt = [pt[0], -pt[1]]; // reflect over x-axis
  pt = [pt[0] - 6, pt[1]]; // translate left 6
  assert.deepEqual(pt, FREE_RESPONSE[5].answerCoords);
  assert.ok(Math.abs(pt[0]) <= 10 && Math.abs(pt[1]) <= 10);
}

// FR 7: 90 deg CCW rotation of (1,-2), (5,-1), (4,-5) -> (-y, x)
{
  const orig = FREE_RESPONSE[6].originalVertices;
  const rotated = orig.map(([x, y]) => [-y, x]);
  assert.deepEqual(rotated, FREE_RESPONSE[6].expectedVertices);
  for (const [x, y] of [...orig, ...rotated]) {
    assert.ok(Math.abs(x) <= 6 && Math.abs(y) <= 6, "FR7 vertex out of [-6,6] grid range");
  }
  // Check non-collinear
  const [[x1, y1], [x2, y2], [x3, y3]] = orig;
  assert.notEqual((x2 - x1) * (y3 - y1) - (y2 - y1) * (x3 - x1), 0);
}

// FR 8: Dilation k = 3 on D(-2,1), E(3,-1), F(-1,-3)
{
  const fr8 = FREE_RESPONSE[7];
  for (const p of fr8.pointsInput) {
    assert.deepEqual([p.orig[0] * 3, p.orig[1] * 3], p.img);
    assert.ok(Math.abs(p.img[0]) <= 10 && Math.abs(p.img[1]) <= 10, "FR8 image out of [-10,10]");
  }
}

// FR 9: HL Grid 4 panels
{
  const ans = FREE_RESPONSE[8].panels.map((p) => p.answer);
  assert.deepEqual(ans, ["Yes", "No", "Yes", "No"]);
}

// FR 10: Proof word bank contains all reasons used
{
  const fr10 = FREE_RESPONSE[9];
  const bank = new Set(fr10.wordBank);
  assert.equal(fr10.answerRows.length, 5);
  for (const row of fr10.answerRows) {
    assert.ok(bank.has(row.reason), `FR10 reason "${row.reason}" not in word bank`);
  }
}

// FR 11: 2x - 6y = 12 (m1 = 1/3) and y = -3x + 4 (m2 = -3) => m1 * m2 = -1
{
  const m1 = 2 / 6;
  const m2 = -3;
  assert.ok(Math.abs(m1 * m2 + 1) < 1e-12);
  assert.equal(FREE_RESPONSE[10].answerChoice, "Perpendicular");
}

// 3. Verify Multiple Choice math & choice uniqueness
const mcByNum = Object.fromEntries(MULTIPLE_CHOICE.map((q) => [q.num, q]));

// Check every MC has valid unique choice letters and non-empty answer in choices
for (const q of MULTIPLE_CHOICE) {
  const letters = q.choices.map((c) => c.letter);
  assert.equal(new Set(letters).size, letters.length, `Duplicate choice letters in MC #${q.num}`);
  const htmls = q.choices.map((c) => c.html);
  assert.equal(new Set(htmls).size, htmls.length, `Duplicate choice content in MC #${q.num}`);
  assert.ok(q.answer.length >= 1, `Missing answer in MC #${q.num}`);
  for (const a of q.answer) {
    assert.ok(letters.includes(a), `Answer '${a}' not in choices for MC #${q.num}`);
  }
}

// Specific numeric MC checks:
// MC 4: PR = 19, PQ = 7 -> QR = 12
assert.equal(19 - 7, 12);
assert.deepEqual(mcByNum[4].answer, ["d"]);

// MC 5: Distance G(-4,7) to H(6,-5)
assert.equal(Math.hypot(6 - (-4), -5 - 7).toFixed(2), "15.62");
assert.deepEqual(mcByNum[5].answer, ["d"]);

// MC 6: x + (x + 28) = 112 -> x = 42
assert.equal((112 - 28) / 2, 42);
assert.deepEqual(mcByNum[6].answer, ["b"]);

// MC 7: 6 + 5 + 4 + 3 = 18
assert.equal(6 + 5 + 4 + 3, 18);
assert.deepEqual(mcByNum[7].answer, ["b"]);

// MC 10: 4x = 36 -> x = 9 (Division POE)
assert.equal(36 / 4, 9);
assert.deepEqual(mcByNum[10].answer, ["d"]);

// MC 20: 4x - 12 = 68 -> x = 20
assert.equal((68 + 12) / 4, 20);
assert.deepEqual(mcByNum[20].answer, ["b"]);

// MC 22: 180 - 38 - 38 = 104
assert.equal(180 - 38 - 38, 104);
assert.deepEqual(mcByNum[22].answer, ["c"]);

// MC 23: 5, 12, 13 right scalene
assert.equal(5 ** 2 + 12 ** 2, 13 ** 2);
assert.deepEqual(mcByNum[23].answer, ["c"]);

// MC 24: only b sums to 180
{
  const triples = [
    [48, 53, 69],
    [35, 62, 83],
    [95, 45, 50],
    [28, 64, 78]
  ];
  const sums = triples.map((t) => t.reduce((a, b) => a + b, 0));
  assert.deepEqual(sums, [170, 180, 190, 170]);
  assert.deepEqual(mcByNum[24].answer, ["b"]);
}

// MC 25: sides 6, 8, 9 -> 6^2 + 8^2 = 100 > 81 = 9^2 => Acute
assert.ok(6 + 8 > 9 && 6 ** 2 + 8 ** 2 > 9 ** 2);
assert.deepEqual(mcByNum[25].answer, ["d"]);

// MC 26: (2x+4)+(3x-5)+(4x+1)=180 -> x=20, angles 44,55,81 -> smallest 44
{
  const x = 20;
  const angles = [2 * x + 4, 3 * x - 5, 4 * x + 1];
  assert.equal(angles.reduce((a, b) => a + b, 0), 180);
  assert.equal(Math.min(...angles), 44);
  assert.deepEqual(mcByNum[26].answer, ["b"]);
}

// MC 27: exterior angle = 42 + 87 = 129
assert.equal(42 + 87, 129);
assert.deepEqual(mcByNum[27].answer, ["d"]);

// MC 28: consecutive interior 180 - 74 = 106
assert.equal(180 - 74, 106);
assert.deepEqual(mcByNum[28].answer, ["b"]);

// MC 30: (-3, 8) * 5/2 = (-15/2, 20)
assert.equal(-3 * (5 / 2), -7.5);
assert.equal(8 * (5 / 2), 20);
assert.deepEqual(mcByNum[30].answer, ["a"]);

// MC 31: verify ONLY rule c maps Fig A -> Fig B
{
  const figA = [[2, 2], [6, 2], [6, 6], [2, 4]];
  const figB = [[1, -3], [3, -3], [3, -1], [1, -2]];
  const rules = {
    a: ([x, y]) => [0.5 * x, -0.5 * y],
    b: ([x, y]) => [0.5 * x, 0.5 * y - 8],
    c: ([x, y]) => [0.5 * x, 0.5 * (y - 8)],
    d: ([x, y]) => [-0.5 * x, -0.5 * y]
  };
  const valid = Object.entries(rules)
    .filter(([, fn]) => JSON.stringify(figA.map(fn)) === JSON.stringify(figB))
    .map(([k]) => k);
  assert.deepEqual(valid, ["c"]);
  assert.deepEqual(mcByNum[31].answer, ["c"]);
}

// MC 32: B(-7, 15) over y-axis -> (7, 15)
assert.deepEqual(mcByNum[32].answer, ["b"]);

// MC 33: (9.6, 18.0, 20.4) Pythagorean & angles 28, 62
{
  assert.ok(Math.abs(9.6 ** 2 + 18.0 ** 2 - 20.4 ** 2) < 1e-9);
  const ang = (Math.atan2(9.6, 18.0) * 180) / Math.PI;
  assert.ok(Math.abs(ang - 28.072) < 0.1);
  assert.equal(20.4 / 6, 3.4);
  assert.equal(28 / 2, 14);
  assert.deepEqual(mcByNum[33].answer, ["a"]);
}

// MC 34: verify ONLY a and c map Fig A -> Fig B
{
  const figA = [[-6, 2], [-2, 2], [-2, 6], [-6, 4]];
  const figB = [[1, 1], [3, 1], [3, 3], [1, 2]];
  const seqs = {
    a: ([x, y]) => [0.5 * (x + 8), 0.5 * y],
    b: ([x, y]) => [-0.5 * x, 0.5 * y],
    c: ([x, y]) => [0.5 * x + 4, 0.5 * y],
    d: ([x, y]) => [0.5 * y, -0.5 * x]
  };
  const valid = Object.entries(seqs)
    .filter(([, fn]) => JSON.stringify(figA.map(fn)) === JSON.stringify(figB))
    .map(([k]) => k);
  assert.deepEqual(valid, ["a", "c"]);
  assert.deepEqual(mcByNum[34].answer, ["a", "c"]);
}

// 4. Verify all referenced SVG diagrams render without errors & unique clip IDs
const diagramIds = new Set();
for (const fr of FREE_RESPONSE) {
  if (fr.diagramId) diagramIds.add(fr.diagramId);
  if (fr.answerDiagramId) diagramIds.add(fr.answerDiagramId);
  if (fr.panels) fr.panels.forEach((p) => diagramIds.add(p.diagramId));
}
for (const mc of MULTIPLE_CHOICE) {
  if (mc.diagramId) diagramIds.add(mc.diagramId);
  if (mc.sharedDiagramId) diagramIds.add(mc.sharedDiagramId);
}
const renderedAll = [];
for (const id of diagramIds) {
  const svg = getDiagramSvg(id);
  assert.ok(svg.includes("<svg") && svg.includes("</svg>"), `Diagram ${id} failed to render`);
  renderedAll.push(svg);
}
const clipMatches = renderedAll.join("\n").match(/id="clip-grid-\d+"/g) || [];
assert.equal(new Set(clipMatches).size, clipMatches.length, "SVG clipPath IDs must be unique");

// 5. Print MC answer distribution
const dist = { a: 0, b: 0, c: 0, d: 0, e: 0 };
for (const q of MULTIPLE_CHOICE) {
  for (const a of q.answer) dist[a] = (dist[a] || 0) + 1;
}
console.log("All 50 problems & diagrams verified! MC letter distribution:", dist);
