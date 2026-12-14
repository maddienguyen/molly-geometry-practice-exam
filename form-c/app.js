(function () {
  const { FREE_RESPONSE, MULTIPLE_CHOICE, CHALLENGE_QUESTIONS, getDiagramSvg } = window.ExamData;
  const STORAGE_KEY = "molly_geom_sem1_form_c_v1";

  const defaultState = () => ({
    meta: { name: "", block: "", date: "" },
    fr: {
      1: { x: "", y: "" },
      2: { val: "", work: "" },
      3: {
        converseText: "",
        inverseText: "",
        contrapositiveText: "",
        truths: { conditional: "", converse: "", inverse: "", contrapositive: "" }
      },
      4: { rows: Array.from({ length: 4 }, () => ({ s: "", r: "" })) },
      5: { val: "" },
      6: { x: "", y: "", gridPt: null },
      7: { gridPts: [] },
      8: {
        pts: { X: ["", ""], Y: ["", ""], Z: ["", ""] },
        rule: ["", ""],
        gridOrig: [],
        gridImg: [],
        activeLayer: "orig"
      },
      9: { a: "", b: "", c: "", d: "" },
      10: { rows: Array.from({ length: 5 }, () => ({ s: "", r: "" })) },
      11: {
        line1Pts: [],
        line2Pts: [],
        activeLine: "1",
        relation: "",
        reasoning: ""
      }
    },
    mc: {},
    ch: {
      1: { B: ["", ""], C: ["", ""] },
      2: { val: "" },
      3: "",
      4: { x: "", y: "" },
      5: "",
      6: { rows: Array.from({ length: 6 }, () => ({ s: "", r: "" })) }
    }
  });

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        meta: { ...base.meta, ...(parsed.meta || {}) },
        fr: { ...base.fr, ...(parsed.fr || {}) },
        mc: { ...(parsed.mc || {}) },
        ch: { ...base.ch, ...(parsed.ch || {}) }
      };
    } catch {
      return defaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
    updateProgress();
  }

  function isFrAnswered(num) {
    const d = state.fr[num];
    if (!d) return false;
    switch (num) {
      case 1:
        return d.x.trim() !== "" && d.y.trim() !== "";
      case 2:
        return d.val.trim() !== "";
      case 3:
        return Object.values(d.truths).some((v) => v !== "") || d.converseText.trim() !== "";
      case 4:
      case 10:
        return d.rows.some((r) => r.r !== "" || r.s.trim() !== "");
      case 5:
        return d.val.trim() !== "";
      case 6:
        return (d.x.trim() !== "" && d.y.trim() !== "") || d.gridPt !== null;
      case 7:
        return d.gridPts.length > 0;
      case 8:
        return (
          Object.values(d.pts).some(([x, y]) => x.trim() !== "" || y.trim() !== "") ||
          d.rule[0].trim() !== "" ||
          d.gridOrig.length > 0 ||
          d.gridImg.length > 0
        );
      case 9:
        return Object.values(d).some((v) => v !== "");
      case 11:
        return d.relation !== "" || d.line1Pts.length > 0 || d.line2Pts.length > 0;
      default:
        return false;
    }
  }

  function isChAnswered(num) {
    const d = state.ch[num];
    if (d === undefined || d === null) return false;
    switch (num) {
      case 1:
        return d.B[0].trim() !== "" && d.B[1].trim() !== "" && d.C[0].trim() !== "" && d.C[1].trim() !== "";
      case 2:
        return d.val.trim() !== "";
      case 3:
      case 5:
        return Boolean(d);
      case 4:
        return d.x.trim() !== "" && d.y.trim() !== "";
      case 6:
        return d.rows.some((r) => r.r !== "" || r.s.trim() !== "");
      default:
        return false;
    }
  }

  function updateProgress() {
    let stdCount = 0;
    for (const q of FREE_RESPONSE) if (isFrAnswered(q.num)) stdCount++;
    for (const q of MULTIPLE_CHOICE) {
      const ans = state.mc[q.num];
      if (Array.isArray(ans) ? ans.length > 0 : Boolean(ans)) stdCount++;
    }
    let chCount = 0;
    for (const q of CHALLENGE_QUESTIONS) if (isChAnswered(q.num)) chCount++;

    const pill = document.getElementById("progressPill");
    if (pill) pill.textContent = `Answered: ${stdCount}/50 (+${chCount}/6)`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---------------- RENDER FREE RESPONSE ----------------

  function renderFreeResponse() {
    const container = document.getElementById("freeResponseContainer");
    container.innerHTML = FREE_RESPONSE.map((q) => renderFrCard(q)).join("");
    attachFrListeners();
    redrawAllInteractiveGrids();
  }

  function renderFrCard(q) {
    let body = "";
    switch (q.type) {
      case "coords": {
        const d = state.fr[q.num];
        body = `
          <div class="q-prompt"><span class="q-num">${q.num}.</span>${q.prompt}</div>
          <div class="inline-coords">
            <span>${q.blankLabel} (</span>
            <input class="inline-input" data-fr-coord="${q.num}:x" value="${escapeHtml(d.x)}" aria-label="Midpoint x" />
            <span>,</span>
            <input class="inline-input" data-fr-coord="${q.num}:y" value="${escapeHtml(d.y)}" aria-label="Midpoint y" />
            <span>)</span>
          </div>`;
        break;
      }
      case "number": {
        const d = state.fr[q.num];
        body = `
          <div class="q-prompt"><span class="q-num">${q.num}.</span>${q.prompt}</div>
          <div class="inline-coords">
            <span>${q.blankLabel}:</span>
            <input class="inline-input" data-fr-num="${q.num}:val" value="${escapeHtml(d.val)}" aria-label="Distance" />
          </div>
          <textarea class="work-area" data-fr-num="${q.num}:work" placeholder="Optional: type your steps or work here...">${escapeHtml(d.work)}</textarea>`;
        break;
      }
      case "logic": {
        const d = state.fr[q.num];
        body = `
          <div class="q-prompt"><span class="q-num">${q.num}.</span>${q.prompt}</div>
          <div class="logic-table">
            ${q.rows
              .map((r) => {
                const tfVal = d.truths[r.key] || "";
                const textHtml = r.readOnly
                  ? `<div>${escapeHtml(r.text)}</div>`
                  : `<input class="text-input" data-fr3-text="${r.key}Text" value="${escapeHtml(d[r.key + "Text"] || "")}" placeholder="Write the ${r.label.toLowerCase()}..." />`;
                return `
                  <div class="logic-row">
                    <div class="logic-label">${r.label}:</div>
                    <div>${textHtml}</div>
                    <div class="tf-group" role="group" aria-label="${r.label} truth value">
                      <button type="button" class="tf-btn ${tfVal === "T" ? "active" : ""}" data-fr3-tf="${r.key}:T">T</button>
                      <button type="button" class="tf-btn ${tfVal === "F" ? "active" : ""}" data-fr3-tf="${r.key}:F">F</button>
                    </div>
                  </div>`;
              })
              .join("")}
          </div>`;
        break;
      }
      case "proof": {
        const d = state.fr[q.num];
        const bankColsClass = q.wordBankCols === 5 ? "cols-5" : "cols-3";
        const optionsHtml = [`<option value="">-- Select Reason --</option>`]
          .concat(q.wordBank.map((w) => `<option value="${escapeHtml(w)}">${escapeHtml(w)}</option>`))
          .join("");
        body = `
          <div class="q-prompt"><span class="q-num">${q.num}.</span>${q.prompt}</div>
          <div class="word-bank ${bankColsClass}">
            ${q.wordBank.map((w) => `<div class="bank-cell">${escapeHtml(w)}</div>`).join("")}
          </div>
          <div class="proof-layout">
            <div>
              <div class="proof-given-box">
                <div><strong>Given:</strong> ${q.givenHtml}</div>
                <div><strong>Prove:</strong> ${q.proveHtml}</div>
              </div>
              <div class="q-diagram">${getDiagramSvg(q.diagramId)}</div>
            </div>
            <div>
              <table class="proof-table">
                <thead>
                  <tr>
                    <th style="width:45%">STATEMENTS</th>
                    <th style="width:55%">REASONS</th>
                  </tr>
                </thead>
                <tbody>
                  ${d.rows
                    .map(
                      (row, idx) => `
                      <tr>
                        <td>
                          <div style="display:flex;align-items:center;gap:6px;">
                            <strong>${idx + 1}.</strong>
                            <input class="proof-stmt-input" data-proof-stmt="${q.num}:${idx}" value="${escapeHtml(row.s)}" placeholder="Statement ${idx + 1}" />
                          </div>
                        </td>
                        <td>
                          <select class="proof-select" data-proof-reason="${q.num}:${idx}" aria-label="Problem ${q.num} reason ${idx + 1}">
                            ${optionsHtml.replace(`value="${escapeHtml(row.r)}"`, `value="${escapeHtml(row.r)}" selected`)}
                          </select>
                        </td>
                      </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>`;
        break;
      }
      case "text": {
        const d = state.fr[q.num];
        body = `
          <div class="q-row">
            <div class="q-main">
              <div class="q-prompt"><span class="q-num">${q.num}.</span>${q.prompt}</div>
              <div class="inline-coords" style="margin-top:14px;">
                <span>${q.blankLabel}:</span>
                <input class="inline-input wide" data-fr5-input="val" value="${escapeHtml(d.val)}" placeholder="e.g. AB < BC < AC" />
              </div>
            </div>
            <div class="q-diagram">${getDiagramSvg(q.diagramId)}</div>
          </div>`;
        break;
      }
      case "coords-grid": {
        const d = state.fr[q.num];
        body = `
          <div class="q-prompt"><span class="q-num">${q.num}.</span>${q.prompt}</div>
          <div class="q-row" style="margin-top:10px;align-items:center;">
            <div class="grid-widget">
              ${getDiagramSvg(q.diagramId)}
              <div class="grid-controls">
                <button type="button" class="btn btn-light btn-sm" data-grid-clear="6">Clear Point</button>
              </div>
              <div class="grid-readout" id="readout-fr6">Click the grid to plot the final point.</div>
            </div>
            <div class="q-main">
              <div class="inline-coords">
                <span>${q.blankLabel}: (</span>
                <input class="inline-input" data-fr-coord="6:x" value="${escapeHtml(d.x)}" aria-label="Final point x" />
                <span>,</span>
                <input class="inline-input" data-fr-coord="6:y" value="${escapeHtml(d.y)}" aria-label="Final point y" />
                <span>)</span>
              </div>
            </div>
          </div>`;
        break;
      }
      case "grid-triangle": {
        body = `
          <div class="q-prompt"><span class="q-num">${q.num}.</span>${q.prompt}</div>
          <div class="grid-widget" style="align-items:flex-start;margin-top:10px;">
            ${getDiagramSvg(q.diagramId)}
            <div class="grid-controls">
              <button type="button" class="btn btn-light btn-sm" data-grid-undo="7">Undo Point</button>
              <button type="button" class="btn btn-light btn-sm" data-grid-clear="7">Clear Triangle</button>
            </div>
            <div class="grid-readout" id="readout-fr7">Click 3 vertices on the grid to draw the rotated triangle.</div>
          </div>`;
        break;
      }
      case "dilation": {
        const d = state.fr[q.num];
        body = `
          <div class="q-prompt"><span class="q-num">${q.num}.</span>${q.prompt}</div>
          <div class="q-row" style="margin-top:10px;">
            <div class="grid-widget">
              ${getDiagramSvg(q.diagramId)}
              <div class="grid-controls">
                <button type="button" class="grid-mode-btn ${d.activeLayer === "orig" ? "active-blue" : ""}" data-fr8-layer="orig">Plot &triangle;XYZ (Blue)</button>
                <button type="button" class="grid-mode-btn ${d.activeLayer === "img" ? "active-green" : ""}" data-fr8-layer="img">Plot &triangle;X&prime;Y&prime;Z&prime; (Green)</button>
                <button type="button" class="btn btn-light btn-sm" data-grid-clear="8">Clear Grid</button>
              </div>
              <div class="grid-readout" id="readout-fr8">Select a triangle above, then click 3 vertices on the grid.</div>
            </div>
            <div class="q-main">
              <p style="margin-top:0;"><strong>a.</strong> Plot &triangle;<i>XYZ</i> on the coordinate plane provided.</p>
              <p><strong>b.</strong> The arrows below show that the coordinates on the left are mapped to the coordinates on the right. Fill in the blanks to give the coordinates after the dilation.</p>
              <div style="text-align:center;font-weight:700;margin-bottom:8px;">Original Coordinates &rarr; Final Coordinates</div>
              <div style="display:grid;gap:10px;justify-content:center;">
                ${q.pointsInput
                  .map(
                    (p) => `
                  <div class="inline-coords" style="margin-top:0;">
                    <span><i>${p.name}</i>(${p.orig[0]}, ${p.orig[1]}) &rarr; <i>${p.name}&prime;</i>(</span>
                    <input class="inline-input" style="width:52px" data-fr8-pt="${p.name}:0" value="${escapeHtml(d.pts[p.name][0])}" />
                    <span>,</span>
                    <input class="inline-input" style="width:52px" data-fr8-pt="${p.name}:1" value="${escapeHtml(d.pts[p.name][1])}" />
                    <span>)</span>
                  </div>`
                  )
                  .join("")}
              </div>
              <p style="margin-top:14px;"><strong>c.</strong> Plot &triangle;<i>X&prime;Y&prime;Z&prime;</i> on the coordinate plane provided.</p>
            </div>
          </div>
          <div style="margin-top:14px;">
            <strong>d.</strong> Write the general rule that describes the dilation:
            <span class="inline-coords" style="margin-top:0;">
              (<i>x</i>, <i>y</i>) &rarr; (
              <input class="inline-input" style="width:74px" data-fr8-rule="0" value="${escapeHtml(d.rule[0])}" />,
              <input class="inline-input" style="width:74px" data-fr8-rule="1" value="${escapeHtml(d.rule[1])}" />
              )
            </span>
          </div>`;
        break;
      }
      case "hl-grid": {
        const d = state.fr[q.num];
        body = `
          <div class="q-prompt"><span class="q-num">${q.num}.</span>${q.prompt}</div>
          <div class="hl-grid">
            ${q.panels
              .map(
                (p) => `
              <div class="hl-cell">
                <div class="hl-head">
                  <span class="hl-label">(${p.key})</span>
                  <div style="flex:1;display:flex;justify-content:center;">${getDiagramSvg(p.diagramId)}</div>
                </div>
                <div class="hl-footer">
                  <span>Can the HL Congruence Property be used?</span>
                  <div class="hl-radios">
                    <label><input type="radio" name="fr9-${p.key}" value="Yes" ${d[p.key] === "Yes" ? "checked" : ""} data-fr9="${p.key}" /> Yes</label>
                    <label><input type="radio" name="fr9-${p.key}" value="No" ${d[p.key] === "No" ? "checked" : ""} data-fr9="${p.key}" /> No</label>
                  </div>
                </div>
              </div>`
              )
              .join("")}
          </div>`;
        break;
      }
      case "graph-lines": {
        const d = state.fr[q.num];
        body = `
          <div class="q-prompt"><span class="q-num">${q.num}.</span>${q.prompt}</div>
          <div class="q-row" style="margin-top:8px;">
            <div class="q-main">
              <p style="margin-top:0;"><strong>a.</strong> Graph the line ${q.line1Text}</p>
              <p><strong>b.</strong> Then graph a second line ${q.line2Text}</p>
              <p><strong>c.</strong> Are the lines parallel, perpendicular, or neither? Select one:</p>
              <div class="tf-group" style="gap:10px;margin:6px 0 12px;">
                ${["Parallel", "Perpendicular", "Neither"]
                  .map(
                    (opt) =>
                      `<button type="button" class="tf-btn ${d.relation === opt ? "active" : ""}" data-fr11-rel="${opt}">${opt}</button>`
                  )
                  .join("")}
              </div>
              <p style="margin-bottom:4px;"><strong>d.</strong> Explain your reasoning behind your answer in part c.</p>
              <textarea class="work-area" data-fr11-reason="1" placeholder="Explain using the slopes of both lines...">${escapeHtml(d.reasoning)}</textarea>
            </div>
            <div class="grid-widget">
              ${getDiagramSvg(q.diagramId)}
              <div class="grid-controls">
                <button type="button" class="grid-mode-btn ${d.activeLine === "1" ? "active-blue" : ""}" data-fr11-line="1">Plot Line 1 (Blue)</button>
                <button type="button" class="grid-mode-btn ${d.activeLine === "2" ? "active-red" : ""}" data-fr11-line="2">Plot Line 2 (Red)</button>
                <button type="button" class="btn btn-light btn-sm" data-grid-clear="11">Clear Lines</button>
              </div>
              <div class="grid-readout" id="readout-fr11">Choose Line 1 or Line 2, then click any 2 points on that line.</div>
            </div>
          </div>`;
        break;
      }
    }

    return `<article class="question-card" id="card-fr${q.num}">
      ${body}
      <div class="q-feedback" id="fb-fr${q.num}"></div>
    </article>`;
  }

  function attachFrListeners() {
    document.querySelectorAll("[data-fr-coord]").forEach((el) => {
      el.addEventListener("input", () => {
        const [num, axis] = el.dataset.frCoord.split(":");
        state.fr[Number(num)][axis] = el.value;
        saveState();
      });
    });

    document.querySelectorAll("[data-fr-num]").forEach((el) => {
      el.addEventListener("input", () => {
        const [num, field] = el.dataset.frNum.split(":");
        state.fr[Number(num)][field] = el.value;
        saveState();
      });
    });

    document.querySelectorAll("[data-fr3-text]").forEach((el) => {
      el.addEventListener("input", () => {
        state.fr[3][el.dataset.fr3Text] = el.value;
        saveState();
      });
    });

    document.querySelectorAll("[data-fr3-tf]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [key, val] = btn.dataset.fr3Tf.split(":");
        state.fr[3].truths[key] = val;
        btn.parentElement.querySelectorAll(".tf-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        saveState();
      });
    });

    document.querySelectorAll("[data-proof-stmt]").forEach((el) => {
      el.addEventListener("input", () => {
        const [num, idx] = el.dataset.proofStmt.split(":");
        state.fr[Number(num)].rows[Number(idx)].s = el.value;
        saveState();
      });
    });

    document.querySelectorAll("[data-proof-reason]").forEach((el) => {
      el.addEventListener("change", () => {
        const [num, idx] = el.dataset.proofReason.split(":");
        state.fr[Number(num)].rows[Number(idx)].r = el.value;
        saveState();
      });
    });

    const fr5El = document.querySelector("[data-fr5-input]");
    if (fr5El) {
      fr5El.addEventListener("input", () => {
        state.fr[5].val = fr5El.value;
        saveState();
      });
    }

    document.querySelectorAll("[data-fr8-layer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.fr[8].activeLayer = btn.dataset.fr8Layer;
        document.querySelectorAll("[data-fr8-layer]").forEach((b) => b.classList.remove("active-blue", "active-green"));
        btn.classList.add(btn.dataset.fr8Layer === "orig" ? "active-blue" : "active-green");
        saveState();
      });
    });

    document.querySelectorAll("[data-fr8-pt]").forEach((el) => {
      el.addEventListener("input", () => {
        const [pt, idx] = el.dataset.fr8Pt.split(":");
        state.fr[8].pts[pt][Number(idx)] = el.value;
        saveState();
      });
    });

    document.querySelectorAll("[data-fr8-rule]").forEach((el) => {
      el.addEventListener("input", () => {
        state.fr[8].rule[Number(el.dataset.fr8Rule)] = el.value;
        saveState();
      });
    });

    document.querySelectorAll("[data-fr9]").forEach((el) => {
      el.addEventListener("change", () => {
        state.fr[9][el.dataset.fr9] = el.value;
        saveState();
      });
    });

    document.querySelectorAll("[data-fr11-line]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.fr[11].activeLine = btn.dataset.fr11Line;
        document.querySelectorAll("[data-fr11-line]").forEach((b) => b.classList.remove("active-blue", "active-red"));
        btn.classList.add(btn.dataset.fr11Line === "1" ? "active-blue" : "active-red");
        saveState();
      });
    });

    document.querySelectorAll("[data-fr11-rel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.fr[11].relation = btn.dataset.fr11Rel;
        document.querySelectorAll("[data-fr11-rel]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        saveState();
      });
    });

    const fr11Reason = document.querySelector("[data-fr11-reason]");
    if (fr11Reason) {
      fr11Reason.addEventListener("input", () => {
        state.fr[11].reasoning = fr11Reason.value;
        saveState();
      });
    }

    document.querySelectorAll("[data-grid-clear]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.gridClear);
        if (id === 6) state.fr[6].gridPt = null;
        if (id === 7) state.fr[7].gridPts = [];
        if (id === 8) {
          state.fr[8].gridOrig = [];
          state.fr[8].gridImg = [];
        }
        if (id === 11) {
          state.fr[11].line1Pts = [];
          state.fr[11].line2Pts = [];
        }
        saveState();
        redrawAllInteractiveGrids();
      });
    });

    const undo7 = document.querySelector("[data-grid-undo='7']");
    if (undo7) {
      undo7.addEventListener("click", () => {
        state.fr[7].gridPts.pop();
        saveState();
        redrawAllInteractiveGrids();
      });
    }

    document.querySelectorAll("svg[data-interactive-grid]").forEach((svg) => {
      svg.addEventListener("click", (evt) => {
        const pt = getSnapGridCoords(svg, evt);
        if (!pt) return;
        const id = svg.dataset.interactiveGrid;
        if (id === "fr6") {
          state.fr[6].gridPt = pt;
        } else if (id === "fr7") {
          if (state.fr[7].gridPts.length >= 3) state.fr[7].gridPts = [];
          state.fr[7].gridPts.push(pt);
        } else if (id === "fr8") {
          const arr = state.fr[8].activeLayer === "orig" ? state.fr[8].gridOrig : state.fr[8].gridImg;
          if (arr.length >= 3) arr.length = 0;
          arr.push(pt);
        } else if (id === "fr11") {
          const arr = state.fr[11].activeLine === "1" ? state.fr[11].line1Pts : state.fr[11].line2Pts;
          if (arr.length >= 2) arr.length = 0;
          arr.push(pt);
        }
        saveState();
        redrawAllInteractiveGrids();
      });
    });
  }

  function getSnapGridCoords(svg, evt) {
    const rect = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    const svgX = ((evt.clientX - rect.left) / rect.width) * vb.width;
    const svgY = ((evt.clientY - rect.top) / rect.height) * vb.height;
    const min = Number(svg.dataset.min);
    const max = Number(svg.dataset.max);
    const pad = Number(svg.dataset.pad);
    const plotSize = Number(svg.dataset.plotSize);
    const span = max - min;
    const gx = Math.round(min + ((svgX - pad) / plotSize) * span);
    const gy = Math.round(max - ((svgY - pad) / plotSize) * span);
    if (gx < min || gx > max || gy < min || gy > max) return null;
    return [gx, gy];
  }

  function gridConverters(svg) {
    const min = Number(svg.dataset.min);
    const max = Number(svg.dataset.max);
    const pad = Number(svg.dataset.pad);
    const plotSize = Number(svg.dataset.plotSize);
    const span = max - min;
    return {
      min,
      max,
      toX: (x) => pad + ((x - min) / span) * plotSize,
      toY: (y) => pad + ((max - y) / span) * plotSize
    };
  }

  function clipLineToBox(p1, p2, min, max) {
    const [x1, y1] = p1;
    const [x2, y2] = p2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    if (dx === 0 && dy === 0) return null;
    const pts = [];
    if (Math.abs(dx) > 1e-9) {
      for (const x of [min, max]) {
        const y = y1 + ((x - x1) * dy) / dx;
        if (y >= min - 1e-6 && y <= max + 1e-6) pts.push([x, y]);
      }
    }
    if (Math.abs(dy) > 1e-9) {
      for (const y of [min, max]) {
        const x = x1 + ((y - y1) * dx) / dy;
        if (x > min + 1e-6 && x < max - 1e-6) pts.push([x, y]);
      }
    }
    if (pts.length < 2) return null;
    return [pts[0], pts[pts.length - 1]];
  }

  function redrawAllInteractiveGrids() {
    const svg6 = document.querySelector("svg[data-interactive-grid='fr6']");
    if (svg6) {
      const layer = svg6.querySelector(".user-plot-layer");
      const { toX, toY } = gridConverters(svg6);
      const pt = state.fr[6].gridPt;
      layer.innerHTML = pt
        ? `<circle cx="${toX(pt[0])}" cy="${toY(pt[1])}" r="4.8" fill="#0f766e" stroke="#fff" stroke-width="1.2"/>`
        : "";
      const ro = document.getElementById("readout-fr6");
      if (ro) ro.textContent = pt ? `Plotted point: (${pt[0]}, ${pt[1]})` : "Click the grid to plot the final point.";
    }

    const svg7 = document.querySelector("svg[data-interactive-grid='fr7']");
    if (svg7) {
      const layer = svg7.querySelector(".user-plot-layer");
      const { toX, toY } = gridConverters(svg7);
      const pts = state.fr[7].gridPts;
      let html = "";
      if (pts.length >= 2) {
        const coords = pts.map(([x, y]) => `${toX(x)},${toY(y)}`).join(" ");
        html += pts.length === 3
          ? `<polygon points="${coords}" fill="rgba(37, 99, 235, 0.2)" stroke="#2563eb" stroke-width="2"/>`
          : `<polyline points="${coords}" fill="none" stroke="#2563eb" stroke-width="2"/>`;
      }
      pts.forEach(([x, y]) => {
        html += `<circle cx="${toX(x)}" cy="${toY(y)}" r="4" fill="#2563eb" stroke="#fff" stroke-width="1"/>`;
      });
      layer.innerHTML = html;
      const ro = document.getElementById("readout-fr7");
      if (ro) {
        ro.textContent = pts.length
          ? `Vertices (${pts.length}/3): ${pts.map(([x, y]) => `(${x}, ${y})`).join(", ")}`
          : "Click 3 vertices on the grid to draw the rotated triangle.";
      }
    }

    const svg8 = document.querySelector("svg[data-interactive-grid='fr8']");
    if (svg8) {
      const layer = svg8.querySelector(".user-plot-layer");
      const { toX, toY } = gridConverters(svg8);
      const drawPoly = (pts, color, fill) => {
        let out = "";
        if (pts.length >= 2) {
          const coords = pts.map(([x, y]) => `${toX(x)},${toY(y)}`).join(" ");
          out += pts.length === 3
            ? `<polygon points="${coords}" fill="${fill}" stroke="${color}" stroke-width="2"/>`
            : `<polyline points="${coords}" fill="none" stroke="${color}" stroke-width="2"/>`;
        }
        pts.forEach(([x, y]) => {
          out += `<circle cx="${toX(x)}" cy="${toY(y)}" r="3.8" fill="${color}" stroke="#fff" stroke-width="1"/>`;
        });
        return out;
      };
      layer.innerHTML =
        drawPoly(state.fr[8].gridOrig, "#2563eb", "rgba(37,99,235,0.16)") +
        drawPoly(state.fr[8].gridImg, "#16a34a", "rgba(22,163,74,0.18)");
      const ro = document.getElementById("readout-fr8");
      if (ro) {
        const o = state.fr[8].gridOrig.map(([x, y]) => `(${x},${y})`).join(" ");
        const im = state.fr[8].gridImg.map(([x, y]) => `(${x},${y})`).join(" ");
        ro.textContent = o || im ? `Blue △XYZ: [${o || "—"}]  |  Green △X'Y'Z': [${im || "—"}]` : "Select a triangle above, then click 3 vertices on the grid.";
      }
    }

    const svg11 = document.querySelector("svg[data-interactive-grid='fr11']");
    if (svg11) {
      const layer = svg11.querySelector(".user-plot-layer");
      const { min, max, toX, toY } = gridConverters(svg11);
      const drawLine = (pts, color) => {
        let out = "";
        if (pts.length === 2) {
          const seg = clipLineToBox(pts[0], pts[1], min, max);
          if (seg) {
            out += `<line x1="${toX(seg[0][0])}" y1="${toY(seg[0][1])}" x2="${toX(seg[1][0])}" y2="${toY(seg[1][1])}" stroke="${color}" stroke-width="2.2"/>`;
          }
        }
        pts.forEach(([x, y]) => {
          out += `<circle cx="${toX(x)}" cy="${toY(y)}" r="4" fill="${color}" stroke="#fff" stroke-width="1"/>`;
        });
        return out;
      };
      layer.innerHTML =
        drawLine(state.fr[11].line1Pts, "#2563eb") +
        drawLine(state.fr[11].line2Pts, "#dc2626");
      const ro = document.getElementById("readout-fr11");
      if (ro) {
        const l1 = state.fr[11].line1Pts.map(([x, y]) => `(${x},${y})`).join(" ");
        const l2 = state.fr[11].line2Pts.map(([x, y]) => `(${x},${y})`).join(" ");
        ro.textContent = l1 || l2 ? `Line 1: [${l1 || "—"}]  |  Line 2: [${l2 || "—"}]` : "Choose Line 1 or Line 2, then click any 2 points on that line.";
      }
    }
  }

  // ---------------- RENDER MULTIPLE CHOICE ----------------

  function renderMultipleChoice() {
    const container = document.getElementById("multipleChoiceContainer");
    let html = "";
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
        html += renderMcProofGroup(group);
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
        html += renderMcSharedDiagramGroup(q.sharedHeader, q.sharedDiagramId, group);
        i = j - 1;
        continue;
      }

      html += renderMcCard(q);
    }
    container.innerHTML = html;
    attachMcListeners();
  }

  function renderMcProofGroup(group) {
    const first = group[0];
    return `<article class="question-card" id="card-mc-group-11-15">
      <div class="q-prompt">${first.proofGroupPrompt}</div>
      <div class="q-row" style="margin:12px 0;">
        <div class="q-main">
          <div><strong>Given:</strong> ${first.proofGiven}</div>
          <div style="margin-bottom:10px;"><strong>Prove:</strong> ${first.proofProve}</div>
          <div><strong>Answer Choices for Reasons:</strong></div>
          <ol type="a" style="margin:6px 0 0 20px;padding:0;">
            ${first.proofChoiceBank.map((c) => `<li>${escapeHtml(c.text)}</li>`).join("")}
          </ol>
        </div>
        <div class="q-diagram">${getDiagramSvg(first.diagramId)}</div>
      </div>
      <table class="proof-table">
        <thead><tr><th style="width:45%">Statements</th><th style="width:55%">Reasons</th></tr></thead>
        <tbody>
          <tr>
            <td>${first.proofFirstStatementHtml}</td>
            <td style="text-align:center;">Given</td>
          </tr>
          ${group
            .map((item) => {
              const sel = state.mc[item.num] || "";
              return `
              <tr id="row-mc${item.num}">
                <td>${item.proofStatementHtml}</td>
                <td>
                  <div style="display:flex;align-items:center;flex-wrap:wrap;gap:10px;">
                    <strong>${item.num}.</strong>
                    ${item.choices
                      .map(
                        (c) => `
                      <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;">
                        <input type="radio" name="mc-${item.num}" value="${c.letter}" ${sel === c.letter ? "checked" : ""} data-mc="${item.num}" />
                        <span>${c.letter}</span>
                      </label>`
                      )
                      .join("")}
                    <span class="q-feedback" id="fb-mc${item.num}" style="margin-top:0;padding:2px 8px;"></span>
                  </div>
                </td>
              </tr>`;
            })
            .join("")}
        </tbody>
      </table>
    </article>`;
  }

  function renderMcSharedDiagramGroup(header, diagramId, group) {
    return `<article class="shared-group-card">
      <div class="q-prompt"><strong>${header}</strong></div>
      <div class="shared-group-layout">
        <div class="shared-group-questions">
          ${group.map((q) => renderMcInner(q, true)).join("")}
        </div>
        <div class="q-diagram">${getDiagramSvg(diagramId)}</div>
      </div>
    </article>`;
  }

  function renderMcCard(q) {
    return `<article class="question-card" id="card-mc${q.num}">
      ${renderMcInner(q, false)}
    </article>`;
  }

  function renderMcInner(q, isSub) {
    const sel = state.mc[q.num];
    const isLong = q.choices.some((c) => c.html.length > 42 || c.html.includes("<br>"));
    const inputType = q.multiSelect ? "checkbox" : "radio";
    const choicesHtml = `
      <div class="mc-choices ${isLong ? "single-col" : ""}">
        ${q.choices
          .map((c) => {
            const checked = q.multiSelect ? Array.isArray(sel) && sel.includes(c.letter) : sel === c.letter;
            return `
            <label class="choice-option ${checked ? "is-selected" : ""}" data-choice-wrap="${q.num}:${c.letter}">
              <input type="${inputType}" name="mc-${q.num}" value="${c.letter}" ${checked ? "checked" : ""} data-mc="${q.num}" ${q.multiSelect ? "data-multi='1'" : ""} />
              <span class="choice-letter">${c.letter}.</span>
              <span>${c.html}</span>
            </label>`;
          })
          .join("")}
      </div>`;

    const leftContent = `
      <div class="q-prompt"><span class="q-num">${q.num}.</span>${q.prompt}</div>
      ${q.givenInline ? `<div style="margin:6px 0 8px;">${q.givenInline}</div>` : ""}
      ${choicesHtml}
      <div class="q-feedback" id="fb-mc${q.num}"></div>`;

    if (isSub) {
      return `<div class="sub-mc-item" id="card-mc${q.num}">${leftContent}</div>`;
    }
    if (q.diagramId) {
      return `<div class="q-row">
        <div class="q-main">${leftContent}</div>
        <div class="q-diagram">${getDiagramSvg(q.diagramId)}</div>
      </div>`;
    }
    return leftContent;
  }

  function attachMcListeners() {
    document.querySelectorAll("[data-mc]").forEach((input) => {
      input.addEventListener("change", () => {
        const num = Number(input.dataset.mc);
        const isMulti = input.dataset.multi === "1";
        if (isMulti) {
          const checked = Array.from(document.querySelectorAll(`input[name="mc-${num}"]:checked`)).map((el) => el.value);
          state.mc[num] = checked;
        } else {
          state.mc[num] = input.value;
        }
        document.querySelectorAll(`[data-choice-wrap^="${num}:"]`).forEach((wrap) => {
          const letter = wrap.dataset.choiceWrap.split(":")[1];
          const val = state.mc[num];
          const active = Array.isArray(val) ? val.includes(letter) : val === letter;
          wrap.classList.toggle("is-selected", active);
        });
        saveState();
      });
    });
  }

  // ---------------- RENDER CHALLENGE QUESTIONS ----------------

  function renderChallengeQuestions() {
    const container = document.getElementById("challengeQuestionsContainer");
    container.innerHTML = CHALLENGE_QUESTIONS.map((q) => renderChallengeCard(q)).join("");
    attachChallengeListeners();
  }

  function renderChallengeCard(q) {
    let body = "";
    switch (q.type) {
      case "dual-coords": {
        const d = state.ch[q.num];
        body = `
          <div class="q-prompt"><span class="q-num">Challenge ${q.num}.</span>${q.prompt}</div>
          <div style="display:flex;flex-wrap:wrap;gap:22px;margin-top:8px;">
            ${q.fields
              .map(
                (f) => `
              <div class="inline-coords" style="margin-top:0;">
                <span><strong><i>${f.label}</i></strong> = (</span>
                <input class="inline-input" data-ch-dual="${q.num}:${f.key}:0" value="${escapeHtml(d[f.key][0])}" aria-label="Challenge ${q.num} ${f.label} x" />
                <span>,</span>
                <input class="inline-input" data-ch-dual="${q.num}:${f.key}:1" value="${escapeHtml(d[f.key][1])}" aria-label="Challenge ${q.num} ${f.label} y" />
                <span>)</span>
              </div>`
              )
              .join("")}
          </div>`;
        break;
      }
      case "coords": {
        const d = state.ch[q.num];
        body = `
          <div class="q-prompt"><span class="q-num">Challenge ${q.num}.</span>${q.prompt}</div>
          <div class="inline-coords">
            <span>${q.blankLabel}: (</span>
            <input class="inline-input" data-ch-coord="${q.num}:x" value="${escapeHtml(d.x)}" aria-label="Challenge ${q.num} x" />
            <span>,</span>
            <input class="inline-input" data-ch-coord="${q.num}:y" value="${escapeHtml(d.y)}" aria-label="Challenge ${q.num} y" />
            <span>)</span>
          </div>`;
        break;
      }
      case "number": {
        const d = state.ch[q.num];
        const inner = `
          <div class="q-prompt"><span class="q-num">Challenge ${q.num}.</span>${q.prompt}</div>
          <div class="inline-coords">
            <span><i>${q.blankLabel}</i> =</span>
            <input class="inline-input" data-ch-num="${q.num}" value="${escapeHtml(d.val)}" aria-label="Challenge ${q.num} value" />
          </div>`;
        body = q.diagramId
          ? `<div class="q-row"><div class="q-main">${inner}</div><div class="q-diagram">${getDiagramSvg(q.diagramId)}</div></div>`
          : inner;
        break;
      }
      case "mc": {
        const sel = state.ch[q.num] || "";
        const choicesHtml = `
          <div class="mc-choices">
            ${q.choices
              .map(
                (c) => `
              <label class="choice-option ${sel === c.letter ? "is-selected" : ""}" data-ch-choice-wrap="${q.num}:${c.letter}">
                <input type="radio" name="ch-${q.num}" value="${c.letter}" ${sel === c.letter ? "checked" : ""} data-ch-mc="${q.num}" />
                <span class="choice-letter">${c.letter}.</span>
                <span>${c.html}</span>
              </label>`
              )
              .join("")}
          </div>`;
        const inner = `<div class="q-prompt"><span class="q-num">Challenge ${q.num}.</span>${q.prompt}</div>${choicesHtml}`;
        body = q.diagramId
          ? `<div class="q-row"><div class="q-main">${inner}</div><div class="q-diagram">${getDiagramSvg(q.diagramId)}</div></div>`
          : inner;
        break;
      }
      case "proof": {
        const d = state.ch[q.num];
        const optionsHtml = [`<option value="">-- Select Reason --</option>`]
          .concat(q.wordBank.map((w) => `<option value="${escapeHtml(w)}">${escapeHtml(w)}</option>`))
          .join("");
        body = `
          <div class="q-prompt"><span class="q-num">Challenge ${q.num}.</span>${q.prompt}</div>
          <div class="word-bank cols-5">
            ${q.wordBank.map((w) => `<div class="bank-cell">${escapeHtml(w)}</div>`).join("")}
          </div>
          <div class="proof-layout">
            <div>
              <div class="proof-given-box">
                <div><strong>Given:</strong> ${q.givenHtml}</div>
                <div><strong>Prove:</strong> ${q.proveHtml}</div>
              </div>
              <div class="q-diagram">${getDiagramSvg(q.diagramId)}</div>
            </div>
            <div>
              <table class="proof-table">
                <thead>
                  <tr>
                    <th style="width:45%">STATEMENTS</th>
                    <th style="width:55%">REASONS</th>
                  </tr>
                </thead>
                <tbody>
                  ${d.rows
                    .map(
                      (row, idx) => `
                      <tr>
                        <td>
                          <div style="display:flex;align-items:center;gap:6px;">
                            <strong>${idx + 1}.</strong>
                            <input class="proof-stmt-input" data-ch-proof-stmt="${q.num}:${idx}" value="${escapeHtml(row.s)}" placeholder="Statement ${idx + 1}" />
                          </div>
                        </td>
                        <td>
                          <select class="proof-select" data-ch-proof-reason="${q.num}:${idx}" aria-label="Challenge ${q.num} reason ${idx + 1}">
                            ${optionsHtml.replace(`value="${escapeHtml(row.r)}"`, `value="${escapeHtml(row.r)}" selected`)}
                          </select>
                        </td>
                      </tr>`
                    )
                    .join("")}
                </tbody>
              </table>
            </div>
          </div>`;
        break;
      }
    }

    return `<article class="question-card challenge-card" id="card-ch${q.num}">
      ${body}
      <div class="q-feedback" id="fb-ch${q.num}"></div>
    </article>`;
  }

  function attachChallengeListeners() {
    document.querySelectorAll("[data-ch-dual]").forEach((el) => {
      el.addEventListener("input", () => {
        const [num, key, idx] = el.dataset.chDual.split(":");
        state.ch[Number(num)][key][Number(idx)] = el.value;
        saveState();
      });
    });

    document.querySelectorAll("[data-ch-coord]").forEach((el) => {
      el.addEventListener("input", () => {
        const [num, axis] = el.dataset.chCoord.split(":");
        state.ch[Number(num)][axis] = el.value;
        saveState();
      });
    });

    document.querySelectorAll("[data-ch-num]").forEach((el) => {
      el.addEventListener("input", () => {
        state.ch[Number(el.dataset.chNum)].val = el.value;
        saveState();
      });
    });

    document.querySelectorAll("[data-ch-mc]").forEach((input) => {
      input.addEventListener("change", () => {
        const num = Number(input.dataset.chMc);
        state.ch[num] = input.value;
        document.querySelectorAll(`[data-ch-choice-wrap^="${num}:"]`).forEach((wrap) => {
          const letter = wrap.dataset.chChoiceWrap.split(":")[1];
          wrap.classList.toggle("is-selected", state.ch[num] === letter);
        });
        saveState();
      });
    });

    document.querySelectorAll("[data-ch-proof-stmt]").forEach((el) => {
      el.addEventListener("input", () => {
        const [num, idx] = el.dataset.chProofStmt.split(":");
        state.ch[Number(num)].rows[Number(idx)].s = el.value;
        saveState();
      });
    });

    document.querySelectorAll("[data-ch-proof-reason]").forEach((el) => {
      el.addEventListener("change", () => {
        const [num, idx] = el.dataset.chProofReason.split(":");
        state.ch[Number(num)].rows[Number(idx)].r = el.value;
        saveState();
      });
    });
  }

  // ---------------- ANSWER KEY AT BOTTOM ----------------

  function renderAnswerKey() {
    const body = document.getElementById("answerKeyBody");
    const renderKeyBlock = (q, labelPrefix, extraClass = "") => {
      let detail = `<p style="margin:4px 0;"><strong>Answer:</strong> ${escapeHtml(q.answerDisplay)}</p>`;
      if (q.type === "proof") {
        detail = `
          <table class="proof-table" style="margin:6px 0;background:#fff;">
            <thead><tr><th style="width:45%">Statements</th><th style="width:55%">Reasons</th></tr></thead>
            <tbody>
              ${q.answerRows
                .map((r, i) => `<tr><td>${i + 1}. ${escapeHtml(r.statement)}</td><td>${escapeHtml(r.reason)}</td></tr>`)
                .join("")}
            </tbody>
          </table>
          ${q.altProof ? `<div style="font-size:13px;color:#334155;margin-top:4px;">${escapeHtml(q.altProof)}</div>` : ""}`;
      } else if (q.type === "mc") {
        detail = `<p style="margin:4px 0;"><strong>Answer:</strong> <span class="ak-letter-pill">${q.answer.join(", ")}</span></p>`;
      }
      const graphHtml = q.answerDiagramId ? `<div>${getDiagramSvg(q.answerDiagramId)}</div>` : "";
      return `<div class="ak-fr-item ${extraClass}">
        <div class="ak-fr-flex">
          <div style="flex:1">
            <div><strong>${labelPrefix} #${q.num}</strong></div>
            ${detail}
            <div style="font-size:13.5px;color:#334155;">${escapeHtml(q.explanation)}</div>
          </div>
          ${graphHtml}
        </div>
      </div>`;
    };

    const frHtml = FREE_RESPONSE.map((q) => renderKeyBlock(q, "Free Response")).join("");

    const mcRows = MULTIPLE_CHOICE.map((q) => {
      const letters = q.answer.join(", ");
      return `<tr>
        <td style="width:60px;font-weight:700;">#${q.num}</td>
        <td style="width:80px;"><span class="ak-letter-pill">${letters}</span></td>
        <td>${escapeHtml(q.explanation)}</td>
      </tr>`;
    }).join("");

    const chHtml = CHALLENGE_QUESTIONS.map((q) => renderKeyBlock(q, "Challenge Question", "challenge-ak")).join("");

    body.innerHTML = `
      <h3>Part I: Free Response Answer Key (#1&ndash;11)</h3>
      <div class="ak-fr-list">${frHtml}</div>
      <h3>Part II: Multiple Choice Answer Key (#1&ndash;39)</h3>
      <table class="ak-mc-table">
        <thead><tr><th>#</th><th>Answer</th><th>Solution Summary</th></tr></thead>
        <tbody>${mcRows}</tbody>
      </table>
      <h3>Part III: Challenge Questions Answer Key (#1&ndash;6)</h3>
      <div class="ak-fr-list">${chHtml}</div>`;
  }

  // ---------------- GRADING ----------------

  function normNum(v) {
    const cleaned = String(v || "").trim().replace(/\s+/g, "");
    if (!cleaned) return NaN;
    if (/^-?\d+\/-?\d+$/.test(cleaned)) {
      const [a, b] = cleaned.split("/").map(Number);
      return b === 0 ? NaN : a / b;
    }
    return Number(cleaned);
  }

  function normRulePart(s) {
    return String(s || "").trim().toLowerCase().replace(/\s+/g, "");
  }

  function samePointSet(pts, expected) {
    if (pts.length !== expected.length) return false;
    const s1 = pts.map(([x, y]) => `${x},${y}`).sort();
    const s2 = expected.map(([x, y]) => `${x},${y}`).sort();
    return s1.every((v, i) => v === s2[i]);
  }

  function onLine(pts, fn) {
    if (pts.length !== 2) return false;
    if (pts[0][0] === pts[1][0] && pts[0][1] === pts[1][1]) return false;
    return fn(pts[0]) && fn(pts[1]);
  }

  function checkAllAnswers() {
    let mcCorrect = 0;
    let frCorrect = 0;
    let chCorrect = 0;

    // Grade FR
    for (const q of FREE_RESPONSE) {
      const card = document.getElementById(`card-fr${q.num}`);
      const fb = document.getElementById(`fb-fr${q.num}`);
      card.classList.remove("graded-correct", "graded-wrong", "graded-partial");
      fb.className = "q-feedback visible";

      let ok = false;
      const d = state.fr[q.num];

      if (q.num === 1) {
        ok = normNum(d.x) === q.answerCoords[0] && normNum(d.y) === q.answerCoords[1];
      } else if (q.num === 2) {
        ok = normNum(d.val) === q.answerNumber;
      } else if (q.num === 3) {
        const expected = q.rows.map((r) => r.truth);
        const got = q.rows.map((r) => d.truths[r.key]);
        ok = expected.every((v, i) => v === got[i]);
      } else if (q.num === 4) {
        const reasons = d.rows.map((r) => r.r);
        const pathA = ["Given", "Vertical Angles Congruence Theorem", "Corresponding Angles Theorem"];
        const pathB = ["Given", "Corresponding Angles Theorem", "Vertical Angles Congruence Theorem"];
        const lastOk = reasons[3] === "Transitive Property" || reasons[3] === "Substitution Property";
        ok = lastOk && (pathA.every((v, i) => reasons[i] === v) || pathB.every((v, i) => reasons[i] === v));
      } else if (q.num === 5) {
        const clean = d.val.trim().toUpperCase().replace(/\s+/g, "");
        ok = q.acceptedAnswers.some((a) => a.toUpperCase().replace(/\s+/g, "") === clean);
      } else if (q.num === 6) {
        const coordOk = normNum(d.x) === q.answerCoords[0] && normNum(d.y) === q.answerCoords[1];
        const gridOk = d.gridPt === null || (d.gridPt[0] === q.answerCoords[0] && d.gridPt[1] === q.answerCoords[1]);
        ok = coordOk && gridOk;
      } else if (q.num === 7) {
        ok = samePointSet(d.gridPts, q.expectedVertices);
      } else if (q.num === 8) {
        const ptsOk = q.pointsInput.every((p) => normNum(d.pts[p.name][0]) === p.img[0] && normNum(d.pts[p.name][1]) === p.img[1]);
        const ruleOk = normRulePart(d.rule[0]) === q.generalRule[0] && normRulePart(d.rule[1]) === q.generalRule[1];
        const origExp = q.pointsInput.map((p) => p.orig);
        const imgExp = q.pointsInput.map((p) => p.img);
        const gridOrigOk = d.gridOrig.length === 0 || samePointSet(d.gridOrig, origExp);
        const gridImgOk = d.gridImg.length === 0 || samePointSet(d.gridImg, imgExp);
        ok = ptsOk && ruleOk && gridOrigOk && gridImgOk;
      } else if (q.num === 9) {
        ok = q.panels.every((p) => d[p.key] === p.answer);
      } else if (q.num === 10) {
        const reasons = d.rows.map((r) => r.r);
        ok = q.answerRows.every((r, i) => reasons[i] === r.reason);
      } else if (q.num === 11) {
        const relOk = d.relation === q.answerChoice;
        const l1Ok = d.line1Pts.length === 2 && onLine(d.line1Pts, q.line1Fn);
        const l2Ok = d.line2Pts.length === 2 && onLine(d.line2Pts, q.line2Fn);
        ok = relOk && l1Ok && l2Ok;
      }

      if (ok) {
        frCorrect++;
        card.classList.add("graded-correct");
        fb.classList.add("good");
        fb.textContent = `Correct! ${q.explanation}`;
      } else {
        card.classList.add("graded-wrong");
        fb.classList.add("bad");
        fb.textContent = `Check answer: ${q.answerDisplay}. (${q.explanation})`;
      }
    }

    // Grade MC
    for (const q of MULTIPLE_CHOICE) {
      const card = document.getElementById(`card-mc${q.num}`) || document.getElementById(`row-mc${q.num}`);
      const fb = document.getElementById(`fb-mc${q.num}`);
      if (card) card.classList.remove("graded-correct", "graded-wrong");

      document.querySelectorAll(`[data-choice-wrap^="${q.num}:"]`).forEach((wrap) => {
        wrap.classList.remove("is-correct-reveal", "is-wrong-reveal");
        const letter = wrap.dataset.choiceWrap.split(":")[1];
        const sel = state.mc[q.num];
        const selected = Array.isArray(sel) ? sel.includes(letter) : sel === letter;
        if (q.answer.includes(letter) && selected) wrap.classList.add("is-correct-reveal");
        if (!q.answer.includes(letter) && selected) wrap.classList.add("is-wrong-reveal");
      });

      const sel = state.mc[q.num];
      let ok = false;
      if (q.multiSelect) {
        const arr = Array.isArray(sel) ? [...sel].sort() : [];
        ok = JSON.stringify(arr) === JSON.stringify([...q.answer].sort());
      } else {
        ok = sel === q.answer[0];
      }

      if (ok) {
        mcCorrect++;
        if (card) card.classList.add("graded-correct");
        fb.className = "q-feedback visible good";
        fb.textContent = q.inProofGroup || q.proofGroupStart ? "✓ Correct" : `Correct (${q.answer.join(", ")})! ${q.explanation}`;
      } else {
        if (card) card.classList.add("graded-wrong");
        fb.className = "q-feedback visible bad";
        fb.textContent =
          q.inProofGroup || q.proofGroupStart
            ? `Answer: ${q.answer[0]}`
            : `Answer: ${q.answer.join(", ")}. ${q.explanation}`;
      }
    }

    // Grade Challenge Questions
    for (const q of CHALLENGE_QUESTIONS) {
      const card = document.getElementById(`card-ch${q.num}`);
      const fb = document.getElementById(`fb-ch${q.num}`);
      card.classList.remove("graded-correct", "graded-wrong");
      fb.className = "q-feedback visible";

      let ok = false;
      const d = state.ch[q.num];

      if (q.type === "dual-coords") {
        ok = q.fields.every((f) => normNum(d[f.key][0]) === f.expected[0] && normNum(d[f.key][1]) === f.expected[1]);
      } else if (q.type === "number") {
        ok = normNum(d.val) === q.answerNumber;
      } else if (q.type === "coords") {
        ok = normNum(d.x) === q.answerCoords[0] && normNum(d.y) === q.answerCoords[1];
      } else if (q.type === "mc") {
        document.querySelectorAll(`[data-ch-choice-wrap^="${q.num}:"]`).forEach((wrap) => {
          wrap.classList.remove("is-correct-reveal", "is-wrong-reveal");
          const letter = wrap.dataset.chChoiceWrap.split(":")[1];
          const selected = d === letter;
          if (q.answer.includes(letter) && selected) wrap.classList.add("is-correct-reveal");
          if (!q.answer.includes(letter) && selected) wrap.classList.add("is-wrong-reveal");
        });
        ok = d === q.answer[0];
      } else if (q.type === "proof") {
        const reasons = d.rows.map((r) => r.r);
        const givenCount = reasons.filter((r) => r === "Given").length;
        const hasVert = reasons.includes("Vertical Angles Congruence Theorem");
        const hasAltInt = reasons.includes("Alternate Interior Angles Theorem");
        const hasMid = reasons.includes("Definition of Midpoint");
        const idxAlt = reasons.indexOf("Alternate Interior Angles Theorem");
        const idxMid = reasons.indexOf("Definition of Midpoint");
        const firstGiven = reasons.indexOf("Given");
        ok =
          givenCount === 2 &&
          hasVert &&
          hasAltInt &&
          hasMid &&
          reasons[5] === "ASA" &&
          firstGiven < idxAlt &&
          firstGiven < idxMid;
      }

      if (ok) {
        chCorrect++;
        card.classList.add("graded-correct");
        fb.classList.add("good");
        fb.textContent = `Correct! ${q.explanation}`;
      } else {
        card.classList.add("graded-wrong");
        fb.classList.add("bad");
        fb.textContent = `Check answer: ${q.answerDisplay}. (${q.explanation})`;
      }
    }

    const total = mcCorrect + frCorrect;
    const summary = document.getElementById("scoreSummary");
    summary.classList.add("visible");
    summary.innerHTML = `
      <h3>Practice Exam Results (Form C)</h3>
      <div class="score-grid">
        <div class="score-box"><strong>Exam Score:</strong> ${total} / 50 (${Math.round((total / 50) * 100)}%)</div>
        <div class="score-box"><strong>Free Response:</strong> ${frCorrect} / 11</div>
        <div class="score-box"><strong>Multiple Choice:</strong> ${mcCorrect} / 39</div>
        <div class="score-box" style="border-color:#c7d2fe;"><strong>Challenge Questions:</strong> ${chCorrect} / 6</div>
      </div>`;
    summary.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // ---------------- INIT ----------------

  function init() {
    const metaName = document.getElementById("metaName");
    const metaBlock = document.getElementById("metaBlock");
    const metaDate = document.getElementById("metaDate");

    metaName.value = state.meta.name;
    metaBlock.value = state.meta.block;
    metaDate.value = state.meta.date;

    [
      [metaName, "name"],
      [metaBlock, "block"],
      [metaDate, "date"]
    ].forEach(([el, key]) => {
      el.addEventListener("input", () => {
        state.meta[key] = el.value;
        saveState();
      });
    });

    renderFreeResponse();
    renderMultipleChoice();
    renderChallengeQuestions();
    renderAnswerKey();
    updateProgress();

    document.getElementById("checkAnswersBtn").addEventListener("click", checkAllAnswers);

    document.getElementById("jumpKeyBtn").addEventListener("click", () => {
      const body = document.getElementById("answerKeyBody");
      const toggle = document.getElementById("toggleKeyBtn");
      body.classList.remove("hidden");
      toggle.textContent = "Hide Answer Key";
      document.getElementById("answerKeySection").scrollIntoView({ behavior: "smooth" });
    });

    document.getElementById("toggleKeyBtn").addEventListener("click", () => {
      const body = document.getElementById("answerKeyBody");
      const toggle = document.getElementById("toggleKeyBtn");
      const isHidden = body.classList.toggle("hidden");
      toggle.textContent = isHidden ? "Show Answer Key" : "Hide Answer Key";
    });

    document.getElementById("resetExamBtn").addEventListener("click", () => {
      state = defaultState();
      localStorage.removeItem(STORAGE_KEY);
      metaName.value = "";
      metaBlock.value = "";
      metaDate.value = "";
      document.getElementById("scoreSummary").classList.remove("visible");
      renderFreeResponse();
      renderMultipleChoice();
      renderChallengeQuestions();
      updateProgress();
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
