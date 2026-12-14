import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { FREE_RESPONSE, MULTIPLE_CHOICE, CHALLENGE_QUESTIONS, getDiagramSvg, sym } = require("./exam-data.js");

const DIR = path.dirname(fileURLToPath(import.meta.url));
const OUT_PDF = path.join(DIR, "Geometry_Semester_1_Practice_Exam_Form_C.pdf");
const TEMP_DIR = path.join(os.tmpdir(), "molly_exam_pdf_build_c");
fs.mkdirSync(TEMP_DIR, { recursive: true });

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderPdfFrItem(q) {
  switch (q.type) {
    case "coords":
      return `<div class="pdf-q">
        <div class="q-line"><span class="q-num">${q.num}.</span> ${q.prompt}</div>
        <div class="work-space-row">
          <div style="flex:1"></div>
          <div class="blank-ans">${q.blankLabel}: (________________ , ________________)</div>
        </div>
        <div class="scratch-box"></div>
      </div>`;

    case "number":
      return `<div class="pdf-q">
        <div class="q-line"><span class="q-num">${q.num}.</span> ${q.prompt}</div>
        <div class="work-space-row">
          <div style="flex:1"></div>
          <div class="blank-ans">${q.blankLabel}: ________________________</div>
        </div>
        <div class="scratch-box"></div>
      </div>`;

    case "logic":
      return `<div class="pdf-q">
        <div class="q-line"><span class="q-num">${q.num}.</span> ${q.prompt}</div>
        <div class="pdf-logic">
          <div class="pdf-logic-row">
            <span><strong>Conditional:</strong> ${esc(q.conditional)}</span>
            <span class="tf-col">T &nbsp;/&nbsp; F</span>
          </div>
          ${["Converse", "Inverse", "Contrapositive"]
            .map(
              (lbl) => `
            <div class="pdf-logic-row">
              <div style="flex:1">
                <div class="flex-rule-row"><strong>${lbl}:</strong><span class="flex-rule"></span></div>
                <div class="flex-rule" style="height:18px;"></div>
              </div>
              <span class="tf-col">T &nbsp;/&nbsp; F</span>
            </div>`
            )
            .join("")}
        </div>
      </div>`;

    case "proof":
      return renderPdfProof(q.num + ".", q.prompt, q.wordBank, q.wordBankCols, q.givenHtml, q.proveHtml, q.diagramId, q.numRows);

    case "text":
      return `<div class="pdf-q">
        <div class="q-line"><span class="q-num">${q.num}.</span> ${q.prompt}</div>
        <div class="pdf-flex-row" style="margin-top:8px;">
          <div style="margin-left:22px;">${getDiagramSvg(q.diagramId)}</div>
          <div class="blank-ans" style="margin-top:26px;">${q.blankLabel}: _____________________________</div>
        </div>
      </div>`;

    case "coords-grid":
      return `<div class="pdf-q">
        <div class="q-line"><span class="q-num">${q.num}.</span> ${q.prompt}</div>
        <div class="pdf-flex-row" style="margin-top:8px;align-items:center;">
          <div style="margin-left:18px;">${getDiagramSvg(q.diagramId)}</div>
          <div class="blank-ans">${q.blankLabel}: (________________ , ________________)</div>
        </div>
      </div>`;

    case "grid-triangle":
      return `<div class="pdf-q">
        <div class="q-line"><span class="q-num">${q.num}.</span> ${q.prompt}</div>
        <div style="margin-left:18px;margin-top:8px;">${getDiagramSvg(q.diagramId)}</div>
      </div>`;

    case "dilation":
      return `<div class="pdf-q">
        <div class="q-line"><span class="q-num">${q.num}.</span> ${q.prompt}</div>
        <div class="pdf-flex-row" style="margin-top:8px;align-items:flex-start;">
          <div>${getDiagramSvg(q.diagramId)}</div>
          <div style="flex:1;font-size:10.5pt;">
            <p style="margin:0 0 8px;"><strong>a.</strong> Plot ${sym.tri}<i>XYZ</i> on the coordinate plane provided.</p>
            <p style="margin:0 0 8px;"><strong>b.</strong> The arrows below show that the coordinates on the left are mapped to the coordinates on the right. Fill in the blanks to give the coordinates after the dilation.</p>
            <div style="text-align:center;font-weight:700;margin-bottom:8px;">Original Coordinates &rarr; Final Coordinates</div>
            <div style="text-align:center;line-height:2.2;">
              ${q.pointsInput
                .map((p) => `<div><i>${p.name}</i>(${p.orig[0]}, ${p.orig[1]}) &rarr; <i>${p.name}&prime;</i>(_______ , _______)</div>`)
                .join("")}
            </div>
            <p style="margin:8px 0 0;"><strong>c.</strong> Plot ${sym.tri}<i>X&prime;Y&prime;Z&prime;</i> on the coordinate plane provided.</p>
          </div>
        </div>
        <div style="margin-top:10px;font-size:10.5pt;">
          <strong>d.</strong> Write the general rule that describes the dilation: (<i>x</i>, <i>y</i>) &rarr; (______________ , ______________)
        </div>
      </div>`;

    case "hl-grid":
      return `<div class="pdf-q">
        <div class="q-line"><span class="q-num">${q.num}.</span> ${q.prompt}</div>
        <table class="pdf-hl-table">
          <tr>${q.panels.slice(0, 2).map((p) => renderHlCell(p)).join("")}</tr>
          <tr>${q.panels.slice(2, 4).map((p) => renderHlCell(p)).join("")}</tr>
        </table>
      </div>`;

    case "graph-lines":
      return `<div class="pdf-q">
        <div class="q-line"><span class="q-num">${q.num}.</span> ${q.prompt}</div>
        <div class="pdf-flex-row" style="margin-top:6px;align-items:flex-start;">
          <div style="flex:1;padding-left:20px;font-size:10.5pt;">
            <p style="margin:0 0 38px;"><strong>a.</strong> Graph the line ${q.line1Text}</p>
            <p style="margin:0 0 36px;"><strong>b.</strong> Then graph a second line ${q.line2Text}</p>
            <p style="margin:0 0 12px;"><strong>c.</strong> Are the lines parallel, perpendicular, or neither? Circle One:</p>
            <div style="display:flex;justify-content:space-around;font-weight:600;margin-bottom:18px;">
              <span>Parallel</span><span>Perpendicular</span><span>Neither</span>
            </div>
            <p style="margin:0 0 26px;"><strong>d.</strong> Explain your reasoning behind your answer in part c.</p>
            <div class="rule-line">_______________________________________________________</div>
            <div class="rule-line" style="margin-top:16px;">_______________________________________________________</div>
          </div>
          <div>${getDiagramSvg(q.diagramId)}</div>
        </div>
      </div>`;
  }
}

function renderPdfProof(label, prompt, wordBank, cols, givenHtml, proveHtml, diagramId, numRows) {
  return `<div class="pdf-q">
    <div class="q-line"><span class="q-num">${label}</span> ${prompt}</div>
    <table class="pdf-bank cols-${cols}">
      ${Array.from({ length: Math.ceil(wordBank.length / cols) }, (_, r) => {
        const slice = wordBank.slice(r * cols, (r + 1) * cols);
        return `<tr>${slice.map((w) => `<td>${esc(w)}</td>`).join("")}</tr>`;
      }).join("")}
    </table>
    <div class="pdf-proof-layout">
      <div class="pdf-proof-left">
        <div><strong>Given:</strong> ${givenHtml}</div>
        <div style="margin-bottom:8px;"><strong>Prove:</strong> ${proveHtml}</div>
        <div>${getDiagramSvg(diagramId)}</div>
      </div>
      <table class="pdf-proof-table">
        <thead>
          <tr><th style="width:45%">STATEMENTS</th><th style="width:55%">REASONS</th></tr>
        </thead>
        <tbody>
          ${Array.from({ length: numRows }, (_, i) => `<tr><td>${i + 1}.</td><td></td></tr>`).join("")}
        </tbody>
      </table>
    </div>
  </div>`;
}

function renderHlCell(p) {
  return `<td>
    <div style="display:flex;align-items:flex-start;gap:6px;">
      <span style="font-weight:700;">(${p.key})</span>
      <div style="flex:1;display:flex;justify-content:center;">${getDiagramSvg(p.diagramId)}</div>
    </div>
    <div class="hl-q-bar">
      <span>Can the HL Congruence Property be used?</span>
      <span>&#9675; Yes &nbsp;&nbsp; &#9675; No</span>
    </div>
  </td>`;
}

function renderPdfMcItem(q, isSub = false, numPrefix = null) {
  const isLong = q.choices.some((c) => c.html.length > 42 || c.html.includes("<br>"));
  const choicesHtml = `<div class="pdf-choices ${isLong ? "one-col" : "two-col"}">
    ${q.choices.map((c) => `<div class="pdf-choice"><span class="ch-l">${c.letter}.</span><span>${c.html}</span></div>`).join("")}
  </div>`;

  const inner = `
    <div class="q-line"><span class="q-num">${numPrefix || q.num + "."}</span> ${q.prompt}</div>
    ${q.givenInline ? `<div style="margin:4px 0 6px 20px;font-size:10pt;">${q.givenInline}</div>` : ""}
    ${choicesHtml}`;

  if (isSub) return `<div class="pdf-sub-mc">${inner}</div>`;
  if (q.diagramId) {
    return `<div class="pdf-q">
      <div class="pdf-flex-row">
        <div style="flex:1">${inner}</div>
        <div class="pdf-mc-diag">${getDiagramSvg(q.diagramId)}</div>
      </div>
    </div>`;
  }
  return `<div class="pdf-q">${inner}</div>`;
}

function renderPdfMultipleChoice() {
  let out = "";
  for (let i = 0; i < MULTIPLE_CHOICE.length; i++) {
    const q = MULTIPLE_CHOICE[i];
    if (q.proofGroupStart) {
      const group = [];
      let j = i;
      while (j < MULTIPLE_CHOICE.length && (MULTIPLE_CHOICE[j].proofGroupStart || MULTIPLE_CHOICE[j].inProofGroup)) {
        group.push(MULTIPLE_CHOICE[j]);
        if (MULTIPLE_CHOICE[j].proofGroupEnd) break;
        j++;
      }
      out += `<div class="pdf-q">
        <div class="q-line">${q.proofGroupPrompt}</div>
        <div class="pdf-flex-row" style="margin:8px 0;">
          <div style="flex:1;padding-left:18px;font-size:10pt;">
            <div><strong>Given:</strong> ${q.proofGiven}</div>
            <div style="margin-bottom:8px;"><strong>Prove:</strong> ${q.proofProve}</div>
            <div><strong>Answer Choices for Reasons:</strong></div>
            <ol type="a" style="margin:4px 0 0 22px;padding:0;line-height:1.5;">
              ${q.proofChoiceBank.map((c) => `<li>${esc(c.text)}</li>`).join("")}
            </ol>
          </div>
          <div>${getDiagramSvg(q.diagramId)}</div>
        </div>
        <table class="pdf-mc-proof-table">
          <thead><tr><th>Statements</th><th>Reasons</th></tr></thead>
          <tbody>
            <tr><td>${q.proofFirstStatementHtml}</td><td style="text-align:center;">Given</td></tr>
            ${group
              .map(
                (item) => `<tr>
                  <td>${item.proofStatementHtml}</td>
                  <td>${item.num}. _________ (a, b, c, d, e)</td>
                </tr>`
              )
              .join("")}
          </tbody>
        </table>
      </div>`;
      i = j;
      continue;
    }

    if (q.sharedDiagramId) {
      const group = [];
      let j = i;
      while (j < MULTIPLE_CHOICE.length && (MULTIPLE_CHOICE[j].sharedDiagramId === q.sharedDiagramId || MULTIPLE_CHOICE[j].inSharedDiagram === q.sharedDiagramId)) {
        group.push(MULTIPLE_CHOICE[j]);
        j++;
      }
      out += `<div class="pdf-q">
        <div class="q-line" style="margin-bottom:6px;"><strong>${q.sharedHeader}</strong></div>
        <div class="pdf-flex-row" style="align-items:flex-start;">
          <div style="flex:1">${group.map((item) => renderPdfMcItem(item, true)).join("")}</div>
          <div class="pdf-mc-diag">${getDiagramSvg(q.sharedDiagramId)}</div>
        </div>
      </div>`;
      i = j - 1;
      continue;
    }

    out += renderPdfMcItem(q, false);
  }
  return out;
}

function renderPdfChallengeQuestions() {
  const items = CHALLENGE_QUESTIONS.map((q) => {
    switch (q.type) {
      case "dual-coords":
        return `<div class="pdf-q">
          <div class="q-line"><span class="q-num">Challenge ${q.num}.</span> ${q.prompt}</div>
          <div class="work-space-row" style="gap:24px;justify-content:flex-end;">
            ${q.fields.map((f) => `<div class="blank-ans"><i>${f.label}</i> = (____________ , ____________)</div>`).join("")}
          </div>
          <div class="scratch-box"></div>
        </div>`;
      case "coords":
        return `<div class="pdf-q">
          <div class="q-line"><span class="q-num">Challenge ${q.num}.</span> ${q.prompt}</div>
          <div class="work-space-row">
            <div style="flex:1"></div>
            <div class="blank-ans">${q.blankLabel}: (________________ , ________________)</div>
          </div>
          <div class="scratch-box"></div>
        </div>`;
      case "number": {
        const inner = `<div class="q-line"><span class="q-num">Challenge ${q.num}.</span> ${q.prompt}</div>
          <div style="margin-top:20px;" class="blank-ans"><i>${q.blankLabel}</i> = ________________________</div>`;
        return `<div class="pdf-q">
          <div class="pdf-flex-row">
            <div style="flex:1">${inner}</div>
            <div class="pdf-mc-diag">${getDiagramSvg(q.diagramId)}</div>
          </div>
        </div>`;
      }
      case "mc":
        return renderPdfMcItem(q, false, `Challenge ${q.num}.`);
      case "proof":
        return renderPdfProof(`Challenge ${q.num}.`, q.prompt, q.wordBank, q.wordBankCols, q.givenHtml, q.proveHtml, q.diagramId, q.numRows);
    }
  }).join("");

  return `
    <div class="page-break"></div>
    <div class="pdf-header" style="border-bottom-color:#4f46e5;">
      <div class="hdr-title">Geometry Semester 1 Practice Exam (Form C) &ndash; Challenge Questions</div>
      <div class="hdr-sub">Extra Practice: Multi-step exam-level problems combining Semester 1 concepts.</div>
    </div>
    ${items}`;
}

function renderPdfAnswerKey() {
  const renderKeyCard = (q, titlePrefix, extraCls = "") => {
    let body = `<div><strong>Answer:</strong> ${esc(q.answerDisplay)}</div>`;
    if (q.type === "proof") {
      body = `<table class="ak-proof-table">
        <thead><tr><th>Statements</th><th>Reasons</th></tr></thead>
        <tbody>${q.answerRows.map((r, i) => `<tr><td>${i + 1}. ${esc(r.statement)}</td><td>${esc(r.reason)}</td></tr>`).join("")}</tbody>
      </table>
      ${q.altProof ? `<div class="ak-note">${esc(q.altProof)}</div>` : ""}`;
    } else if (q.type === "mc") {
      body = `<div><strong>Answer:</strong> <span style="font-weight:700;color:#0f766e;">${q.answer.join(", ")}</span></div>`;
    }
    const diag = q.answerDiagramId ? `<div>${getDiagramSvg(q.answerDiagramId)}</div>` : "";
    return `<div class="ak-item ${extraCls}">
      <div class="pdf-flex-row" style="align-items:flex-start;">
        <div style="flex:1">
          <div class="ak-title">${titlePrefix} #${q.num}</div>
          ${body}
          <div class="ak-exp">${esc(q.explanation)}</div>
        </div>
        ${diag}
      </div>
    </div>`;
  };

  const frKey = FREE_RESPONSE.map((q) => renderKeyCard(q, "Free Response")).join("");

  const mcKey = MULTIPLE_CHOICE.map(
    (q) => `<tr>
      <td style="width:40px;font-weight:700;text-align:center;">${q.num}</td>
      <td style="width:58px;font-weight:700;text-align:center;color:#0f766e;">${q.answer.join(", ")}</td>
      <td>${esc(q.explanation)}</td>
    </tr>`
  ).join("");

  const chKey = CHALLENGE_QUESTIONS.map((q) => renderKeyCard(q, "Challenge Question", "ak-ch")).join("");

  return `
    <div class="page-break"></div>
    <div class="pdf-header">
      <div class="hdr-title">Geometry Semester 1 Practice Exam (Form C) &ndash; Answer Key</div>
      <div class="hdr-sub">Complete Verified Solutions for All 50 Exam Problems &amp; 6 Challenge Questions</div>
    </div>
    <h3 class="ak-section-h">Part I: Free Response Answer Key (#1&ndash;11)</h3>
    ${frKey}
    <h3 class="ak-section-h" style="margin-top:16px;">Part II: Multiple Choice Answer Key (#1&ndash;39)</h3>
    <table class="ak-mc-table">
      <thead><tr><th>#</th><th>Key</th><th>Worked Explanation</th></tr></thead>
      <tbody>${mcKey}</tbody>
    </table>
    <h3 class="ak-section-h" style="margin-top:16px;color:#312e81;border-bottom-color:#c7d2fe;">Part III: Challenge Questions Answer Key (#1&ndash;6)</h3>
    ${chKey}`;
}

const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Geometry Semester 1 Practice Exam (Form C)</title>
<style>
  @page {
    size: letter;
    margin: 0.55in 0.58in 0.62in 0.58in;
    @bottom-center {
      content: "Geometry Semester 1 Practice Exam (Form C)  •  Page " counter(page) " of " counter(pages);
      font-family: Arial, sans-serif;
      font-size: 8.5pt;
      color: #64748b;
    }
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: "Georgia", "Cambria", "Times New Roman", serif;
    font-size: 10.5pt;
    line-height: 1.42;
    color: #0f172a;
  }
  .pdf-header {
    border-bottom: 1.8px solid #0f172a;
    padding-bottom: 8px;
    margin-bottom: 16px;
  }
  .meta-line {
    font-size: 10.5pt;
    margin-bottom: 5px;
    display: flex;
    justify-content: space-between;
  }
  .hdr-title {
    font-size: 12.5pt;
    font-weight: 700;
  }
  .hdr-sub {
    font-size: 10pt;
    font-weight: 700;
    margin-top: 2px;
  }
  .page-break {
    break-before: page;
    page-break-before: always;
  }
  .pdf-q {
    break-inside: avoid;
    page-break-inside: avoid;
    margin-bottom: 16px;
  }
  .pdf-sub-mc { margin-bottom: 11px; }
  .q-line { margin-bottom: 6px; }
  .q-num { font-weight: 700; margin-right: 4px; }
  .work-space-row {
    display: flex;
    align-items: center;
    margin-top: 10px;
  }
  .blank-ans { font-size: 10.5pt; }
  .scratch-box { height: 46px; }
  .pdf-flex-row {
    display: flex;
    justify-content: space-between;
    gap: 16px;
  }
  .pdf-mc-diag {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
  }
  .pdf-logic { margin-top: 8px; padding-left: 16px; }
  .pdf-logic-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 12px;
  }
  .rule-line { margin-top: 6px; color: #334155; }
  .flex-rule-row { display: flex; align-items: flex-end; gap: 8px; }
  .flex-rule {
    flex: 1;
    display: block;
    border-bottom: 1px solid #334155;
    height: 15px;
  }
  .tf-col { white-space: nowrap; font-weight: 600; }
  .pdf-bank {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0 12px;
    font-size: 8.8pt;
  }
  .pdf-bank td {
    border: 1px solid #334155;
    padding: 5px 4px;
    text-align: center;
  }
  .pdf-proof-layout { display: flex; gap: 16px; align-items: flex-start; }
  .pdf-proof-left { width: 215px; flex: 0 0 215px; font-size: 10pt; }
  .pdf-proof-table { flex: 1; border-collapse: collapse; font-size: 9.8pt; }
  .pdf-proof-table th, .pdf-proof-table td {
    border: 1px solid #334155;
    padding: 6px 8px;
    height: 40px;
    vertical-align: top;
  }
  .pdf-proof-table th { height: auto; text-align: center; background: #f8fafc; }
  .pdf-hl-table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 9.2pt; }
  .pdf-hl-table td { width: 50%; border: 1px solid #334155; padding: 7px 9px; vertical-align: top; }
  .hl-q-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-top: 1px solid #cbd5e1;
    margin-top: 6px;
    padding-top: 5px;
    font-size: 8.6pt;
  }
  .pdf-choices { margin-left: 20px; margin-top: 4px; }
  .pdf-choices.two-col { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 18px; }
  .pdf-choices.one-col { display: grid; grid-template-columns: 1fr; gap: 4px; }
  .pdf-choice { display: flex; align-items: flex-start; gap: 6px; }
  .ch-l { min-width: 15px; }
  .pdf-mc-proof-table {
    width: 72%;
    border-collapse: collapse;
    margin: 8px 0 4px 18px;
    font-size: 9.8pt;
  }
  .pdf-mc-proof-table th, .pdf-mc-proof-table td {
    border: 1px solid #334155;
    padding: 6px 10px;
    text-align: center;
  }
  .pdf-mc-proof-table th { background: #f8fafc; }
  .math-over { display: inline-block; position: relative; padding-top: 0.44em; line-height: 1; }
  .math-over .over-bar { position: absolute; top: 0.2em; left: 0; right: 0; border-top: 1.25px solid currentColor; }
  .math-over .over-ray, .math-over .over-line {
    position: absolute; top: -0.18em; left: -0.06em; right: -0.06em;
    text-align: center; font-size: 0.88em; letter-spacing: -0.05em; font-style: normal;
  }
  .math-frac {
    display: inline-flex; flex-direction: column; align-items: center;
    vertical-align: middle; font-size: 0.85em; line-height: 1.05; margin: 0 2px;
  }
  .math-frac .frac-num { border-bottom: 1px solid currentColor; padding: 0 3px 1px; }
  .math-frac .frac-den { padding: 1px 3px 0; }
  .ak-section-h {
    margin: 10px 0 8px;
    font-size: 11.5pt;
    border-bottom: 1px solid #cbd5e1;
    padding-bottom: 3px;
    break-after: avoid;
    page-break-after: avoid;
  }
  .ak-item {
    break-inside: avoid; page-break-inside: avoid;
    border: 1px solid #cbd5e1; border-radius: 5px;
    padding: 7px 10px; margin-bottom: 8px; font-size: 9.4pt; background: #f8fafc;
  }
  .ak-item.ak-ch { border-color: #c7d2fe; background: #f5f3ff; }
  .ak-title { font-weight: 700; color: #0f766e; margin-bottom: 2px; }
  .ak-ch .ak-title { color: #312e81; }
  .ak-exp { color: #334155; margin-top: 3px; }
  .ak-note { font-size: 8.6pt; color: #475569; margin-top: 3px; }
  .ak-proof-table { width: 100%; border-collapse: collapse; margin: 4px 0; background: #fff; font-size: 9pt; }
  .ak-proof-table th, .ak-proof-table td { border: 1px solid #94a3b8; padding: 3px 6px; }
  .ak-mc-table { width: 100%; border-collapse: collapse; font-size: 8.5pt; line-height: 1.32; }
  .ak-mc-table th, .ak-mc-table td { border: 1px solid #cbd5e1; padding: 3.1px 6px; vertical-align: top; }
  .ak-mc-table tr { break-inside: avoid; page-break-inside: avoid; }
  .ak-mc-table th { background: #f1f5f9; text-align: left; }
</style>
</head>
<body>
  <div class="pdf-header">
    <div class="meta-line">
      <span><strong>Good luck to</strong> _______________________________________</span>
      <span><strong>Block</strong> ________ &nbsp;&nbsp; <strong>Date</strong> ____________</span>
    </div>
    <div class="hdr-title">Geometry Semester 1 Final Exam Practice (Form C) &ndash; Free Response</div>
  </div>

  ${FREE_RESPONSE.map((q) => renderPdfFrItem(q)).join("")}

  <div class="page-break"></div>
  <div class="pdf-header">
    <div class="meta-line">
      <span><strong>Good luck to</strong> _______________________________________</span>
      <span><strong>Block</strong> ________ &nbsp;&nbsp; <strong>Date</strong> ____________</span>
    </div>
    <div class="hdr-title">Geometry Semester 1 Practice Exam (Form C) &ndash; Multiple Choice</div>
    <div class="hdr-sub">Select the most appropriate answer(s) to each question. Each question is worth 1 point.</div>
  </div>

  ${renderPdfMultipleChoice()}

  ${renderPdfChallengeQuestions()}

  ${renderPdfAnswerKey()}
</body>
</html>`;

const htmlPath = path.join(TEMP_DIR, "print-exam-c.html");
const profileDir = path.join(TEMP_DIR, "chrome-prof");
fs.writeFileSync(htmlPath, fullHtml, "utf8");

const chromeExe = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const fileUrl = "file:///" + htmlPath.replace(/\\/g, "/");

execFileSync(chromeExe, [
  "--headless=new",
  "--disable-gpu",
  `--user-data-dir=${profileDir}`,
  "--no-pdf-header-footer",
  `--print-to-pdf=${OUT_PDF}`,
  fileUrl
], { stdio: "inherit" });

console.log("PDF generated:", OUT_PDF, fs.statSync(OUT_PDF).size, "bytes");
