import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { FREE_RESPONSE, MULTIPLE_CHOICE, CHALLENGE_QUESTIONS, getDiagramSvg } = require("./exam-data.js");
const formB = require("../exam-data.js");

console.log("=== Verifying Geometry Semester 1 Practice Exam (Form C + Challenge) ===");

// 1. Exact format parity with Form B on FR & MC
assert.equal(FREE_RESPONSE.length, formB.FREE_RESPONSE.length, "FR count must match Form B (11)");
assert.equal(MULTIPLE_CHOICE.length, formB.MULTIPLE_CHOICE.length, "MC count must match Form B (39)");
assert.equal(CHALLENGE_QUESTIONS.length, 6, "Expected 6 Challenge Questions");

FREE_RESPONSE.forEach((q, idx) => {
  assert.equal(q.num, idx + 1, `FR numbering mismatch at ${idx}`);
  assert.equal(q.type, formB.FREE_RESPONSE[idx].type, `FR #${q.num} type must match Form B`);
  assert.notEqual(q.explanation, formB.FREE_RESPONSE[idx].explanation, `FR #${q.num} must be distinct from Form B`);
});

MULTIPLE_CHOICE.forEach((q, idx) => {
  assert.equal(q.num, idx + 1, `MC numbering mismatch at ${idx}`);
  assert.equal(Boolean(q.multiSelect), Boolean(formB.MULTIPLE_CHOICE[idx].multiSelect), `MC #${q.num} multiSelect parity mismatch`);
  assert.equal(q.choices.length, formB.MULTIPLE_CHOICE[idx].choices.length, `MC #${q.num} choice count parity mismatch`);
});

// Verify uniqueness vs Form B across prompts (except shared formatting templates like #1, #2, #3, #11-15 header)
for (const i of [0, 1, 2, 4, 5, 6, 7]) {
  assert.notEqual(FREE_RESPONSE[i].answerDisplay, formB.FREE_RESPONSE[i].answerDisplay, `FR #${i + 1} must be unique from Form B`);
}
for (let i = 0; i < 39; i++) {
  if (MULTIPLE_CHOICE[i].prompt && formB.MULTIPLE_CHOICE[i].prompt) {
    assert.notEqual(
      MULTIPLE_CHOICE[i].explanation,
      formB.MULTIPLE_CHOICE[i].explanation,
      `MC #${i + 1} must have unique problem/explanation from Form B`
    );
  }
}

// 2. Verify Free Response math
// FR 1: Midpoint of (8, -11) and (-2, 3) -> (3, -4)
assert.deepEqual([(8 + -2) / 2, (-11 + 3) / 2], FREE_RESPONSE[0].answerCoords);
assert.deepEqual(FREE_RESPONSE[0].answerCoords, [3, -4]);

// FR 2: Distance (-6, 2) to (6, -3) -> 13
assert.equal(Math.hypot(6 - -6, -3 - 2), FREE_RESPONSE[1].answerNumber);
assert.equal(FREE_RESPONSE[1].answerNumber, 13);

// FR 3: Conditional T, Converse F, Inverse F, Contrapositive T
assert.deepEqual(FREE_RESPONSE[2].rows.map((r) => r.truth), ["T", "F", "F", "T"]);

// FR 4: Proof word bank + Vertical Angles Congruence Theorem
{
  const fr4 = FREE_RESPONSE[3];
  const bank = new Set(fr4.wordBank);
  for (const row of fr4.answerRows) assert.ok(bank.has(row.reason), `FR4 missing ${row.reason}`);
  assert.ok(fr4.answerRows.some((r) => r.reason === "Vertical Angles Congruence Theorem"));
}

// FR 5: Triangle RST: R=73, S=52 -> T=55 -> TR < RS < ST
{
  const angR = 73, angS = 52;
  const angT = 180 - angR - angS;
  assert.equal(angT, 55);
  const ordered = [
    { s: "TR", opp: angS },
    { s: "RS", opp: angT },
    { s: "ST", opp: angR }
  ].sort((a, b) => a.opp - b.opp);
  assert.equal(ordered.map((x) => x.s).join(" < "), FREE_RESPONSE[4].answerDisplay);
}

// FR 6: Reflect (-5, 8) over y-axis -> (5, 8), down 9 -> (5, -1)
{
  let pt = [-5, 8];
  pt = [-pt[0], pt[1]];
  pt = [pt[0], pt[1] - 9];
  assert.deepEqual(pt, FREE_RESPONSE[5].answerCoords);
}

// FR 7: 180 deg rotation of (-5,1), (-2,5), (-1,2)
{
  const orig = FREE_RESPONSE[6].originalVertices;
  const rot = orig.map(([x, y]) => [-x, -y]);
  assert.deepEqual(rot, FREE_RESPONSE[6].expectedVertices);
  for (const [x, y] of [...orig, ...rot]) assert.ok(Math.abs(x) <= 6 && Math.abs(y) <= 6);
}

// FR 8: Dilation k = 4 on (-2,-1), (1,2), (2,-2)
{
  for (const p of FREE_RESPONSE[7].pointsInput) {
    assert.deepEqual([p.orig[0] * 4, p.orig[1] * 4], p.img);
    assert.ok(Math.abs(p.img[0]) <= 10 && Math.abs(p.img[1]) <= 10);
  }
}

// FR 9: HL Grid
assert.deepEqual(FREE_RESPONSE[8].panels.map((p) => p.answer), ["Yes", "No", "No", "Yes"]);

// FR 10: Proof bank
{
  const fr10 = FREE_RESPONSE[9];
  const bank = new Set(fr10.wordBank);
  for (const row of fr10.answerRows) assert.ok(bank.has(row.reason), `FR10 missing ${row.reason}`);
}

// FR 11: 4x - 2y = 6 (m1 = 2) and y = -2x + 5 (m2 = -2) -> Neither
{
  const m1 = 4 / 2, m2 = -2;
  assert.notEqual(m1, m2);
  assert.notEqual(m1 * m2, -1);
  assert.equal(FREE_RESPONSE[10].answerChoice, "Neither");
}

// 3. Verify Multiple Choice math & uniqueness
const mcByNum = Object.fromEntries(MULTIPLE_CHOICE.map((q) => [q.num, q]));
for (const q of MULTIPLE_CHOICE) {
  const letters = q.choices.map((c) => c.letter);
  assert.equal(new Set(letters).size, letters.length, `Duplicate letters MC #${q.num}`);
  const htmls = q.choices.map((c) => c.html);
  assert.equal(new Set(htmls).size, htmls.length, `Duplicate choices MC #${q.num}`);
  for (const a of q.answer) assert.ok(letters.includes(a), `Invalid answer MC #${q.num}`);
}

assert.equal(25 - 9, 16);
assert.deepEqual(mcByNum[4].answer, ["b"]);
assert.equal(Math.hypot(4 - -5, -6 - 8).toFixed(2), "16.64");
assert.deepEqual(mcByNum[5].answer, ["c"]);
assert.equal((128 - 34) / 2, 47);
assert.deepEqual(mcByNum[6].answer, ["a"]);
assert.equal(1 + 2 + 3 + 4 + 5, 15);
assert.deepEqual(mcByNum[7].answer, ["c"]);
assert.equal(31 - 14, 17);
assert.deepEqual(mcByNum[10].answer, ["b"]);
assert.equal((180 - 114 - 18) / 3, 16);
assert.deepEqual(mcByNum[20].answer, ["d"]);
assert.equal((180 - 48) / 2, 66);
assert.deepEqual(mcByNum[22].answer, ["b"]);
{
  const sums = [
    [41, 58, 71],
    [29, 67, 94],
    [38, 57, 85],
    [50, 62, 78]
  ].map((t) => t.reduce((a, b) => a + b, 0));
  assert.deepEqual(sums, [170, 190, 180, 190]);
  assert.deepEqual(mcByNum[24].answer, ["c"]);
}
assert.ok(5 + 7 > 9 && 5 ** 2 + 7 ** 2 < 9 ** 2);
assert.deepEqual(mcByNum[25].answer, ["a"]);
{
  const x = 20;
  const angs = [3 * x - 7, 2 * x + 12, 4 * x - 5];
  assert.equal(angs.reduce((a, b) => a + b, 0), 180);
  assert.equal(Math.min(...angs), 52);
  assert.deepEqual(mcByNum[26].answer, ["c"]);
}
assert.equal(56 + 79, 135);
assert.deepEqual(mcByNum[27].answer, ["d"]);
assert.equal(180 - 118, 62);
assert.deepEqual(mcByNum[28].answer, ["a"]);
assert.equal(8 * 0.75, 6);
assert.equal(-6 * 0.75, -4.5);
assert.deepEqual(mcByNum[30].answer, ["b"]);
{
  const figA = [[-6, -2], [-2, -2], [-2, -6], [-6, -4]];
  const figB = [[-3, 3], [-1, 3], [-1, 1], [-3, 2]];
  const rules = {
    a: ([x, y]) => [0.5 * x, -0.5 * y],
    b: ([x, y]) => [0.5 * x, 0.5 * y + 8],
    c: ([x, y]) => [-0.5 * x, -0.5 * y],
    d: ([x, y]) => [0.5 * x, 0.5 * (y + 8)]
  };
  const valid = Object.entries(rules)
    .filter(([, fn]) => JSON.stringify(figA.map(fn)) === JSON.stringify(figB))
    .map(([k]) => k);
  assert.deepEqual(valid, ["d"]);
  assert.deepEqual(mcByNum[31].answer, ["d"]);
}
assert.deepEqual(mcByNum[32].answer, ["c"]);
{
  assert.ok(Math.abs(6.4 ** 2 + 12.0 ** 2 - 13.6 ** 2) < 1e-9);
  const ang = (Math.atan2(12.0, 6.4) * 180) / Math.PI;
  assert.ok(Math.abs(ang - 61.93) < 0.1);
  assert.equal(13.6 / 4, 3.4);
  assert.equal(62 / 2, 31);
  assert.deepEqual(mcByNum[33].answer, ["b"]);
}
{
  const figA = [[2, -2], [6, -2], [6, -6], [2, -4]];
  const figB = [[-3, -1], [-1, -1], [-1, -3], [-3, -2]];
  const seqs = {
    a: ([x, y]) => [0.5 * (x - 8), 0.5 * y],
    b: ([x, y]) => [-0.5 * x, 0.5 * y],
    c: ([x, y]) => [-0.5 * x, -0.5 * y],
    d: ([x, y]) => [0.5 * x - 4, 0.5 * y]
  };
  const valid = Object.entries(seqs)
    .filter(([, fn]) => JSON.stringify(figA.map(fn)) === JSON.stringify(figB))
    .map(([k]) => k);
  assert.deepEqual(valid, ["a", "d"]);
  assert.deepEqual(mcByNum[34].answer, ["a", "d"]);
}

// 4. Verify Challenge Questions math
const chByNum = Object.fromEntries(CHALLENGE_QUESTIONS.map((q) => [q.num, q]));

// CH 1: M(-1,1), A(-4,5) -> B(2,-3); C(x,0), x>0, BC=5 -> C(6,0)
{
  const B = [2 * -1 - -4, 2 * 1 - 5];
  assert.deepEqual(B, [2, -3]);
  const validPositiveX = [];
  for (let x = -20; x <= 20; x++) {
    if (x > 0 && Math.hypot(x - B[0], 0 - B[1]) === 5) validPositiveX.push(x);
  }
  assert.deepEqual(validPositiveX, [6]);
  assert.deepEqual(chByNum[1].fields[0].expected, [2, -3]);
  assert.deepEqual(chByNum[1].fields[1].expected, [6, 0]);
}

// CH 2: (2x + 8) + (3x - 12) = 116 -> x = 24
{
  const x = 24;
  assert.equal((2 * x + 8) + (3 * x - 12), 116);
  assert.equal(chByNum[2].answerNumber, 24);
}

// CH 3: (3x + 12) + (3x + 12) + 2(2x - 12) = 180 -> x = 18, m<BAC = 48
{
  const x = 18;
  const mB = 3 * x + 12;
  const mDAC = 2 * x - 12;
  const mBAC = 2 * mDAC;
  assert.equal(mB + mB + mBAC, 180);
  assert.equal(mBAC, 48);
  assert.deepEqual(chByNum[3].answer, ["c"]);
}

// CH 4: Reverse transformation (a,b) -> 90 CCW (-b,a) -> x-axis (-b,-a) -> (+4,-3) = (1,-9)
{
  const [a, b] = [6, 3];
  const r1 = [-b, a]; // (-3, 6)
  const r2 = [r1[0], -r1[1]]; // (-3, -6)
  const r3 = [r2[0] + 4, r2[1] - 3]; // (1, -9)
  assert.deepEqual(r3, [1, -9]);
  assert.deepEqual(chByNum[4].answerCoords, [6, 3]);
}

// CH 5: Brute-force enumerate all obtuse triangles with sides 11, 19, s (integer s < 19)
{
  const validS = [];
  for (let s = 1; s < 19; s++) {
    if (s + 11 > 19 && s ** 2 + 11 ** 2 < 19 ** 2) validS.push(s);
  }
  assert.deepEqual(validS, [9, 10, 11, 12, 13, 14, 15]);
  assert.equal(validS.length, 7);
  assert.deepEqual(chByNum[5].answer, ["b"]);
}

// CH 6: Proof bank check
{
  const ch6 = chByNum[6];
  const bank = new Set(ch6.wordBank);
  for (const r of ch6.answerRows) assert.ok(bank.has(r.reason), `CH6 missing ${r.reason}`);
  assert.ok(ch6.answerRows.some((r) => r.reason === "Vertical Angles Congruence Theorem"));
}

// 5. Verify all diagrams render & unique clip IDs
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
for (const ch of CHALLENGE_QUESTIONS) {
  if (ch.diagramId) diagramIds.add(ch.diagramId);
}
const svgs = [];
for (const id of diagramIds) {
  const svg = getDiagramSvg(id);
  assert.ok(svg.includes("<svg") && svg.includes("</svg>"), `Diagram ${id} failed`);
  svgs.push(svg);
}
const clips = svgs.join("\n").match(/id="clip-grid-c-\d+"/g) || [];
assert.equal(new Set(clips).size, clips.length, "SVG clipPath IDs must be unique");

// 6. Print MC letter distribution
const dist = { a: 0, b: 0, c: 0, d: 0, e: 0 };
for (const q of MULTIPLE_CHOICE) for (const a of q.answer) dist[a] = (dist[a] || 0) + 1;
console.log("All 50 standard + 6 challenge problems & diagrams verified! MC letter distribution:", dist);
