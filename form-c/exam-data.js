// Geometry Semester 1 Practice Exam — Form C (with Challenge Questions)
// Single source of truth for Form C questions, SVG geometric diagrams, and verified answer key.

(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.ExamData = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {

let nextClipUid = 1;

function createCoordGridSvg({
  min = -10,
  max = 10,
  size = 280,
  tickStep = 1,
  labelStep = 1,
  polygons = [],
  lines = [],
  points = [],
  segments = [],
  showAxisArrows = false,
  interactiveId = null
} = {}) {
  const pad = 22;
  const plotSize = size - pad * 2;
  const span = max - min;
  const toX = (x) => pad + ((x - min) / span) * plotSize;
  const toY = (y) => pad + ((max - y) / span) * plotSize;

  let gridLines = "";
  let axisLabels = "";

  for (let v = min; v <= max; v += tickStep) {
    const xPos = toX(v).toFixed(2);
    const yPos = toY(v).toFixed(2);
    const isZero = v === 0;
    const stroke = isZero ? "#0f172a" : "#cbd5e1";
    const width = isZero ? "1.8" : "0.85";

    gridLines += `<line x1="${xPos}" y1="${pad}" x2="${xPos}" y2="${pad + plotSize}" stroke="${stroke}" stroke-width="${width}" />`;
    gridLines += `<line x1="${pad}" y1="${yPos}" x2="${pad + plotSize}" y2="${yPos}" stroke="${stroke}" stroke-width="${width}" />`;

    if (v !== 0 && v % labelStep === 0) {
      const originY = toY(0);
      const originX = toX(0);
      axisLabels += `<text x="${xPos}" y="${(originY + 9.5).toFixed(2)}" font-size="6.1" font-family="Arial, sans-serif" font-weight="700" fill="#1e293b" text-anchor="middle">${v}</text>`;
      axisLabels += `<text x="${(originX - 3.5).toFixed(2)}" y="${(toY(v) + 2.2).toFixed(2)}" font-size="6.1" font-family="Arial, sans-serif" font-weight="700" fill="#1e293b" text-anchor="end">${v}</text>`;
    }
  }

  let arrowsMarkup = "";
  if (showAxisArrows) {
    const ox = toX(0);
    const oy = toY(0);
    arrowsMarkup = `
      <polygon points="${ox},${pad - 6} ${ox - 3.5},${pad + 1} ${ox + 3.5},${pad + 1}" fill="#0f172a"/>
      <polygon points="${ox},${pad + plotSize + 6} ${ox - 3.5},${pad + plotSize - 1} ${ox + 3.5},${pad + plotSize - 1}" fill="#0f172a"/>
      <polygon points="${pad + plotSize + 6},${oy} ${pad + plotSize - 1},${oy - 3.5} ${pad + plotSize - 1},${oy + 3.5}" fill="#0f172a"/>
      <polygon points="${pad - 6},${oy} ${pad + 1},${oy - 3.5} ${pad + 1},${oy + 3.5}" fill="#0f172a"/>
      <text x="${pad + plotSize + 8}" y="${oy - 5}" font-size="9.5" font-style="italic" font-family="Georgia, serif" fill="#0f172a">x</text>
      <text x="${ox + 7}" y="${pad - 2}" font-size="9.5" font-style="italic" font-family="Georgia, serif" fill="#0f172a">y</text>
    `;
  }

  const clipId = `clip-grid-c-${nextClipUid++}`;
  let shapes = "";

  for (const poly of polygons) {
    const pts = poly.vertices.map(([x, y]) => `${toX(x).toFixed(2)},${toY(y).toFixed(2)}`).join(" ");
    shapes += `<polygon points="${pts}" fill="${poly.fill || "rgba(37, 99, 235, 0.14)"}" stroke="${poly.stroke || "#1d4ed8"}" stroke-width="${poly.strokeWidth || 2}" stroke-dasharray="${poly.dash || ""}" />`;
    if (poly.showDots) {
      for (let i = 0; i < poly.vertices.length; i++) {
        const [vx, vy] = poly.vertices[i];
        shapes += `<circle cx="${toX(vx).toFixed(2)}" cy="${toY(vy).toFixed(2)}" r="3.2" fill="${poly.stroke || "#1d4ed8"}" />`;
        if (poly.labels && poly.labels[i]) {
          const [dx, dy] = (poly.labelOffsets && poly.labelOffsets[i]) || [6, -6];
          shapes += `<text x="${(toX(vx) + dx).toFixed(2)}" y="${(toY(vy) + dy).toFixed(2)}" font-size="10" font-weight="700" font-style="italic" font-family="Georgia, serif" fill="${poly.labelColor || "#0f172a"}" style="paint-order:stroke;stroke:#ffffff;stroke-width:3px;stroke-linejoin:round">${poly.labels[i]}</text>`;
        }
      }
    }
    if (poly.caption) {
      const [cx, cy] = poly.captionPos;
      shapes += `<text x="${toX(cx).toFixed(2)}" y="${toY(cy).toFixed(2)}" font-size="11" font-weight="700" font-family="Arial, sans-serif" fill="${poly.captionColor || "#0284c7"}">${poly.caption}</text>`;
    }
  }

  for (const ln of lines) {
    const pts = [];
    if (ln.a !== undefined && ln.b !== undefined && ln.c !== undefined) {
      if (Math.abs(ln.b) > 1e-9) {
        for (const x of [min, max]) {
          const y = (ln.c - ln.a * x) / ln.b;
          if (y >= min - 1e-6 && y <= max + 1e-6) pts.push([x, y]);
        }
      }
      if (Math.abs(ln.a) > 1e-9) {
        for (const y of [min, max]) {
          const x = (ln.c - ln.b * y) / ln.a;
          if (x > min + 1e-6 && x < max - 1e-6) pts.push([x, y]);
        }
      }
    }
    if (pts.length >= 2) {
      const [p1, p2] = [pts[0], pts[pts.length - 1]];
      shapes += `<line x1="${toX(p1[0]).toFixed(2)}" y1="${toY(p1[1]).toFixed(2)}" x2="${toX(p2[0]).toFixed(2)}" y2="${toY(p2[1]).toFixed(2)}" stroke="${ln.stroke || "#dc2626"}" stroke-width="${ln.strokeWidth || 2.2}" stroke-dasharray="${ln.dash || ""}" />`;
    }
    if (ln.label) {
      const [lx, ly] = ln.labelPos;
      shapes += `<text x="${toX(lx).toFixed(2)}" y="${toY(ly).toFixed(2)}" font-size="9.5" font-weight="700" font-family="Georgia, serif" fill="${ln.stroke || "#dc2626"}" style="paint-order:stroke;stroke:#ffffff;stroke-width:3.5px;stroke-linejoin:round">${ln.label}</text>`;
    }
  }

  for (const seg of segments) {
    const [[x1, y1], [x2, y2]] = seg.points;
    shapes += `<line x1="${toX(x1).toFixed(2)}" y1="${toY(y1).toFixed(2)}" x2="${toX(x2).toFixed(2)}" y2="${toY(y2).toFixed(2)}" stroke="${seg.stroke || "#0f766e"}" stroke-width="${seg.strokeWidth || 2}" />`;
  }

  for (const pt of points) {
    shapes += `<circle cx="${toX(pt.x).toFixed(2)}" cy="${toY(pt.y).toFixed(2)}" r="${pt.r || 4}" fill="${pt.fill || "#dc2626"}" stroke="#ffffff" stroke-width="1" />`;
    if (pt.label) {
      const [dx, dy] = pt.labelOffset || [6, -6];
      shapes += `<text x="${(toX(pt.x) + dx).toFixed(2)}" y="${(toY(pt.y) + dy).toFixed(2)}" font-size="9.5" font-weight="700" font-family="Georgia, serif" fill="${pt.labelColor || "#0f172a"}" style="paint-order:stroke;stroke:#ffffff;stroke-width:3.5px;stroke-linejoin:round">${pt.label}</text>`;
    }
  }

  const interactiveAttrs = interactiveId
    ? `data-interactive-grid="${interactiveId}" data-min="${min}" data-max="${max}" data-pad="${pad}" data-plot-size="${plotSize}"`
    : "";

  return `<svg class="coord-grid-svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" ${interactiveAttrs} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <clipPath id="${clipId}">
        <rect x="${pad}" y="${pad}" width="${plotSize}" height="${plotSize}" />
      </clipPath>
    </defs>
    <rect x="${pad}" y="${pad}" width="${plotSize}" height="${plotSize}" fill="#ffffff" stroke="#475569" stroke-width="1.2"/>
    ${gridLines}
    ${arrowsMarkup}
    ${axisLabels}
    <g clip-path="url(#${clipId})">${shapes}</g>
    <g class="user-plot-layer"></g>
  </svg>`;
}

const sym = {
  seg: (txt) => `<span class="math-over"><span class="over-bar"></span>${txt}</span>`,
  ray: (txt) => `<span class="math-over"><span class="over-ray">&rarr;</span>${txt}</span>`,
  line: (txt) => `<span class="math-over"><span class="over-line">&harr;</span>${txt}</span>`,
  frac: (num, den) => `<span class="math-frac"><span class="frac-num">${num}</span><span class="frac-den">${den}</span></span>`,
  ang: "&ang;",
  cong: "&cong;",
  para: "&parallel;",
  perp: "&perp;",
  tri: "&#9651;",
  deg: "&deg;"
};

// -------------------- CUSTOM VECTOR DIAGRAMS (FORM C) --------------------

function getDiagramSvg(id) {
  switch (id) {
    case "fr4": // Parallel lines a || b with transversal c, angles 1..8
      return `<svg viewBox="0 0 210 155" width="205" height="150" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-c-fr4" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#2563eb"/>
          </marker>
        </defs>
        <line x1="20" y1="52" x2="180" y2="52" stroke="#2563eb" stroke-width="1.8" marker-start="url(#arr-c-fr4)" marker-end="url(#arr-c-fr4)"/>
        <line x1="20" y1="112" x2="180" y2="112" stroke="#2563eb" stroke-width="1.8" marker-start="url(#arr-c-fr4)" marker-end="url(#arr-c-fr4)"/>
        <line x1="142" y1="145" x2="68" y2="12" stroke="#2563eb" stroke-width="1.8" marker-start="url(#arr-c-fr4)" marker-end="url(#arr-c-fr4)"/>
        <text x="186" y="55" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#1e3a8a">a</text>
        <text x="186" y="115" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#1e3a8a">b</text>
        <text x="58" y="16" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#1e3a8a">c</text>
        <!-- Intersection with a near (90.2, 52), with b near (123.6, 112) -->
        <text x="72" y="45" font-size="12" font-family="Georgia, serif" fill="#0f172a">1</text>
        <text x="98" y="45" font-size="12" font-family="Georgia, serif" fill="#0f172a">2</text>
        <text x="80" y="66" font-size="12" font-family="Georgia, serif" fill="#0f172a">3</text>
        <text x="106" y="66" font-size="12" font-family="Georgia, serif" fill="#0f172a">4</text>
        <text x="105" y="105" font-size="12" font-family="Georgia, serif" fill="#0f172a">5</text>
        <text x="131" y="105" font-size="12" font-family="Georgia, serif" fill="#0f172a">6</text>
        <text x="114" y="126" font-size="12" font-family="Georgia, serif" fill="#0f172a">7</text>
        <text x="140" y="126" font-size="12" font-family="Georgia, serif" fill="#0f172a">8</text>
      </svg>`;

    case "fr5": // Triangle RST with angles R=73, S=52
      return `<svg viewBox="0 0 210 155" width="205" height="150" xmlns="http://www.w3.org/2000/svg">
        <polygon points="105,22 36,130 174,130" fill="none" stroke="#0f766e" stroke-width="2" stroke-linejoin="round"/>
        <text x="102" y="15" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#0f172a">T</text>
        <text x="23" y="138" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#0f172a">R</text>
        <text x="179" y="138" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#0f172a">S</text>
        <text x="51" y="123" font-size="11.5" font-family="Georgia, serif" fill="#0f172a">73&deg;</text>
        <text x="142" y="123" font-size="11.5" font-family="Georgia, serif" fill="#0f172a">52&deg;</text>
      </svg>`;

    case "fr6":
      return createCoordGridSvg({ min: -10, max: 10, size: 282, labelStep: 1, interactiveId: "fr6" });

    case "fr6-ans":
      return createCoordGridSvg({
        min: -10,
        max: 10,
        size: 225,
        labelStep: 2,
        points: [
          { x: -5, y: 8, fill: "#64748b", label: "Start (-5,8)", labelOffset: [-42, -7] },
          { x: 5, y: 8, fill: "#2563eb", label: "(5,8)", labelOffset: [5, -6] },
          { x: 5, y: -1, fill: "#16a34a", label: "Final (5,-1)", labelOffset: [-26, 13] }
        ]
      });

    case "fr7":
      return createCoordGridSvg({
        min: -7,
        max: 7,
        size: 268,
        labelStep: 2,
        showAxisArrows: true,
        interactiveId: "fr7",
        polygons: [
          {
            vertices: [[-5, 1], [-2, 5], [-1, 2]],
            fill: "rgba(15, 118, 110, 0.14)",
            stroke: "#0f766e",
            showDots: true
          }
        ]
      });

    case "fr7-ans":
      return createCoordGridSvg({
        min: -7,
        max: 7,
        size: 225,
        labelStep: 2,
        showAxisArrows: true,
        polygons: [
          {
            vertices: [[-5, 1], [-2, 5], [-1, 2]],
            fill: "rgba(100, 116, 139, 0.14)",
            stroke: "#64748b",
            showDots: true,
            dash: "3,3"
          },
          {
            vertices: [[5, -1], [2, -5], [1, -2]],
            fill: "rgba(22, 163, 74, 0.2)",
            stroke: "#16a34a",
            showDots: true,
            labels: ["(5,-1)", "(2,-5)", "(1,-2)"],
            labelOffsets: [[5, -4], [6, 10], [-29, -4]]
          }
        ]
      });

    case "fr8":
      return createCoordGridSvg({ min: -10, max: 10, size: 282, labelStep: 1, interactiveId: "fr8" });

    case "fr8-ans":
      return createCoordGridSvg({
        min: -10,
        max: 10,
        size: 225,
        labelStep: 2,
        polygons: [
          {
            vertices: [[-2, -1], [1, 2], [2, -2]],
            fill: "rgba(37, 99, 235, 0.18)",
            stroke: "#2563eb",
            showDots: true,
            labels: ["X", "Y", "Z"],
            labelOffsets: [[-12, 10], [5, -6], [5, 10]]
          },
          {
            vertices: [[-8, -4], [4, 8], [8, -8]],
            fill: "rgba(22, 163, 74, 0.16)",
            stroke: "#16a34a",
            showDots: true,
            labels: ["X'", "Y'", "Z'"],
            labelOffsets: [[-15, -6], [6, -5], [-12, 13]]
          }
        ]
      });

    case "fr9a": // Two right triangles sharing vertical leg, congruent hypotenuses (1 tick)
      return `<svg viewBox="0 0 210 105" width="205" height="100" xmlns="http://www.w3.org/2000/svg">
        <polygon points="105,16 42,88 168,88" fill="none" stroke="#0f766e" stroke-width="1.8" stroke-linejoin="round"/>
        <line x1="105" y1="16" x2="105" y2="88" stroke="#0f766e" stroke-width="1.7"/>
        <polyline points="95,88 95,78 105,78" fill="none" stroke="#0f766e" stroke-width="1.4"/>
        <polyline points="115,88 115,78 105,78" fill="none" stroke="#0f766e" stroke-width="1.4"/>
        <line x1="68" y1="48" x2="77" y2="55" stroke="#0f766e" stroke-width="1.6"/>
        <line x1="142" y1="48" x2="133" y2="55" stroke="#0f766e" stroke-width="1.6"/>
      </svg>`;

    case "fr9b": // Two non-right triangles with SSA (2 sides + non-included angle) -> No
      return `<svg viewBox="0 0 210 105" width="205" height="100" xmlns="http://www.w3.org/2000/svg">
        <polygon points="35,84 95,84 54,22" fill="none" stroke="#0f766e" stroke-width="1.8" stroke-linejoin="round"/>
        <line x1="40" y1="53" x2="50" y2="50" stroke="#0f766e" stroke-width="1.6"/>
        <line x1="62" y1="79" x2="62" y2="89" stroke="#0f766e" stroke-width="1.6"/>
        <line x1="68" y1="79" x2="68" y2="89" stroke="#0f766e" stroke-width="1.6"/>
        <path d="M 80 84 A 15 15 0 0 1 86 71" fill="none" stroke="#0f766e" stroke-width="1.5"/>

        <polygon points="116,84 176,84 157,22" fill="none" stroke="#0f766e" stroke-width="1.8" stroke-linejoin="round"/>
        <line x1="171" y1="53" x2="161" y2="50" stroke="#0f766e" stroke-width="1.6"/>
        <line x1="143" y1="79" x2="143" y2="89" stroke="#0f766e" stroke-width="1.6"/>
        <line x1="149" y1="79" x2="149" y2="89" stroke="#0f766e" stroke-width="1.6"/>
        <path d="M 131 84 A 15 15 0 0 0 125 71" fill="none" stroke="#0f766e" stroke-width="1.5"/>
      </svg>`;

    case "fr9c": // Two right triangles with only acute angles marked congruent (AAA, no sides) -> No
      return `<svg viewBox="0 0 210 105" width="205" height="100" xmlns="http://www.w3.org/2000/svg">
        <polygon points="28,22 28,86 92,86" fill="none" stroke="#0f766e" stroke-width="1.8" stroke-linejoin="round"/>
        <polyline points="28,76 38,76 38,86" fill="none" stroke="#0f766e" stroke-width="1.4"/>
        <path d="M 28 38 A 16 16 0 0 0 40 34" fill="none" stroke="#0f766e" stroke-width="1.5"/>
        <path d="M 76 86 A 16 16 0 0 1 80 74" fill="none" stroke="#0f766e" stroke-width="1.5"/>
        <path d="M 72 86 A 20 20 0 0 1 77 71" fill="none" stroke="#0f766e" stroke-width="1.4"/>

        <polygon points="182,86 182,22 118,86" fill="none" stroke="#0f766e" stroke-width="1.8" stroke-linejoin="round"/>
        <polyline points="172,86 172,76 182,76" fill="none" stroke="#0f766e" stroke-width="1.4"/>
        <path d="M 182 38 A 16 16 0 0 1 170 34" fill="none" stroke="#0f766e" stroke-width="1.5"/>
        <path d="M 134 86 A 16 16 0 0 0 130 74" fill="none" stroke="#0f766e" stroke-width="1.5"/>
        <path d="M 138 86 A 20 20 0 0 0 133 71" fill="none" stroke="#0f766e" stroke-width="1.4"/>
      </svg>`;

    case "fr9d": // Two separate right triangles: leg 7 in, hyp 25 in -> Yes
      return `<svg viewBox="0 0 210 105" width="205" height="100" xmlns="http://www.w3.org/2000/svg">
        <polygon points="34,20 34,84 96,84" fill="none" stroke="#0f766e" stroke-width="1.8" stroke-linejoin="round"/>
        <polyline points="34,74 44,74 44,84" fill="none" stroke="#0f766e" stroke-width="1.4"/>
        <text x="6" y="56" font-size="10.5" font-family="Georgia, serif">7 in</text>
        <text x="68" y="47" font-size="10.5" font-family="Georgia, serif">25 in</text>

        <polygon points="122,20 184,20 184,84" fill="none" stroke="#0f766e" stroke-width="1.8" stroke-linejoin="round"/>
        <polyline points="174,20 174,30 184,30" fill="none" stroke="#0f766e" stroke-width="1.4"/>
        <text x="188" y="56" font-size="10.5" font-family="Georgia, serif">7 in</text>
        <text x="122" y="64" font-size="10.5" font-family="Georgia, serif">25 in</text>
      </svg>`;

    case "fr10": // Shared-side triangles ABC and DBC sharing BC
      return `<svg viewBox="0 0 200 140" width="195" height="136" xmlns="http://www.w3.org/2000/svg">
        <polygon points="34,70 105,18 166,70 105,122" fill="none" stroke="#0f766e" stroke-width="1.9" stroke-linejoin="round"/>
        <line x1="34" y1="70" x2="166" y2="70" stroke="#0f766e" stroke-width="1.8"/>
        <text x="101" y="13" font-size="12" font-style="italic" font-family="Georgia, serif">A</text>
        <text x="101" y="136" font-size="12" font-style="italic" font-family="Georgia, serif">D</text>
        <text x="18" y="74" font-size="12" font-style="italic" font-family="Georgia, serif">B</text>
        <text x="172" y="74" font-size="12" font-style="italic" font-family="Georgia, serif">C</text>
      </svg>`;

    case "fr11":
      return createCoordGridSvg({ min: -10, max: 10, size: 282, labelStep: 1, interactiveId: "fr11" });

    case "fr11-ans":
      return createCoordGridSvg({
        min: -10,
        max: 10,
        size: 225,
        labelStep: 2,
        lines: [
          { a: 4, b: -2, c: 6, stroke: "#2563eb", label: "4x-2y=6", labelPos: [-9.2, -7.8] },
          { a: 2, b: 1, c: 5, stroke: "#dc2626", label: "y=-2x+5", labelPos: [-8.8, 7.5] }
        ],
        points: [
          { x: 0, y: -3, fill: "#2563eb", r: 3.2 },
          { x: 2, y: 1, fill: "#0f172a", r: 3.4 },
          { x: 0, y: 5, fill: "#dc2626", r: 3.2 }
        ]
      });

    case "mc1": // Line PQ
      return `<svg viewBox="0 0 185 55" width="175" height="52" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-c-mc1" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#0f766e"/>
          </marker>
        </defs>
        <line x1="22" y1="36" x2="162" y2="20" stroke="#0f766e" stroke-width="2.1" marker-start="url(#arr-c-mc1)" marker-end="url(#arr-c-mc1)"/>
        <circle cx="58" cy="32" r="3.4" fill="#0f766e"/>
        <circle cx="128" cy="24" r="3.4" fill="#0f766e"/>
        <text x="53" y="21" font-size="12" font-style="italic" font-family="Georgia, serif">P</text>
        <text x="123" y="14" font-size="12" font-style="italic" font-family="Georgia, serif">Q</text>
      </svg>`;

    case "mc2": // Ray TV starting at T on left, arrow past V on right
      return `<svg viewBox="0 0 185 55" width="175" height="52" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-c-mc2" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#0f766e"/>
          </marker>
        </defs>
        <line x1="34" y1="32" x2="158" y2="32" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arr-c-mc2)"/>
        <circle cx="34" cy="32" r="3.6" fill="#0f766e"/>
        <circle cx="115" cy="32" r="3.6" fill="#0f766e"/>
        <text x="29" y="21" font-size="12" font-style="italic" font-family="Georgia, serif">T</text>
        <text x="111" y="21" font-size="12" font-style="italic" font-family="Georgia, serif">V</text>
      </svg>`;

    case "mc3": // Plane W with A, B, C collinear, D in W, line EF piercing at B
      return `<svg viewBox="0 0 215 165" width="195" height="150" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-c-mc3" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#0f766e"/>
          </marker>
        </defs>
        <polygon points="48,54 192,54 166,120 22,120" fill="#f8fafc" stroke="#0f766e" stroke-width="1.8"/>
        <text x="172" y="69" font-size="12" font-style="italic" font-family="Georgia, serif">W</text>
        <circle cx="146" cy="74" r="2.6" fill="#0f172a"/>
        <text x="151" y="78" font-size="11.5" font-style="italic" font-family="Georgia, serif">D</text>
        <line x1="42" y1="98" x2="165" y2="98" stroke="#0f766e" stroke-width="1.7" marker-start="url(#arr-c-mc3)" marker-end="url(#arr-c-mc3)"/>
        <circle cx="62" cy="98" r="2.6" fill="#0f172a"/>
        <text x="58" y="112" font-size="11.5" font-style="italic" font-family="Georgia, serif">A</text>
        <circle cx="96" cy="98" r="2.6" fill="#0f172a"/>
        <text x="84" y="92" font-size="11.5" font-style="italic" font-family="Georgia, serif">B</text>
        <circle cx="132" cy="98" r="2.6" fill="#0f172a"/>
        <text x="128" y="112" font-size="11.5" font-style="italic" font-family="Georgia, serif">C</text>
        <line x1="96" y1="98" x2="96" y2="12" stroke="#0f766e" stroke-width="1.7" marker-end="url(#arr-c-mc3)"/>
        <line x1="96" y1="98" x2="96" y2="120" stroke="#0f766e" stroke-width="1.5" stroke-dasharray="3,3"/>
        <line x1="96" y1="120" x2="96" y2="152" stroke="#0f766e" stroke-width="1.7" marker-end="url(#arr-c-mc3)"/>
        <circle cx="96" cy="28" r="2.6" fill="#0f172a"/>
        <text x="82" y="32" font-size="11.5" font-style="italic" font-family="Georgia, serif">E</text>
        <circle cx="96" cy="138" r="2.6" fill="#0f172a"/>
        <text x="82" y="142" font-size="11.5" font-style="italic" font-family="Georgia, serif">F</text>
      </svg>`;

    case "mc4": // Segment L - M - N
      return `<svg viewBox="0 0 280 42" width="265" height="40" xmlns="http://www.w3.org/2000/svg">
        <line x1="20" y1="26" x2="260" y2="26" stroke="#0f766e" stroke-width="2"/>
        <circle cx="20" cy="26" r="3" fill="#0f766e"/>
        <circle cx="105" cy="26" r="3" fill="#0f766e"/>
        <circle cx="260" cy="26" r="3" fill="#0f766e"/>
        <text x="16" y="16" font-size="11.5" font-style="italic" font-family="Georgia, serif">L</text>
        <text x="100" y="16" font-size="11.5" font-style="italic" font-family="Georgia, serif">M</text>
        <text x="255" y="16" font-size="11.5" font-style="italic" font-family="Georgia, serif">N</text>
      </svg>`;

    case "mc6": // Angle XYZ split by ray YW
      return `<svg viewBox="0 0 155 125" width="145" height="118" xmlns="http://www.w3.org/2000/svg">
        <line x1="30" y1="102" x2="18" y2="22" stroke="#0f766e" stroke-width="2"/>
        <line x1="30" y1="102" x2="132" y2="96" stroke="#0f766e" stroke-width="2"/>
        <line x1="30" y1="102" x2="115" y2="48" stroke="#0f766e" stroke-width="2"/>
        <circle cx="18" cy="22" r="2.6" fill="#0f766e"/>
        <circle cx="30" cy="102" r="2.6" fill="#0f766e"/>
        <circle cx="132" cy="96" r="2.6" fill="#0f766e"/>
        <circle cx="115" cy="48" r="2.6" fill="#0f766e"/>
        <text x="8" y="18" font-size="11.5" font-style="italic" font-family="Georgia, serif">X</text>
        <text x="17" y="114" font-size="11.5" font-style="italic" font-family="Georgia, serif">Y</text>
        <text x="122" y="48" font-size="11.5" font-style="italic" font-family="Georgia, serif">W</text>
        <text x="137" y="100" font-size="11.5" font-style="italic" font-family="Georgia, serif">Z</text>
        <text x="44" y="68" font-size="11" font-family="Georgia, serif">1</text>
        <text x="68" y="92" font-size="11" font-family="Georgia, serif">2</text>
      </svg>`;

    case "mc7": { // Triangular square pattern: Fig 1 (3), Fig 2 (6), Fig 3 (10)
      const sq = (x, y) => `<rect x="${x}" y="${y}" width="11" height="11" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.3"/>`;
      let out = `<svg viewBox="0 0 330 76" width="320" height="74" xmlns="http://www.w3.org/2000/svg">`;
      // Fig 1: 2 bottom + 1 top = 3
      for (let r = 0; r < 2; r++) for (let c = 0; c < 2 - r; c++) out += sq(26 + c * 11, 40 - r * 11);
      out += `<text x="37" y="67" font-size="10.5" font-family="Arial, sans-serif" text-anchor="middle">Figure 1</text>`;
      // Fig 2: 3 + 2 + 1 = 6
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3 - r; c++) out += sq(120 + c * 11, 40 - r * 11);
      out += `<text x="136" y="67" font-size="10.5" font-family="Arial, sans-serif" text-anchor="middle">Figure 2</text>`;
      // Fig 3: 4 + 3 + 2 + 1 = 10
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4 - r; c++) out += sq(224 + c * 11, 40 - r * 11);
      out += `<text x="246" y="67" font-size="10.5" font-family="Arial, sans-serif" text-anchor="middle">Figure 3</text>`;
      out += `</svg>`;
      return out;
    }

    case "mc11-15": // Angles PQR (1,2) and XWZ (3,4)
      return `<svg viewBox="0 0 215 110" width="205" height="105" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-c-mc11" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#0f766e"/>
          </marker>
        </defs>
        <!-- Left angle PQR -->
        <line x1="56" y1="92" x2="20" y2="20" stroke="#0f766e" stroke-width="1.7" marker-end="url(#arr-c-mc11)"/>
        <line x1="56" y1="92" x2="56" y2="12" stroke="#0f766e" stroke-width="1.7" marker-end="url(#arr-c-mc11)"/>
        <line x1="56" y1="92" x2="92" y2="20" stroke="#0f766e" stroke-width="1.7" marker-end="url(#arr-c-mc11)"/>
        <text x="12" y="34" font-size="10.5" font-style="italic" font-family="Georgia, serif">P</text>
        <text x="61" y="24" font-size="10.5" font-style="italic" font-family="Georgia, serif">S</text>
        <text x="90" y="34" font-size="10.5" font-style="italic" font-family="Georgia, serif">R</text>
        <text x="52" y="105" font-size="10.5" font-style="italic" font-family="Georgia, serif">Q</text>
        <text x="44" y="66" font-size="9.5" font-family="Georgia, serif">1</text>
        <text x="60" y="66" font-size="9.5" font-family="Georgia, serif">2</text>

        <!-- Right angle XWZ -->
        <line x1="156" y1="92" x2="120" y2="20" stroke="#0f766e" stroke-width="1.7" marker-end="url(#arr-c-mc11)"/>
        <line x1="156" y1="92" x2="156" y2="12" stroke="#0f766e" stroke-width="1.7" marker-end="url(#arr-c-mc11)"/>
        <line x1="156" y1="92" x2="192" y2="20" stroke="#0f766e" stroke-width="1.7" marker-end="url(#arr-c-mc11)"/>
        <text x="112" y="34" font-size="10.5" font-style="italic" font-family="Georgia, serif">X</text>
        <text x="161" y="24" font-size="10.5" font-style="italic" font-family="Georgia, serif">Y</text>
        <text x="190" y="34" font-size="10.5" font-style="italic" font-family="Georgia, serif">Z</text>
        <text x="150" y="105" font-size="10.5" font-style="italic" font-family="Georgia, serif">W</text>
        <text x="144" y="66" font-size="9.5" font-family="Georgia, serif">3</text>
        <text x="160" y="66" font-size="9.5" font-family="Georgia, serif">4</text>
      </svg>`;

    case "mc16-19": // Lines a and b cut by transversal k, angles 1..8
      return `<svg viewBox="0 0 215 165" width="200" height="155" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-c-mc16" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#0f172a"/>
          </marker>
        </defs>
        <line x1="18" y1="54" x2="190" y2="48" stroke="#0f172a" stroke-width="1.8" marker-start="url(#arr-c-mc16)" marker-end="url(#arr-c-mc16)"/>
        <line x1="18" y1="112" x2="190" y2="122" stroke="#0f172a" stroke-width="1.8" marker-start="url(#arr-c-mc16)" marker-end="url(#arr-c-mc16)"/>
        <line x1="64" y1="14" x2="146" y2="152" stroke="#0f172a" stroke-width="1.8" marker-start="url(#arr-c-mc16)" marker-end="url(#arr-c-mc16)"/>
        <text x="195" y="51" font-size="12" font-style="italic" font-family="Georgia, serif">a</text>
        <text x="195" y="125" font-size="12" font-style="italic" font-family="Georgia, serif">b</text>
        <text x="54" y="18" font-size="12" font-style="italic" font-family="Georgia, serif">k</text>
        <!-- Intersection 1 near (86, 51.6), Intersection 2 near (124.5, 118) -->
        <text x="68" y="45" font-size="11.5" font-family="Georgia, serif">1</text>
        <text x="92" y="45" font-size="11.5" font-family="Georgia, serif">2</text>
        <text x="76" y="66" font-size="11.5" font-family="Georgia, serif">3</text>
        <text x="100" y="66" font-size="11.5" font-family="Georgia, serif">4</text>
        <text x="106" y="110" font-size="11.5" font-family="Georgia, serif">5</text>
        <text x="131" y="111" font-size="11.5" font-family="Georgia, serif">6</text>
        <text x="114" y="131" font-size="11.5" font-family="Georgia, serif">7</text>
        <text x="139" y="133" font-size="11.5" font-family="Georgia, serif">8</text>
      </svg>`;

    case "mc20": // Parallel lines p || q cut by transversal r, 114° and (3x+18)° consecutive interior
      return `<svg viewBox="0 0 225 140" width="215" height="134" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-c-mc20" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#0f766e"/>
          </marker>
        </defs>
        <line x1="34" y1="126" x2="82" y2="14" stroke="#0f766e" stroke-width="1.8" marker-start="url(#arr-c-mc20)" marker-end="url(#arr-c-mc20)"/>
        <line x1="134" y1="126" x2="182" y2="14" stroke="#0f766e" stroke-width="1.8" marker-start="url(#arr-c-mc20)" marker-end="url(#arr-c-mc20)"/>
        <polyline points="66,41 73,35 74,44" fill="none" stroke="#0f766e" stroke-width="1.7"/>
        <polyline points="166,41 173,35 174,44" fill="none" stroke="#0f766e" stroke-width="1.7"/>
        <line x1="12" y1="74" x2="212" y2="74" stroke="#0f766e" stroke-width="1.8" marker-start="url(#arr-c-mc20)" marker-end="url(#arr-c-mc20)"/>
        <text x="84" y="14" font-size="11.5" font-style="italic" font-family="Georgia, serif">p</text>
        <text x="185" y="14" font-size="11.5" font-style="italic" font-family="Georgia, serif">q</text>
        <text x="12" y="88" font-size="11.5" font-style="italic" font-family="Georgia, serif">r</text>
        <text x="61" y="90" font-size="10.5" font-family="Georgia, serif">114&deg;</text>
        <text x="97" y="90" font-size="9.8" font-family="Georgia, serif">(3<tspan font-style="italic">x</tspan>+18)&deg;</text>
      </svg>`;

    case "mc21": // Transversal a perpendicular to BOTH m and n
      return `<svg viewBox="0 0 185 135" width="175" height="130" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-c-mc21" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#0f172a"/>
          </marker>
        </defs>
        <line x1="42" y1="12" x2="42" y2="124" stroke="#0f172a" stroke-width="1.7" marker-start="url(#arr-c-mc21)" marker-end="url(#arr-c-mc21)"/>
        <line x1="86" y1="12" x2="86" y2="124" stroke="#0f172a" stroke-width="1.7" marker-start="url(#arr-c-mc21)" marker-end="url(#arr-c-mc21)"/>
        <line x1="130" y1="12" x2="130" y2="124" stroke="#0f172a" stroke-width="1.7" marker-start="url(#arr-c-mc21)" marker-end="url(#arr-c-mc21)"/>
        <line x1="14" y1="45" x2="164" y2="45" stroke="#0f172a" stroke-width="1.7" marker-start="url(#arr-c-mc21)" marker-end="url(#arr-c-mc21)"/>
        <line x1="14" y1="90" x2="164" y2="90" stroke="#0f172a" stroke-width="1.7" marker-start="url(#arr-c-mc21)" marker-end="url(#arr-c-mc21)"/>
        <!-- Right angle boxes at (a,m), (a,n), (c,n) -->
        <polyline points="42,33 54,33 54,45" fill="none" stroke="#0f172a" stroke-width="1.4"/>
        <polyline points="42,78 54,78 54,90" fill="none" stroke="#0f172a" stroke-width="1.4"/>
        <polyline points="118,90 118,78 130,78" fill="none" stroke="#0f172a" stroke-width="1.4"/>
        <text x="48" y="17" font-size="11.5" font-style="italic" font-family="Georgia, serif">a</text>
        <text x="92" y="17" font-size="11.5" font-style="italic" font-family="Georgia, serif">b</text>
        <text x="136" y="17" font-size="11.5" font-style="italic" font-family="Georgia, serif">c</text>
        <text x="152" y="38" font-size="11.5" font-style="italic" font-family="Georgia, serif">m</text>
        <text x="152" y="83" font-size="11.5" font-style="italic" font-family="Georgia, serif">n</text>
      </svg>`;

    case "mc22": // Isosceles triangle ABC: AB = BC, angle B = 48°
      return `<svg viewBox="0 0 180 115" width="175" height="110" xmlns="http://www.w3.org/2000/svg">
        <polygon points="90,18 28,95 152,95" fill="none" stroke="#0f766e" stroke-width="1.9" stroke-linejoin="round"/>
        <line x1="55" y1="53" x2="64" y2="60" stroke="#0f766e" stroke-width="1.6"/>
        <line x1="125" y1="53" x2="116" y2="60" stroke="#0f766e" stroke-width="1.6"/>
        <text x="86" y="12" font-size="12" font-style="italic" font-family="Georgia, serif">B</text>
        <text x="15" y="102" font-size="12" font-style="italic" font-family="Georgia, serif">A</text>
        <text x="156" y="102" font-size="12" font-style="italic" font-family="Georgia, serif">C</text>
        <text x="81" y="45" font-size="10.5" font-family="Georgia, serif">48&deg;</text>
      </svg>`;

    case "mc23": // Obtuse Isosceles triangle (110° and two congruent tick marks)
      return `<svg viewBox="0 0 195 100" width="185" height="95" xmlns="http://www.w3.org/2000/svg">
        <polygon points="98,28 22,82 174,82" fill="none" stroke="#0f766e" stroke-width="1.9" stroke-linejoin="round"/>
        <line x1="56" y1="50" x2="63" y2="60" stroke="#0f766e" stroke-width="1.6"/>
        <line x1="140" y1="50" x2="133" y2="60" stroke="#0f766e" stroke-width="1.6"/>
        <text x="88" y="54" font-size="10.5" font-family="Georgia, serif">110&deg;</text>
      </svg>`;

    case "mc25": // Obtuse triangle with sides 5, 7, 9 (97.9° angle accurately drawn)
      return `<svg viewBox="0 0 185 105" width="175" height="100" xmlns="http://www.w3.org/2000/svg">
        <polygon points="22,84 166,84 68,38" fill="none" stroke="#0f766e" stroke-width="1.9" stroke-linejoin="round"/>
        <text x="34" y="56" font-size="11" font-family="Georgia, serif">5</text>
        <text x="122" y="56" font-size="11" font-family="Georgia, serif">7</text>
        <text x="90" y="99" font-size="11" font-family="Georgia, serif">9</text>
      </svg>`;

    case "mc26": // Triangle KLM with angles (3x-7)°, (2x+12)°, (4x-5)°
      return `<svg viewBox="0 0 245 128" width="225" height="118" xmlns="http://www.w3.org/2000/svg">
        <polygon points="22,108 134,18 224,108" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/>
        <text x="10" y="114" font-size="11.5" font-style="italic" font-family="Georgia, serif">L</text>
        <text x="131" y="13" font-size="11.5" font-style="italic" font-family="Georgia, serif">K</text>
        <text x="229" y="114" font-size="11.5" font-style="italic" font-family="Georgia, serif">M</text>
        <text x="50" y="100" font-size="10.5" font-family="Georgia, serif">(3<tspan font-style="italic">x</tspan> &minus; 7)&deg;</text>
        <text x="106" y="54" font-size="10.5" font-family="Georgia, serif">(2<tspan font-style="italic">x</tspan> + 12)&deg;</text>
        <text x="148" y="100" font-size="10.5" font-family="Georgia, serif">(4<tspan font-style="italic">x</tspan> &minus; 5)&deg;</text>
      </svg>`;

    case "mc27": // Exterior angle x°, remote interiors 56° and 79°
      return `<svg viewBox="0 0 205 115" width="195" height="110" xmlns="http://www.w3.org/2000/svg">
        <line x1="18" y1="95" x2="155" y2="95" stroke="#4f46e5" stroke-width="1.8"/>
        <line x1="90" y1="95" x2="178" y2="20" stroke="#4f46e5" stroke-width="1.8"/>
        <line x1="155" y1="95" x2="178" y2="20" stroke="#4f46e5" stroke-width="1.8"/>
        <text x="68" y="89" font-size="11" font-style="italic" font-family="Georgia, serif">x&deg;</text>
        <text x="150" y="51" font-size="11" font-family="Georgia, serif">56&deg;</text>
        <text x="132" y="89" font-size="11" font-family="Georgia, serif">79&deg;</text>
      </svg>`;

    case "mc28": // Parallel lines k || l and m || n; 118° and x°
      return `<svg viewBox="0 0 220 132" width="208" height="126" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-c-mc28" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#0284c7"/>
          </marker>
        </defs>
        <line x1="46" y1="120" x2="62" y2="12" stroke="#0284c7" stroke-width="1.7" marker-start="url(#arr-c-mc28)" marker-end="url(#arr-c-mc28)"/>
        <line x1="114" y1="120" x2="130" y2="12" stroke="#0284c7" stroke-width="1.7" marker-start="url(#arr-c-mc28)" marker-end="url(#arr-c-mc28)"/>
        <line x1="12" y1="44" x2="196" y2="44" stroke="#0284c7" stroke-width="1.7" marker-start="url(#arr-c-mc28)" marker-end="url(#arr-c-mc28)"/>
        <line x1="12" y1="92" x2="196" y2="92" stroke="#0284c7" stroke-width="1.7" marker-start="url(#arr-c-mc28)" marker-end="url(#arr-c-mc28)"/>
        <polyline points="164,40 171,44 164,48" fill="none" stroke="#0284c7" stroke-width="1.5"/>
        <polyline points="164,88 171,92 164,96" fill="none" stroke="#0284c7" stroke-width="1.5"/>
        <polyline points="46,108 49,101 53,109" fill="none" stroke="#0284c7" stroke-width="1.4"/>
        <polyline points="45,114 48,107 52,115" fill="none" stroke="#0284c7" stroke-width="1.4"/>
        <polyline points="114,108 117,101 121,109" fill="none" stroke="#0284c7" stroke-width="1.4"/>
        <polyline points="113,114 116,107 120,115" fill="none" stroke="#0284c7" stroke-width="1.4"/>
        <text x="66" y="15" font-size="11" font-style="italic" font-family="Georgia, serif">m</text>
        <text x="134" y="15" font-size="11" font-style="italic" font-family="Georgia, serif">n</text>
        <text x="200" y="48" font-size="11" font-style="italic" font-family="Georgia, serif">k</text>
        <text x="200" y="96" font-size="11" font-style="italic" font-family="Georgia, serif">l</text>
        <!-- Intersection (m,k): bottom-right is obtuse (118°); (m,l): top-right is acute (x°) -->
        <text x="62" y="59" font-size="10.5" font-family="Georgia, serif">118&deg;</text>
        <text x="60" y="86" font-size="10.5" font-style="italic" font-family="Georgia, serif">x&deg;</text>
        <text x="132" y="36" font-size="10" font-family="Georgia, serif">(5<tspan font-style="italic">z</tspan> + 18)&deg;</text>
      </svg>`;

    case "mc29": // Translation of triangle A -> B
      return `<svg viewBox="0 0 185 88" width="175" height="84" xmlns="http://www.w3.org/2000/svg">
        <polygon points="18,62 66,62 32,16" fill="none" stroke="#334155" stroke-width="1.8" stroke-linejoin="round"/>
        <text x="34" y="52" font-size="12" font-weight="700" font-family="Arial, sans-serif">A</text>
        <polygon points="108,76 156,76 122,30" fill="none" stroke="#334155" stroke-width="1.8" stroke-linejoin="round"/>
        <text x="124" y="66" font-size="12" font-weight="700" font-family="Arial, sans-serif">B</text>
      </svg>`;

    case "mc31":
      return createCoordGridSvg({
        min: -8,
        max: 8,
        size: 215,
        labelStep: 1,
        showAxisArrows: true,
        polygons: [
          {
            vertices: [[-6, -2], [-2, -2], [-2, -6], [-6, -4]],
            fill: "rgba(100, 116, 139, 0.14)",
            stroke: "#64748b",
            caption: "Figure A",
            captionPos: [-7.2, -7.2],
            captionColor: "#475569"
          },
          {
            vertices: [[-3, 3], [-1, 3], [-1, 1], [-3, 2]],
            fill: "rgba(2, 132, 199, 0.2)",
            stroke: "#0284c7",
            caption: "Figure B",
            captionPos: [-5.6, 4.3],
            captionColor: "#0284c7"
          }
        ]
      });

    case "mc33": // Congruent (8, 15, 17) * 0.8 => (6.4, 12.0, 13.6), angles 28° and 62°
      return `<svg viewBox="0 0 215 205" width="195" height="186" xmlns="http://www.w3.org/2000/svg">
        <polygon points="38,18 102,18 38,138" fill="none" stroke="#334155" stroke-width="1.7" stroke-linejoin="round"/>
        <polyline points="38,27 47,27 47,18" fill="none" stroke="#334155" stroke-width="1.3"/>
        <text x="54" y="13" font-size="10.5" font-family="Georgia, serif">6.4 cm</text>
        <text x="4" y="80" font-size="10.5" font-family="Georgia, serif">12.0</text>
        <text x="10" y="92" font-size="10.5" font-family="Georgia, serif">cm</text>
        <text x="75" y="84" font-size="10.5" font-family="Georgia, serif">13.6 cm</text>
        <text x="68" y="31" font-size="10" font-family="Georgia, serif">62&deg;</text>
        <text x="41" y="92" font-size="9.5" font-family="Georgia, serif">28&deg;</text>

        <polygon points="38,138 158,138 158,202" fill="none" stroke="#334155" stroke-width="1.7" stroke-linejoin="round"/>
        <polyline points="149,138 149,147 158,147" fill="none" stroke="#334155" stroke-width="1.3"/>
        <text x="55" y="185" font-size="10.5" font-family="Georgia, serif">4<tspan font-style="italic">x</tspan> cm</text>
        <text x="136" y="166" font-size="10" font-family="Georgia, serif">2<tspan font-style="italic">y</tspan>&deg;</text>
      </svg>`;

    case "mc34":
      return createCoordGridSvg({
        min: -8,
        max: 8,
        size: 215,
        labelStep: 1,
        showAxisArrows: true,
        polygons: [
          {
            vertices: [[2, -2], [6, -2], [6, -6], [2, -4]],
            fill: "rgba(100, 116, 139, 0.14)",
            stroke: "#64748b",
            caption: "Figure A",
            captionPos: [2.2, -7.2],
            captionColor: "#475569"
          },
          {
            vertices: [[-3, -1], [-1, -1], [-1, -3], [-3, -2]],
            fill: "rgba(2, 132, 199, 0.2)",
            stroke: "#0284c7",
            caption: "Figure B",
            captionPos: [-5.6, -4.4],
            captionColor: "#0284c7"
          }
        ]
      });

    case "mc35": // JKL and TRS
      return `<svg viewBox="0 0 265 110" width="255" height="105" xmlns="http://www.w3.org/2000/svg">
        <polygon points="24,18 24,90 108,90" fill="none" stroke="#0f172a" stroke-width="1.9" stroke-linejoin="round"/>
        <text x="12" y="18" font-size="11.5" font-style="italic" font-family="Georgia, serif">J</text>
        <text x="11" y="96" font-size="11.5" font-style="italic" font-family="Georgia, serif">K</text>
        <text x="113" y="96" font-size="11.5" font-style="italic" font-family="Georgia, serif">L</text>
        <text x="29" y="47" font-size="10" font-family="Georgia, serif">34&deg;</text>
        <text x="29" y="83" font-size="10" font-family="Georgia, serif">92&deg;</text>
        <line x1="19" y1="54" x2="29" y2="54" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="63" y1="85" x2="63" y2="95" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="69" y1="85" x2="69" y2="95" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="59" y1="53" x2="66" y2="46" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="63" y1="57" x2="70" y2="50" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="67" y1="61" x2="74" y2="54" stroke="#0f172a" stroke-width="1.5"/>

        <polygon points="154,28 232,16 238,94" fill="none" stroke="#0f172a" stroke-width="1.9" stroke-linejoin="round"/>
        <text x="140" y="30" font-size="11.5" font-style="italic" font-family="Georgia, serif">T</text>
        <text x="235" y="15" font-size="11.5" font-style="italic" font-family="Georgia, serif">R</text>
        <text x="242" y="102" font-size="11.5" font-style="italic" font-family="Georgia, serif">S</text>
        <text x="175" y="42" font-size="10" font-family="Georgia, serif">34&deg;</text>
        <text x="206" y="36" font-size="10" font-family="Georgia, serif">92&deg;</text>
        <line x1="191" y1="17" x2="193" y2="27" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="230" y1="52" x2="240" y2="51" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="230" y1="58" x2="240" y2="57" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="188" y1="60" x2="195" y2="53" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="192" y1="64" x2="199" y2="57" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="196" y1="68" x2="203" y2="61" stroke="#0f172a" stroke-width="1.5"/>
      </svg>`;

    case "mc36": // Rectangle ABCD split by diagonal BD (HL)
      return `<svg viewBox="0 0 185 100" width="180" height="95" xmlns="http://www.w3.org/2000/svg">
        <rect x="30" y="18" width="125" height="64" fill="none" stroke="#0f172a" stroke-width="1.8"/>
        <line x1="30" y1="82" x2="155" y2="18" stroke="#0f172a" stroke-width="1.8"/>
        <polyline points="30,28 40,28 40,18" fill="none" stroke="#0f172a" stroke-width="1.3"/>
        <polyline points="145,82 145,72 155,72" fill="none" stroke="#0f172a" stroke-width="1.3"/>
        <text x="18" y="18" font-size="11.5" font-style="italic" font-family="Georgia, serif">A</text>
        <text x="18" y="90" font-size="11.5" font-style="italic" font-family="Georgia, serif">B</text>
        <text x="159" y="90" font-size="11.5" font-style="italic" font-family="Georgia, serif">C</text>
        <text x="159" y="18" font-size="11.5" font-style="italic" font-family="Georgia, serif">D</text>
      </svg>`;

    case "mc37": // Kite PQR / SQR sharing QS (Reflexive -> SSS)
      return `<svg viewBox="0 0 185 105" width="180" height="100" xmlns="http://www.w3.org/2000/svg">
        <polygon points="30,52 100,14 155,52 100,90" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/>
        <line x1="30" y1="52" x2="155" y2="52" stroke="#0f172a" stroke-width="1.7"/>
        <text x="96" y="11" font-size="11.5" font-style="italic" font-family="Georgia, serif">P</text>
        <text x="17" y="56" font-size="11.5" font-style="italic" font-family="Georgia, serif">Q</text>
        <text x="96" y="102" font-size="11.5" font-style="italic" font-family="Georgia, serif">R</text>
        <text x="160" y="56" font-size="11.5" font-style="italic" font-family="Georgia, serif">S</text>
      </svg>`;

    case "mc38": // Hinge theorem: ABC (108°) and XYZ (41°)
      return `<svg viewBox="0 0 240 118" width="225" height="112" xmlns="http://www.w3.org/2000/svg">
        <!-- ABC: wide 108° at A(64, 38) -->
        <polygon points="64,38 14,94 114,94" fill="none" stroke="#0f172a" stroke-width="1.7" stroke-linejoin="round"/>
        <line x1="36" y1="62" x2="44" y2="70" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="85" y1="69" x2="92" y2="62" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="88" y1="72" x2="95" y2="65" stroke="#0f172a" stroke-width="1.5"/>
        <text x="60" y="30" font-size="11" font-style="italic" font-family="Georgia, serif">A</text>
        <text x="6" y="103" font-size="11" font-style="italic" font-family="Georgia, serif">B</text>
        <text x="116" y="103" font-size="11" font-style="italic" font-family="Georgia, serif">C</text>
        <text x="53" y="61" font-size="9.5" font-family="Georgia, serif">108&deg;</text>

        <!-- XYZ: narrow 41° at X(175, 16) -->
        <polygon points="175,16 142,100 208,100" fill="none" stroke="#0f172a" stroke-width="1.7" stroke-linejoin="round"/>
        <line x1="154" y1="56" x2="164" y2="60" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="186" y1="60" x2="196" y2="56" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="187" y1="64" x2="197" y2="60" stroke="#0f172a" stroke-width="1.5"/>
        <text x="171" y="12" font-size="11" font-style="italic" font-family="Georgia, serif">X</text>
        <text x="132" y="108" font-size="11" font-style="italic" font-family="Georgia, serif">Y</text>
        <text x="211" y="108" font-size="11" font-style="italic" font-family="Georgia, serif">Z</text>
        <text x="167" y="58" font-size="9.5" font-family="Georgia, serif">41&deg;</text>
      </svg>`;

    case "mc39": // Angle bisector theorem: B vertex, rays BA, BC, bisector BD, 34° & 34°, DA = 12
      return `<svg viewBox="0 0 175 130" width="165" height="124" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-c-mc39" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#0f172a"/>
          </marker>
        </defs>
        <line x1="88" y1="16" x2="22" y2="114" stroke="#0f172a" stroke-width="1.7" marker-end="url(#arr-c-mc39)"/>
        <line x1="88" y1="16" x2="154" y2="114" stroke="#0f172a" stroke-width="1.7" marker-end="url(#arr-c-mc39)"/>
        <line x1="88" y1="16" x2="88" y2="120" stroke="#0f172a" stroke-width="1.7" marker-end="url(#arr-c-mc39)"/>
        <line x1="88" y1="90" x2="48" y2="75" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="88" y1="90" x2="128" y2="75" stroke="#0f172a" stroke-width="1.5"/>
        <polyline points="52,68 58,71 55,77" fill="none" stroke="#0f172a" stroke-width="1.3"/>
        <polyline points="124,68 118,71 121,77" fill="none" stroke="#0f172a" stroke-width="1.3"/>
        <text x="84" y="11" font-size="11" font-style="italic" font-family="Georgia, serif">B</text>
        <text x="34" y="78" font-size="11" font-style="italic" font-family="Georgia, serif">A</text>
        <text x="134" y="78" font-size="11" font-style="italic" font-family="Georgia, serif">C</text>
        <text x="92" y="100" font-size="11" font-style="italic" font-family="Georgia, serif">D</text>
        <text x="64" y="64" font-size="9.5" font-family="Georgia, serif">34&deg;</text>
        <text x="95" y="64" font-size="9.5" font-family="Georgia, serif">34&deg;</text>
        <text x="58" y="95" font-size="10.5" font-family="Georgia, serif">12</text>
      </svg>`;

    case "ch2": // Challenge 2: Crook/chevron parallel lines p || q with bend 116°, top (2x+8)°, bottom (3x-12)°
      return `<svg viewBox="0 0 225 145" width="215" height="138" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-c-ch2" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#0f766e"/>
          </marker>
        </defs>
        <line x1="16" y1="26" x2="205" y2="26" stroke="#0f766e" stroke-width="1.8" marker-start="url(#arr-c-ch2)" marker-end="url(#arr-c-ch2)"/>
        <line x1="16" y1="120" x2="205" y2="120" stroke="#0f766e" stroke-width="1.8" marker-start="url(#arr-c-ch2)" marker-end="url(#arr-c-ch2)"/>
        <!-- Parallel arrows -->
        <polyline points="172,22 179,26 172,30" fill="none" stroke="#0f766e" stroke-width="1.5"/>
        <polyline points="172,116 179,120 172,124" fill="none" stroke="#0f766e" stroke-width="1.5"/>
        <!-- Chevron segments: (110,26) -> V(142,73) -> (115,120) -->
        <polyline points="110,26 142,73 115,120" fill="none" stroke="#0f172a" stroke-width="2" stroke-linejoin="round"/>
        <path d="M 128 53 A 22 22 0 0 0 129 94" fill="none" stroke="#4f46e5" stroke-width="1.4"/>
        <path d="M 94 26 A 16 16 0 0 0 119 39" fill="none" stroke="#0f766e" stroke-width="1.2"/>
        <path d="M 98 120 A 16 16 0 0 1 123 106" fill="none" stroke="#0f766e" stroke-width="1.2"/>
        <text x="196" y="20" font-size="11" font-style="italic" font-family="Georgia, serif">p</text>
        <text x="196" y="114" font-size="11" font-style="italic" font-family="Georgia, serif">q</text>
        <text x="52" y="42" font-size="10.5" font-family="Georgia, serif">(2<tspan font-style="italic">x</tspan> + 8)&deg;</text>
        <text x="50" y="113" font-size="10.5" font-family="Georgia, serif">(3<tspan font-style="italic">x</tspan> &minus; 12)&deg;</text>
        <text x="96" y="77" font-size="10.5" font-weight="700" font-family="Georgia, serif" fill="#312e81">116&deg;</text>
      </svg>`;

    case "ch3": // Challenge 3: Isosceles ABC with AB = AC, bisector AD
      return `<svg viewBox="0 0 210 140" width="200" height="134" xmlns="http://www.w3.org/2000/svg">
        <polygon points="105,18 30,118 180,118" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/>
        <line x1="105" y1="18" x2="105" y2="118" stroke="#0f766e" stroke-width="1.6"/>
        <!-- Tick marks on AB and AC -->
        <line x1="63" y1="64" x2="72" y2="72" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="147" y1="64" x2="138" y2="72" stroke="#0f172a" stroke-width="1.6"/>
        <!-- Angle arcs at A -->
        <path d="M 94 33 A 18 18 0 0 0 105 36" fill="none" stroke="#0f766e" stroke-width="1.3"/>
        <path d="M 105 36 A 18 18 0 0 0 116 33" fill="none" stroke="#0f766e" stroke-width="1.3"/>
        <text x="101" y="12" font-size="11.5" font-style="italic" font-family="Georgia, serif">A</text>
        <text x="17" y="124" font-size="11.5" font-style="italic" font-family="Georgia, serif">B</text>
        <text x="184" y="124" font-size="11.5" font-style="italic" font-family="Georgia, serif">C</text>
        <text x="101" y="132" font-size="11.5" font-style="italic" font-family="Georgia, serif">D</text>
        <text x="52" y="111" font-size="9.5" font-family="Georgia, serif">(3<tspan font-style="italic">x</tspan>+12)&deg;</text>
        <text x="108" y="88" font-size="9.5" font-family="Georgia, serif">(2<tspan font-style="italic">x</tspan>&minus;12)&deg;</text>
      </svg>`;

    case "ch6": // Challenge 6: Bowtie ABE and DCE with AB || DC, E midpoint of AD
      return `<svg viewBox="0 0 205 110" width="195" height="104" xmlns="http://www.w3.org/2000/svg">
        <polygon points="34,20 170,88 170,20 34,88" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/>
        <!-- Parallel arrows on AB (left) and DC (right) -->
        <polyline points="30,50 34,43 38,50" fill="none" stroke="#0f766e" stroke-width="1.5"/>
        <polyline points="166,50 170,43 174,50" fill="none" stroke="#0f766e" stroke-width="1.5"/>
        <text x="20" y="20" font-size="11.5" font-style="italic" font-family="Georgia, serif">A</text>
        <text x="20" y="94" font-size="11.5" font-style="italic" font-family="Georgia, serif">B</text>
        <text x="98" y="42" font-size="11.5" font-style="italic" font-family="Georgia, serif">E</text>
        <text x="174" y="20" font-size="11.5" font-style="italic" font-family="Georgia, serif">C</text>
        <text x="174" y="94" font-size="11.5" font-style="italic" font-family="Georgia, serif">D</text>
      </svg>`;

    default:
      return "";
  }
}

// -------------------- PART I: FREE RESPONSE (#1–11) --------------------

const FREE_RESPONSE = [
  {
    id: "fr1",
    num: 1,
    type: "coords",
    prompt: "Find the midpoint <i>M</i> of the line segment joining the points <i>R</i> = (8, &minus;11) and <i>S</i> = (&minus;2, 3).",
    blankLabel: "Midpoint",
    answerDisplay: "(3, -4)",
    answerCoords: [3, -4],
    explanation: "Use the Midpoint Formula: M = ((8 + (−2))/2, (−11 + 3)/2) = (6/2, −8/2) = (3, −4)."
  },
  {
    id: "fr2",
    num: 2,
    type: "number",
    prompt: "Find the distance between the points <i>A</i> = (&minus;6, 2) and <i>B</i> = (6, &minus;3). Show your work.",
    blankLabel: "Distance",
    answerDisplay: "13",
    answerNumber: 13,
    explanation: "Use the Distance Formula: d = √[(6 − (−6))² + (−3 − 2)²] = √[12² + (−5)²] = √(144 + 25) = √169 = 13."
  },
  {
    id: "fr3",
    num: 3,
    type: "logic",
    prompt: "Given the conditional, write the converse, inverse, and contrapositive of the statement. Then, find the truth value of each by circling T for true or F for false.",
    conditional: "If two angles form a linear pair, then they are supplementary.",
    rows: [
      { key: "conditional", label: "Conditional", text: "If two angles form a linear pair, then they are supplementary.", truth: "T", readOnly: true },
      { key: "converse", label: "Converse", expectedText: "If two angles are supplementary, then they form a linear pair.", truth: "F" },
      { key: "inverse", label: "Inverse", expectedText: "If two angles do not form a linear pair, then they are not supplementary.", truth: "F" },
      { key: "contrapositive", label: "Contrapositive", expectedText: "If two angles are not supplementary, then they do not form a linear pair.", truth: "T" }
    ],
    answerDisplay: "Conditional: T | Converse: If two angles are supplementary, then they form a linear pair. (F) | Inverse: If two angles do not form a linear pair, then they are not supplementary. (F) | Contrapositive: If two angles are not supplementary, then they do not form a linear pair. (T)",
    explanation: "Linear pairs always sum to 180° (True), but two non-adjacent angles such as two 90° angles can be supplementary without forming a linear pair (Converse and Inverse are False). The contrapositive is always logically equivalent to the conditional (True)."
  },
  {
    id: "fr4",
    num: 4,
    type: "proof",
    prompt: "Complete the proof below. Use the word bank below as options for your reasons in your proof. <strong>You must use the Vertical Angles Congruence Theorem as one of the reasons in your proof.</strong>",
    wordBankCols: 5,
    wordBank: [
      "Given", "Reflexive Property", "Symmetric Property", "Vertical Angles Congruence Theorem", "Substitution Property",
      "Addition POE", "Subtraction POE", "Multiplication POE", "Division POE", "Transitive Property",
      "Linear Pair Postulate", "Corresponding Angles Theorem", "Alternate Interior Angles Theorem", "Consecutive Interior Angles Theorem", "Alternate Exterior Angles Theorem",
      "Corresponding Angles Converse", "Alternate Interior Angles Converse", "Alternate Exterior Angles Converse", "Consecutive Interior Angles Converse", "Angle Addition Postulate"
    ],
    givenHtml: "<i>a</i> " + sym.para + " <i>b</i>",
    proveHtml: sym.ang + "1 " + sym.cong + " " + sym.ang + "8",
    diagramId: "fr4",
    numRows: 4,
    answerRows: [
      { statement: "a ∥ b", reason: "Given" },
      { statement: "∠1 ≅ ∠4", reason: "Vertical Angles Congruence Theorem" },
      { statement: "∠4 ≅ ∠8", reason: "Corresponding Angles Theorem" },
      { statement: "∠1 ≅ ∠8", reason: "Transitive Property" }
    ],
    altProof: "Alternative valid proof: (1) a ∥ b [Given], (2) ∠1 ≅ ∠5 [Corresponding Angles Theorem], (3) ∠5 ≅ ∠8 [Vertical Angles Congruence Theorem], (4) ∠1 ≅ ∠8 [Transitive Property].",
    explanation: "Start with Given (a ∥ b), relate ∠1 ≅ ∠4 via Vertical Angles Congruence Theorem, relate ∠4 ≅ ∠8 via Corresponding Angles Theorem, and conclude ∠1 ≅ ∠8 by Transitive Property (or Substitution)."
  },
  {
    id: "fr5",
    num: 5,
    type: "text",
    prompt: "Order the side lengths <i>RS</i>, <i>ST</i>, and <i>TR</i> from least to greatest as a single inequality. (the picture is not drawn to scale)",
    diagramId: "fr5",
    blankLabel: "Inequality",
    answerDisplay: "TR < RS < ST",
    acceptedAnswers: ["TR < RS < ST", "RT < RS < ST"],
    explanation: "First find m∠T = 180° − (73° + 52°) = 55°. Since 52° < 55° < 73°, the sides opposite ∠S, ∠T, and ∠R satisfy TR < RS < ST."
  },
  {
    id: "fr6",
    num: 6,
    type: "coords-grid",
    prompt: "Reflect (&minus;5, 8) over the <i>y</i>-axis. <strong>Then</strong> translate the result down 9 units.<br>What are the coordinates of the final point?",
    diagramId: "fr6",
    answerDiagramId: "fr6-ans",
    blankLabel: "Final Point",
    answerDisplay: "(5, -1)",
    answerCoords: [5, -1],
    expectedGridPoints: [[5, -1]],
    explanation: "Reflecting (−5, 8) over the y-axis negates x to give (5, 8). Translating down 9 units subtracts 9 from y: (5, 8 − 9) = (5, −1)."
  },
  {
    id: "fr7",
    num: 7,
    type: "grid-triangle",
    prompt: "Draw the following triangle after a 180&deg; rotation about the origin.",
    diagramId: "fr7",
    answerDiagramId: "fr7-ans",
    originalVertices: [[-5, 1], [-2, 5], [-1, 2]],
    expectedVertices: [[5, -1], [2, -5], [1, -2]],
    answerDisplay: "Vertices at (5, -1), (2, -5), and (1, -2)",
    explanation: "Using the 180° rotation rule (x, y) → (−x, −y): (−5, 1) → (5, −1), (−2, 5) → (2, −5), and (−1, 2) → (1, −2)."
  },
  {
    id: "fr8",
    num: 8,
    type: "dilation",
    prompt: `${sym.tri}<i>XYZ</i> with the vertices <i>X</i>(&minus;2, &minus;1), <i>Y</i>(1, 2), and <i>Z</i>(2, &minus;2) is dilated with a scale factor of 4. The result is ${sym.tri}<i>X&prime;Y&prime;Z&prime;</i>.`,
    diagramId: "fr8",
    answerDiagramId: "fr8-ans",
    pointsInput: [
      { name: "X", orig: [-2, -1], img: [-8, -4] },
      { name: "Y", orig: [1, 2], img: [4, 8] },
      { name: "Z", orig: [2, -2], img: [8, -8] }
    ],
    generalRule: ["4x", "4y"],
    answerDisplay: "X'(-8, -4), Y'(4, 8), Z'(8, -8); Rule: (x, y) → (4x, 4y)",
    explanation: "Multiply each coordinate by k = 4: X(−2, −1) → (−8, −4), Y(1, 2) → (4, 8), Z(2, −2) → (8, −8). General rule: (x, y) → (4x, 4y)."
  },
  {
    id: "fr9",
    num: 9,
    type: "hl-grid",
    prompt: "For each pair of triangles, determine whether the Hypotenuse-Leg (HL) Congruence Property can be used to prove that the triangles are congruent.",
    panels: [
      { key: "a", diagramId: "fr9a", answer: "Yes", why: "Both are right triangles sharing a vertical leg (Reflexive) with congruent hypotenuses." },
      { key: "b", diagramId: "fr9b", answer: "No", why: "No right angles are given, and SSA does not prove triangle congruence." },
      { key: "c", diagramId: "fr9c", answer: "No", why: "Only angles are marked congruent (AAA does not prove congruence; no sides are given)." },
      { key: "d", diagramId: "fr9d", answer: "Yes", why: "Both are right triangles with congruent legs (7 in) and congruent hypotenuses (25 in)." }
    ],
    answerDisplay: "(a) Yes   (b) No   (c) No   (d) Yes",
    explanation: "(a) Yes — right angles, shared leg, congruent hypotenuses. (b) No — no right angles (SSA). (c) No — only angles given (AAA). (d) Yes — right angles, leg 7 in, hyp 25 in."
  },
  {
    id: "fr10",
    num: 10,
    type: "proof",
    prompt: "Use the given information to complete the proof below. The provided word bank can be used to help you fill in the reasons.",
    wordBankCols: 3,
    wordBank: [
      "Reflexive Property", "SSS", "Given",
      "Vertical Angles Congruence Theorem", "SAS", "HL",
      "Definition of an Angle Bisector", "ASA", "AAS"
    ],
    givenHtml: `${sym.ang}<i>ABC</i> ${sym.cong} ${sym.ang}<i>DBC</i>,<br>${sym.seg("CB")} bisects ${sym.ang}<i>ACD</i>`,
    proveHtml: `${sym.tri}<i>ABC</i> ${sym.cong} ${sym.tri}<i>DBC</i>`,
    diagramId: "fr10",
    numRows: 5,
    answerRows: [
      { statement: "∠ABC ≅ ∠DBC", reason: "Given" },
      { statement: "CB bisects ∠ACD", reason: "Given" },
      { statement: "∠ACB ≅ ∠DCB", reason: "Definition of an Angle Bisector" },
      { statement: "BC ≅ BC", reason: "Reflexive Property" },
      { statement: "△ABC ≅ △DBC", reason: "ASA" }
    ],
    explanation: "We have ∠ABC ≅ ∠DBC (Given), ∠ACB ≅ ∠DCB (Definition of an Angle Bisector), and the included shared side BC ≅ BC (Reflexive Property), proving △ABC ≅ △DBC by ASA."
  },
  {
    id: "fr11",
    num: 11,
    type: "graph-lines",
    prompt: "Complete the following:",
    line1Text: "4<i>x</i> &minus; 2<i>y</i> = 6",
    line2Text: "<i>y</i> = &minus;2<i>x</i> + 5",
    line1Fn: ([x, y]) => 4 * x - 2 * y === 6,
    line2Fn: ([x, y]) => 2 * x + y === 5,
    diagramId: "fr11",
    answerDiagramId: "fr11-ans",
    answerChoice: "Neither",
    answerDisplay: "Line 1: y = 2x − 3 (slope 2); Line 2: y = −2x + 5 (slope −2); Answer: Neither; Reasoning: The slopes 2 and −2 are neither equal nor opposite reciprocals ((2)(−2) = −4 ≠ −1).",
    explanation: "Rewrite 4x − 2y = 6 as −2y = −4x + 6, so y = 2x − 3 (slope m₁ = 2). The second line y = −2x + 5 has slope m₂ = −2. Because 2 ≠ −2 (not parallel) and 2(−2) = −4 ≠ −1 (not perpendicular), the lines are neither."
  }
];

// -------------------- PART II: MULTIPLE CHOICE (#1–39) --------------------

const MULTIPLE_CHOICE = [
  {
    num: 1,
    prompt: "Classify the figure as a line, ray, or line segment. Then, show how to write it.",
    diagramId: "mc1",
    choices: [
      { letter: "a", html: `Line; ${sym.line("PQ")}` },
      { letter: "b", html: `Ray; ${sym.ray("PQ")}` },
      { letter: "c", html: `Line Segment; ${sym.seg("PQ")}` },
      { letter: "d", html: `Line; ${sym.ray("QP")}` }
    ],
    answer: ["a"],
    explanation: "Arrows on both ends indicate a line passing through P and Q, written with a double-headed arrow."
  },
  {
    num: 2,
    prompt: "Classify the figure as a line, ray, or line segment. Then, show how to write it.",
    diagramId: "mc2",
    choices: [
      { letter: "a", html: `Line Segment; ${sym.seg("TV")}` },
      { letter: "b", html: `Ray; ${sym.ray("VT")}` },
      { letter: "c", html: `Line; ${sym.line("TV")}` },
      { letter: "d", html: `Ray; ${sym.ray("TV")}` }
    ],
    answer: ["d"],
    explanation: "The figure begins at endpoint T and extends endlessly through V, so it is ray TV (endpoint T first)."
  },
  {
    num: 3,
    prompt: "Using the diagram to the right, select the true statement, if any.",
    diagramId: "mc3",
    choices: [
      { letter: "a", html: `Another name for plane <i>W</i> is <i>ABD</i>` },
      { letter: "b", html: `Points <i>A</i>, <i>B</i>, and <i>D</i> are collinear` },
      { letter: "c", html: `Lines ${sym.line("AC")} and ${sym.line("EF")} do not intersect` },
      { letter: "d", html: `None of the above are true` }
    ],
    answer: ["a"],
    explanation: "Points A, B, and D are three non-collinear points lying in plane W, so ABD names plane W. Lines AC and EF intersect at B."
  },
  {
    num: 4,
    prompt: "In the figure below, <i>LN</i> = 25 and <i>LM</i> = 9. Find <i>MN</i>.",
    diagramId: "mc4",
    choices: [
      { letter: "a", html: "<i>MN</i> = 34" },
      { letter: "b", html: "<i>MN</i> = 16" },
      { letter: "c", html: "<i>MN</i> = 225" },
      { letter: "d", html: "<i>MN</i> = 17" }
    ],
    answer: ["b"],
    explanation: "By the Segment Addition Postulate, LM + MN = LN, so 9 + MN = 25 → MN = 16."
  },
  {
    num: 5,
    prompt: "Calculate the distance between <i>S</i> = (&minus;5, 8) and <i>T</i> = (4, &minus;6). Round your answer to the nearest hundredth.",
    choices: [
      { letter: "a", html: "No Solution" },
      { letter: "b", html: "14.04" },
      { letter: "c", html: "16.64" },
      { letter: "d", html: "9.22" }
    ],
    answer: ["c"],
    explanation: "d = √[(4 − (−5))² + (−6 − 8)²] = √(9² + (−14)²) = √(81 + 196) = √277 ≈ 16.64."
  },
  {
    num: 6,
    prompt: `In the figure below, <i>m</i>${sym.ang}<i>XYZ</i> = 128&deg;, and <i>m</i>${sym.ang}1 is 34&deg; more than <i>m</i>${sym.ang}2. Find <i>m</i>${sym.ang}2.`,
    diagramId: "mc6",
    choices: [
      { letter: "a", html: "47&deg;" },
      { letter: "b", html: "81&deg;" },
      { letter: "c", html: "94&deg;" },
      { letter: "d", html: "None of the Above" }
    ],
    answer: ["a"],
    explanation: "Let m∠2 = x and m∠1 = x + 34. Then x + (x + 34) = 128 → 2x = 94 → x = 47°."
  },
  {
    num: 7,
    prompt: "The sequence of figures below shows a pattern. If the pattern continues, how many small squares will Figure 4 have?",
    diagramId: "mc7",
    choices: [
      { letter: "a", html: "13" },
      { letter: "b", html: "14" },
      { letter: "c", html: "15" },
      { letter: "d", html: "16" }
    ],
    answer: ["c"],
    explanation: "Figure 1 has 3 (1+2), Figure 2 has 6 (1+2+3), Figure 3 has 10 (1+2+3+4), so Figure 4 has 10 + 5 = 15."
  },
  {
    num: 8,
    prompt: "Write a conditional statement from this statement: <strong>Perpendicular lines form right angles.</strong>",
    choices: [
      { letter: "a", html: "If two lines are not right angles, then they are parallel." },
      { letter: "b", html: "If two lines are perpendicular, then they form right angles." },
      { letter: "c", html: "All lines eventually intersect in a plane." },
      { letter: "d", html: "If two lines form right angles, then they are parallel." }
    ],
    answer: ["b"],
    explanation: "Writing in if-then form preserving the exact hypothesis and conclusion gives: If two lines are perpendicular, then they form right angles."
  },
  {
    num: 9,
    prompt: "Write the converse, inverse, and contrapositive of the conditional statement: <strong>If an angle measures 180&deg;, then it is a straight angle.</strong>",
    choices: [
      {
        letter: "a",
        html: `Converse: If an angle is not a straight angle, then it does not measure 180&deg;.<br>
               Inverse: If an angle does not measure 180&deg;, then it is not a straight angle.<br>
               Contrapositive: If an angle is a straight angle, then it measures 180&deg;.`
      },
      {
        letter: "b",
        html: `Converse: If an angle is a straight angle, then it measures 180&deg;.<br>
               Inverse: If an angle is not a straight angle, then it does not measure 180&deg;.<br>
               Contrapositive: If an angle does not measure 180&deg;, then it is not a straight angle.`
      },
      {
        letter: "c",
        html: `Converse: If an angle does not measure 180&deg;, then it is not a straight angle.<br>
               Inverse: If an angle is a straight angle, then it measures 180&deg;.<br>
               Contrapositive: If an angle is not a straight angle, then it does not measure 180&deg;.`
      },
      {
        letter: "d",
        html: `Converse: If an angle is a straight angle, then it measures 180&deg;.<br>
               Inverse: If an angle does not measure 180&deg;, then it is not a straight angle.<br>
               Contrapositive: If an angle is not a straight angle, then it does not measure 180&deg;.`
      }
    ],
    answer: ["d"],
    explanation: "Converse swaps p and q; Inverse negates both; Contrapositive swaps and negates both."
  },
  {
    num: 10,
    prompt: "State the Property of Equality that allows you to go from Step 1 to Step 2 in the work below.<br><strong>Step 1:</strong> <i>x</i> + 14 = 31<br><strong>Step 2:</strong> <i>x</i> = 17",
    choices: [
      { letter: "a", html: "Addition Property of Equality" },
      { letter: "b", html: "Subtraction Property of Equality" },
      { letter: "c", html: "Multiplication Property of Equality" },
      { letter: "d", html: "Division Property of Equality" }
    ],
    answer: ["b"],
    explanation: "Subtracting 14 from both sides of x + 14 = 31 gives x = 17, which is the Subtraction Property of Equality."
  },
  // MC 11-15 grouped proof
  {
    num: 11,
    proofGroupStart: true,
    proofGroupPrompt: "#11&ndash;15 are found in the proof below. Pick the letter of the appropriate reason to complete each step of the proof. You can use a reason more than once.",
    proofGiven: `${sym.ang}1 ${sym.cong} ${sym.ang}3, <i>m</i>${sym.ang}2 = <i>m</i>${sym.ang}4`,
    proofProve: `<i>m</i>${sym.ang}<i>PQR</i> = <i>m</i>${sym.ang}<i>XWZ</i>`,
    proofFirstStatementHtml: `${sym.ang}1 ${sym.cong} ${sym.ang}3 and <i>m</i>${sym.ang}2 = <i>m</i>${sym.ang}4`,
    diagramId: "mc11-15",
    proofChoiceBank: [
      { letter: "a", text: "Substitution" },
      { letter: "b", text: "Segment Addition Property" },
      { letter: "c", text: "Angle Addition Property" },
      { letter: "d", text: "Definition of Congruent Angles" },
      { letter: "e", text: "Given" }
    ],
    proofStatementHtml: `<i>m</i>${sym.ang}1 = <i>m</i>${sym.ang}3`,
    choices: [
      { letter: "a", html: "a" }, { letter: "b", html: "b" }, { letter: "c", html: "c" }, { letter: "d", html: "d" }, { letter: "e", html: "e" }
    ],
    answer: ["d"],
    explanation: "Converting ∠1 ≅ ∠3 into equal angle measures m∠1 = m∠3 uses the Definition of Congruent Angles (d)."
  },
  {
    num: 12,
    inProofGroup: true,
    proofStatementHtml: `<i>m</i>${sym.ang}<i>PQR</i> = <i>m</i>${sym.ang}1 + <i>m</i>${sym.ang}2`,
    choices: [
      { letter: "a", html: "a" }, { letter: "b", html: "b" }, { letter: "c", html: "c" }, { letter: "d", html: "d" }, { letter: "e", html: "e" }
    ],
    answer: ["c"],
    explanation: "Adding adjacent angles ∠1 and ∠2 to form ∠PQR uses the Angle Addition Property (c)."
  },
  {
    num: 13,
    inProofGroup: true,
    proofStatementHtml: `<i>m</i>${sym.ang}<i>XWZ</i> = <i>m</i>${sym.ang}3 + <i>m</i>${sym.ang}4`,
    choices: [
      { letter: "a", html: "a" }, { letter: "b", html: "b" }, { letter: "c", html: "c" }, { letter: "d", html: "d" }, { letter: "e", html: "e" }
    ],
    answer: ["c"],
    explanation: "Adding adjacent angles ∠3 and ∠4 to form ∠XWZ uses the Angle Addition Property (c)."
  },
  {
    num: 14,
    inProofGroup: true,
    proofStatementHtml: `<i>m</i>${sym.ang}<i>PQR</i> = <i>m</i>${sym.ang}3 + <i>m</i>${sym.ang}4`,
    choices: [
      { letter: "a", html: "a" }, { letter: "b", html: "b" }, { letter: "c", html: "c" }, { letter: "d", html: "d" }, { letter: "e", html: "e" }
    ],
    answer: ["a"],
    explanation: "Replacing m∠1 with m∠3 and m∠2 with m∠4 in m∠PQR = m∠1 + m∠2 uses Substitution (a)."
  },
  {
    num: 15,
    inProofGroup: true,
    proofGroupEnd: true,
    proofStatementHtml: `<i>m</i>${sym.ang}<i>PQR</i> = <i>m</i>${sym.ang}<i>XWZ</i>`,
    choices: [
      { letter: "a", html: "a" }, { letter: "b", html: "b" }, { letter: "c", html: "c" }, { letter: "d", html: "d" }, { letter: "e", html: "e" }
    ],
    answer: ["a"],
    explanation: "Replacing m∠3 + m∠4 with m∠XWZ uses Substitution (a)."
  },
  // MC 16-19 shared transversal
  {
    num: 16,
    sharedHeader: "For #16 &ndash; 19 use the picture to the right.",
    sharedDiagramId: "mc16-19",
    prompt: "Name a pair of alternate exterior angles.",
    choices: [
      { letter: "a", html: `${sym.ang}3 and ${sym.ang}6` },
      { letter: "b", html: `${sym.ang}1 and ${sym.ang}8` },
      { letter: "c", html: `${sym.ang}3 and ${sym.ang}5` },
      { letter: "d", html: `${sym.ang}4 and ${sym.ang}8` }
    ],
    answer: ["b"],
    explanation: "∠1 and ∠8 lie outside lines a and b on opposite sides of transversal k, so they are alternate exterior angles."
  },
  {
    num: 17,
    inSharedDiagram: "mc16-19",
    prompt: "Name a pair of consecutive interior angles.",
    choices: [
      { letter: "a", html: `${sym.ang}4 and ${sym.ang}6` },
      { letter: "b", html: `${sym.ang}4 and ${sym.ang}5` },
      { letter: "c", html: `${sym.ang}2 and ${sym.ang}6` },
      { letter: "d", html: `${sym.ang}1 and ${sym.ang}7` }
    ],
    answer: ["a"],
    explanation: "∠4 and ∠6 lie between lines a and b on the same (right) side of transversal k."
  },
  {
    num: 18,
    inSharedDiagram: "mc16-19",
    prompt: "Name a pair of corresponding angles.",
    choices: [
      { letter: "a", html: `${sym.ang}3 and ${sym.ang}6` },
      { letter: "b", html: `${sym.ang}4 and ${sym.ang}5` },
      { letter: "c", html: `${sym.ang}3 and ${sym.ang}7` },
      { letter: "d", html: `${sym.ang}1 and ${sym.ang}8` }
    ],
    answer: ["c"],
    explanation: "∠3 and ∠7 occupy the same relative position (bottom-left) at each intersection."
  },
  {
    num: 19,
    inSharedDiagram: "mc16-19",
    prompt: `Which of the following statements can be used to prove <i>a</i> ${sym.para} <i>b</i>?`,
    choices: [
      { letter: "a", html: `${sym.ang}1 ${sym.cong} ${sym.ang}4` },
      { letter: "b", html: `${sym.ang}4 ${sym.cong} ${sym.ang}6` },
      { letter: "c", html: `${sym.ang}5 ${sym.cong} ${sym.ang}8` },
      { letter: "d", html: `${sym.ang}3 ${sym.cong} ${sym.ang}6` }
    ],
    answer: ["d"],
    explanation: "∠3 and ∠6 are alternate interior angles; if they are congruent, then a ∥ b by the Alternate Interior Angles Converse."
  },
  {
    num: 20,
    prompt: "Use the picture to the right to find the value of <i>x</i>.",
    diagramId: "mc20",
    choices: [
      { letter: "a", html: "<i>x</i> = 32" },
      { letter: "b", html: "<i>x</i> = 28" },
      { letter: "c", html: "No Solution" },
      { letter: "d", html: "<i>x</i> = 16" }
    ],
    answer: ["d"],
    explanation: "Because p ∥ q, 114° and (3x + 18)° are consecutive interior angles: 114 + 3x + 18 = 180 → 3x + 132 = 180 → 3x = 48 → x = 16."
  },
  {
    num: 21,
    prompt: `In the picture to the right, can you determine <i>m</i> ${sym.para} <i>n</i> using the given markings?`,
    diagramId: "mc21",
    choices: [
      { letter: "a", html: "Yes, because transversal <i>a</i> forms congruent corresponding right angles with both <i>m</i> and <i>n</i>." },
      { letter: "b", html: "Yes, because lines <i>m</i> and <i>n</i> intersect line <i>c</i>." },
      { letter: "c", html: "No, the angles marked are not on the same transversal." },
      { letter: "d", html: "No, consecutive interior angles are not congruent." }
    ],
    answer: ["a"],
    explanation: "Both m and n are perpendicular to the same transversal a, giving congruent corresponding 90° angles and proving m ∥ n."
  },
  {
    num: 22,
    prompt: `Find <i>m</i>${sym.ang}<i>A</i>.`,
    diagramId: "mc22",
    choices: [
      { letter: "a", html: "48&deg;" },
      { letter: "b", html: "66&deg;" },
      { letter: "c", html: "84&deg;" },
      { letter: "d", html: "132&deg;" }
    ],
    answer: ["b"],
    explanation: "Since AB ≅ BC, base angles ∠A and ∠C are equal: 2(m∠A) + 48° = 180° → 2(m∠A) = 132° → m∠A = 66°."
  },
  {
    num: 23,
    prompt: "What is the most specific classification for the triangle below?",
    diagramId: "mc23",
    choices: [
      { letter: "a", html: "Acute and Isosceles" },
      { letter: "b", html: "Obtuse and Scalene" },
      { letter: "c", html: "Obtuse and Isosceles" },
      { letter: "d", html: "Right and Isosceles" }
    ],
    answer: ["c"],
    explanation: "The triangle has one angle greater than 90° (110°, Obtuse) and two congruent sides marked (Isosceles)."
  },
  {
    num: 24,
    prompt: "Which of the following sets of three angle measures <strong>CAN</strong> form a triangle?",
    choices: [
      { letter: "a", html: "41&deg;, 58&deg;, 71&deg;" },
      { letter: "b", html: "29&deg;, 67&deg;, 94&deg;" },
      { letter: "c", html: "38&deg;, 57&deg;, 85&deg;" },
      { letter: "d", html: "50&deg;, 62&deg;, 78&deg;" }
    ],
    answer: ["c"],
    explanation: "A triangle's interior angles must sum to 180°: 38° + 57° + 85° = 180°."
  },
  {
    num: 25,
    prompt: "Given the following triangle, classify it by its angles.",
    diagramId: "mc25",
    choices: [
      { letter: "a", html: "Obtuse Triangle" },
      { letter: "b", html: "Acute Triangle" },
      { letter: "c", html: "Right Triangle" },
      { letter: "d", html: "Equiangular Triangle" }
    ],
    answer: ["a"],
    explanation: "Check c² vs a² + b²: 9² = 81 and 5² + 7² = 25 + 49 = 74. Since 9² > 5² + 7², the triangle is obtuse."
  },
  {
    num: 26,
    prompt: `Find <i>x</i>. Then, find the measure of the <strong>smallest</strong> angle in ${sym.tri}<i>KLM</i>.`,
    diagramId: "mc26",
    choices: [
      { letter: "a", html: "20&deg;" },
      { letter: "b", html: "53&deg;" },
      { letter: "c", html: "52&deg;" },
      { letter: "d", html: "75&deg;" }
    ],
    answer: ["c"],
    explanation: "(3x − 7) + (2x + 12) + (4x − 5) = 180 → 9x = 180 → x = 20. The three angles are 53°, 52°, and 75°; the smallest is 52°."
  },
  {
    num: 27,
    prompt: "Solve for <i>x</i>.",
    diagramId: "mc27",
    choices: [
      { letter: "a", html: "<i>x</i> = 45&deg;" },
      { letter: "b", html: "<i>x</i> = 23&deg;" },
      { letter: "c", html: "<i>x</i> = 101&deg;" },
      { letter: "d", html: "<i>x</i> = 135&deg;" }
    ],
    answer: ["d"],
    explanation: "By the Exterior Angle Theorem, x = 56° + 79° = 135°."
  },
  {
    num: 28,
    prompt: `Find the measure of <i>x</i>, given <i>k</i> ${sym.para} <i>l</i> and <i>m</i> ${sym.para} <i>n</i>.`,
    diagramId: "mc28",
    choices: [
      { letter: "a", html: "62&deg;" },
      { letter: "b", html: "118&deg;" },
      { letter: "c", html: "28&deg;" },
      { letter: "d", html: "None of the above." }
    ],
    answer: ["a"],
    explanation: "Because k ∥ l, 118° and x° are consecutive interior angles along transversal m, so x + 118 = 180 → x = 62°."
  },
  {
    num: 29,
    prompt: "What transformation occurred in the picture to the right?",
    diagramId: "mc29",
    choices: [
      { letter: "a", html: "Reflection" },
      { letter: "b", html: "Rotation" },
      { letter: "c", html: "Translation" },
      { letter: "d", html: "Dilation" }
    ],
    answer: ["c"],
    explanation: "Figure B has the exact same size and orientation as Figure A, shifted right and down (a translation)."
  },
  {
    num: 30,
    prompt: `${sym.tri}<i>ABC</i> has coordinates <i>A</i>(&minus;4, 6), <i>B</i>(0, &minus;2), and <i>C</i>(8, &minus;6). What are the coordinates of <i>C&prime;</i> after a dilation with a scale factor of ${sym.frac("3", "4")}?`,
    choices: [
      { letter: "a", html: `(&minus;3, ${sym.frac("9", "2")})` },
      { letter: "b", html: `(6, &minus;${sym.frac("9", "2")})` },
      { letter: "c", html: `(0, &minus;${sym.frac("3", "2")})` },
      { letter: "d", html: `(${sym.frac("32", "3")}, &minus;8)` },
      { letter: "e", html: "None of the above." }
    ],
    answer: ["b"],
    explanation: "Multiply C(8, −6) by 3/4: (8 · 3/4, −6 · 3/4) = (6, −9/2)."
  },
  {
    num: 31,
    prompt: "What rule correctly represents the transformation from Figure A to Figure B?",
    diagramId: "mc31",
    choices: [
      { letter: "a", html: `(<i>x</i>, <i>y</i>) &rarr; (<i>x</i>, &minus;<i>y</i>) &rarr; (${sym.frac("1", "2")}<i>x</i>, ${sym.frac("1", "2")}<i>y</i>)` },
      { letter: "b", html: `(<i>x</i>, <i>y</i>) &rarr; (${sym.frac("1", "2")}<i>x</i>, ${sym.frac("1", "2")}<i>y</i>) &rarr; (<i>x</i>, <i>y</i> + 8)` },
      { letter: "c", html: `(<i>x</i>, <i>y</i>) &rarr; (&minus;<i>x</i>, &minus;<i>y</i>) &rarr; (${sym.frac("1", "2")}<i>x</i>, ${sym.frac("1", "2")}<i>y</i>)` },
      { letter: "d", html: `(<i>x</i>, <i>y</i>) &rarr; (<i>x</i>, <i>y</i> + 8) &rarr; (${sym.frac("1", "2")}<i>x</i>, ${sym.frac("1", "2")}<i>y</i>)` },
      { letter: "e", html: "None of the above" }
    ],
    answer: ["d"],
    explanation: "Translating Figure A up 8 units maps (−6, −2), (−2, −2), (−2, −6), (−6, −4) to (−6, 6), (−2, 6), (−2, 2), (−6, 4); dilating by 1/2 yields (−3, 3), (−1, 3), (−1, 1), (−3, 2) = Figure B."
  },
  {
    num: 32,
    prompt: "The point <i>C</i>(&minus;9, &minus;14) is reflected over the <i>x</i>-axis. What are the coordinates of <i>C&prime;</i>?",
    choices: [
      { letter: "a", html: "(9, &minus;14)" },
      { letter: "b", html: "(9, 14)" },
      { letter: "c", html: "(&minus;9, 14)" },
      { letter: "d", html: "(&minus;14, &minus;9)" }
    ],
    answer: ["c"],
    explanation: "Reflecting across the x-axis negates the y-coordinate: (−9, −14) → (−9, 14)."
  },
  {
    num: 33,
    prompt: "Given the rotation at the right, find the value of <i>x</i> and <i>y</i>.",
    diagramId: "mc33",
    choices: [
      { letter: "a", html: "<i>x</i> = 3.4, <i>y</i> = 14" },
      { letter: "b", html: "<i>x</i> = 3.4, <i>y</i> = 31" },
      { letter: "c", html: "<i>x</i> = 3.0, <i>y</i> = 31" },
      { letter: "d", html: "<i>x</i> = 3.0, <i>y</i> = 14" }
    ],
    answer: ["b"],
    explanation: "Matching corresponding parts of the congruent rotated triangles: hypotenuse 4x = 13.6 → x = 3.4, and angle between short leg (6.4) and hypotenuse is 2y = 62 → y = 31."
  },
  {
    num: 34,
    multiSelect: true,
    prompt: "Which sequences of transformations will map Figure A onto Figure B? <strong>Choose all that apply.</strong>",
    diagramId: "mc34",
    choices: [
      { letter: "a", html: `Translate Figure A to the left 8 units, and then dilate that result with a scale factor of ${sym.frac("1", "2")} centered at the origin.` },
      { letter: "b", html: `Reflect Figure A over the <i>y</i>-axis, and then dilate that result with a scale factor of ${sym.frac("1", "2")} centered at the origin.` },
      { letter: "c", html: `Rotate Figure A 180&deg; about the origin, and then dilate that result with a scale factor of ${sym.frac("1", "2")} centered at the origin.` },
      { letter: "d", html: `Dilate Figure A with a scale factor of ${sym.frac("1", "2")} centered at the origin, and then translate that result to the left 4 units.` }
    ],
    answer: ["a", "d"],
    explanation: "Both (a) (x − 8, y) → (½(x − 8), ½y) = (½x − 4, ½y) and (d) (½x, ½y) → (½x − 4, ½y) map Figure A onto Figure B."
  },
  {
    num: 35,
    prompt: "Choose the congruence statement for the triangles below.",
    diagramId: "mc35",
    choices: [
      { letter: "a", html: `${sym.tri}<i>JKL</i> ${sym.cong} ${sym.tri}<i>RST</i>` },
      { letter: "b", html: `${sym.tri}<i>JKL</i> ${sym.cong} ${sym.tri}<i>TSR</i>` },
      { letter: "c", html: `${sym.tri}<i>JKL</i> ${sym.cong} ${sym.tri}<i>TRS</i>` },
      { letter: "d", html: `${sym.tri}<i>JKL</i> ${sym.cong} ${sym.tri}<i>SRT</i>` }
    ],
    answer: ["c"],
    explanation: "Matching corresponding vertices by angle measures and side ticks gives J ↔ T (34°), K ↔ R (92°), and L ↔ S (54°), so △JKL ≅ △TRS."
  },
  {
    num: 36,
    prompt: "Which congruence property would be used to prove the two triangles below are congruent?",
    givenInline: `<strong>Given:</strong> ${sym.ang}<i>A</i> and ${sym.ang}<i>C</i> are right angles, and ${sym.seg("AB")} ${sym.cong} ${sym.seg("CD")}<br><strong>Prove:</strong> ${sym.tri}<i>ABD</i> ${sym.cong} ${sym.tri}<i>CDB</i>`,
    diagramId: "mc36",
    choices: [
      { letter: "a", html: "SSS Congruence Property" },
      { letter: "b", html: "SAS Congruence Property" },
      { letter: "c", html: "AAS Congruence Property" },
      { letter: "d", html: "ASA Congruence Property" },
      { letter: "e", html: "HL Congruence Property" }
    ],
    answer: ["e"],
    explanation: "With right angles at A and C, shared hypotenuse BD ≅ DB (Reflexive), and congruent legs AB ≅ CD, the triangles are congruent by HL."
  },
  {
    num: 37,
    prompt: "Refer to the picture below. To prove the triangles are congruent, you would first state the givens and then use the ________ to show the third pair of sides is congruent.",
    givenInline: `<strong>Given:</strong> ${sym.seg("PQ")} ${sym.cong} ${sym.seg("RQ")} and ${sym.seg("PS")} ${sym.cong} ${sym.seg("RS")}`,
    diagramId: "mc37",
    choices: [
      { letter: "a", html: "Reflexive Property" },
      { letter: "b", html: "Alternate Interior Angles Theorem" },
      { letter: "c", html: "Vertical Angles Property" },
      { letter: "d", html: "Definition of Segment Bisector" },
      { letter: "e", html: "Definition of Angle Bisector" }
    ],
    answer: ["a"],
    explanation: "Both triangles share side QS, so QS ≅ QS by the Reflexive Property (allowing SSS)."
  },
  {
    num: 38,
    prompt: "Choose the answer option that correctly fills in the blank: <i>BC</i> ____ <i>YZ</i>.",
    diagramId: "mc38",
    choices: [
      { letter: "a", html: "&lt;" },
      { letter: "b", html: "&gt;" },
      { letter: "c", html: sym.cong },
      { letter: "d", html: "None of the Above" }
    ],
    answer: ["b"],
    explanation: "Because AB ≅ XY and AC ≅ XZ while m∠A (108°) > m∠X (41°), the Hinge Theorem gives BC > YZ."
  },
  {
    num: 39,
    prompt: "Find <i>DC</i>.",
    diagramId: "mc39",
    choices: [
      { letter: "a", html: "<i>DC</i> = 34" },
      { letter: "b", html: "<i>DC</i> = 24" },
      { letter: "c", html: "<i>DC</i> = 6" },
      { letter: "d", html: "<i>DC</i> = 12" }
    ],
    answer: ["d"],
    explanation: "Because D lies on the angle bisector of ∠ABC (two 34° angles) with DA ⊥ BA and DC ⊥ BC, the Angle Bisector Theorem gives DC = DA = 12."
  }
];

// -------------------- PART III: CHALLENGE QUESTIONS (#1–6) --------------------

const CHALLENGE_QUESTIONS = [
  {
    id: "ch1",
    num: 1,
    type: "dual-coords",
    prompt: "Point <i>M</i>(&minus;1, 1) is the midpoint of " + sym.seg("AB") + ", and point <i>A</i> has coordinates (&minus;4, 5). Point <i>C</i> lies on the <i>x</i>-axis with a positive <i>x</i>-coordinate such that <i>BC</i> = 5. Find the coordinates of <i>B</i> and <i>C</i>.",
    fields: [
      { key: "B", label: "B", expected: [2, -3] },
      { key: "C", label: "C", expected: [6, 0] }
    ],
    answerDisplay: "B = (2, -3), C = (6, 0)",
    explanation: "Reverse the Midpoint Formula: B = (2(−1) − (−4), 2(1) − 5) = (2, −3). Since C(x, 0) has BC = 5, √[(x − 2)² + (0 − (−3))²] = 5 → (x − 2)² + 9 = 25 → (x − 2)² = 16 → x − 2 = ±4. Since x > 0, x = 6 (rejecting x = −2), so C = (6, 0)."
  },
  {
    id: "ch2",
    num: 2,
    type: "number",
    prompt: `In the diagram to the right, <i>p</i> ${sym.para} <i>q</i>. Use an auxiliary line parallel to <i>p</i> and <i>q</i> through the vertex to find the value of <i>x</i>.`,
    diagramId: "ch2",
    blankLabel: "x",
    answerDisplay: "24",
    answerNumber: 24,
    explanation: "Drawing a horizontal auxiliary line through the vertex splits the 116° angle into two alternate interior angles equal to (2x + 8)° and (3x − 12)°. Thus (2x + 8) + (3x − 12) = 116 → 5x − 4 = 116 → 5x = 120 → x = 24."
  },
  {
    id: "ch3",
    num: 3,
    type: "mc",
    prompt: `In the figure to the right, ${sym.seg("AB")} ${sym.cong} ${sym.seg("AC")} and ${sym.seg("AD")} bisects ${sym.ang}<i>BAC</i>. If <i>m</i>${sym.ang}<i>B</i> = (3<i>x</i> + 12)&deg; and <i>m</i>${sym.ang}<i>DAC</i> = (2<i>x</i> &minus; 12)&deg;, find <i>m</i>${sym.ang}<i>BAC</i>.`,
    diagramId: "ch3",
    choices: [
      { letter: "a", html: "18&deg;" },
      { letter: "b", html: "24&deg;" },
      { letter: "c", html: "48&deg;" },
      { letter: "d", html: "66&deg;" }
    ],
    answer: ["c"],
    explanation: "Since AB ≅ AC, m∠C = m∠B = (3x + 12)°. Because AD bisects ∠BAC, m∠BAC = 2(2x − 12)° = (4x − 24)°. Summing angles in △ABC: (3x + 12) + (3x + 12) + (4x − 24) = 180 → 10x = 180 → x = 18, so m∠BAC = 4(18) − 24 = 48°."
  },
  {
    id: "ch4",
    num: 4,
    type: "coords",
    prompt: "Point <i>P</i>(<i>a</i>, <i>b</i>) is rotated 90&deg; counterclockwise about the origin, then reflected over the <i>x</i>-axis, and finally translated right 4 units and down 3 units to produce <i>P&prime;&prime;</i>(1, &minus;9). What were the original coordinates of <i>P</i>(<i>a</i>, <i>b</i>)?",
    blankLabel: "Original P",
    answerDisplay: "(6, 3)",
    answerCoords: [6, 3],
    explanation: "Forward rule: (a, b) → (−b, a) [90° CCW] → (−b, −a) [reflect over x-axis] → (−b + 4, −a − 3) [right 4, down 3]. Setting (−b + 4, −a − 3) = (1, −9) gives −b = −3 → b = 3 and −a = −6 → a = 6, so P = (6, 3)."
  },
  {
    id: "ch5",
    num: 5,
    type: "mc",
    prompt: "Two sides of a triangle have lengths 11 cm and 19 cm. If the third side has an integer length <i>s</i> and the triangle is <strong>obtuse</strong> with 19 cm as the strictly longest side (<i>s</i> &lt; 19), how many possible integer values are there for <i>s</i>?",
    choices: [
      { letter: "a", html: "5" },
      { letter: "b", html: "7" },
      { letter: "c", html: "10" },
      { letter: "d", html: "11" }
    ],
    answer: ["b"],
    explanation: "By the Triangle Inequality, s + 11 > 19 → s > 8 (so s ≥ 9). For the triangle to be obtuse with longest side 19, s² + 11² < 19² → s² + 121 < 361 → s² < 240, so s ≤ 15 (since 15² = 225 < 240 < 256 = 16²). The valid integers are 9, 10, 11, 12, 13, 14, and 15 (7 values)."
  },
  {
    id: "ch6",
    num: 6,
    type: "proof",
    prompt: "Complete the multi-step proof below using the word bank. <strong>You must use the Vertical Angles Congruence Theorem as one of your reasons.</strong>",
    wordBankCols: 5,
    wordBank: [
      "Given", "Reflexive Property", "Vertical Angles Congruence Theorem", "Alternate Interior Angles Theorem", "Corresponding Angles Theorem",
      "Definition of Midpoint", "SSS", "SAS", "ASA", "AAS"
    ],
    givenHtml: `${sym.seg("AB")} ${sym.para} ${sym.seg("DC")},<br><i>E</i> is the midpoint of ${sym.seg("AD")}`,
    proveHtml: `${sym.tri}<i>ABE</i> ${sym.cong} ${sym.tri}<i>DCE</i>`,
    diagramId: "ch6",
    numRows: 6,
    answerRows: [
      { statement: "AB ∥ DC", reason: "Given" },
      { statement: "∠A ≅ ∠D", reason: "Alternate Interior Angles Theorem" },
      { statement: "E is the midpoint of AD", reason: "Given" },
      { statement: "AE ≅ DE", reason: "Definition of Midpoint" },
      { statement: "∠AEB ≅ ∠DEC", reason: "Vertical Angles Congruence Theorem" },
      { statement: "△ABE ≅ △DCE", reason: "ASA" }
    ],
    explanation: "Using AB ∥ DC gives ∠A ≅ ∠D (Alternate Interior Angles Theorem). Using E as midpoint of AD gives AE ≅ DE (Definition of Midpoint). Vertical angles give ∠AEB ≅ ∠DEC, proving △ABE ≅ △DCE by ASA."
  }
];

return { createCoordGridSvg, sym, getDiagramSvg, FREE_RESPONSE, MULTIPLE_CHOICE, CHALLENGE_QUESTIONS };
});
