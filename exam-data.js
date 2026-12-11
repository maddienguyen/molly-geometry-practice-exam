// Geometry Semester 1 Practice Exam — Form B
// Single source of truth for questions, SVG geometric diagrams, and verified answer key.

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

  const clipId = `clip-grid-${nextClipUid++}`;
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
    // Line given by slope m and intercept b, or two points, clipped to [min, max]
    const pts = [];
    if (ln.a !== undefined && ln.b !== undefined && ln.c !== undefined) {
      // ax + by = c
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

// Helper for reusable geometric HTML math symbols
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

// -------------------- CUSTOM VECTOR DIAGRAMS --------------------

function getDiagramSvg(id) {
  switch (id) {
    case "fr4": // Parallel lines p || q with transversal t, angles 1..8
      return `<svg viewBox="0 0 210 155" width="205" height="150" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-b4" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#2563eb"/>
          </marker>
        </defs>
        <line x1="20" y1="52" x2="180" y2="52" stroke="#2563eb" stroke-width="1.8" marker-start="url(#arr-b4)" marker-end="url(#arr-b4)"/>
        <line x1="20" y1="112" x2="180" y2="112" stroke="#2563eb" stroke-width="1.8" marker-start="url(#arr-b4)" marker-end="url(#arr-b4)"/>
        <line x1="65" y1="145" x2="135" y2="12" stroke="#2563eb" stroke-width="1.8" marker-start="url(#arr-b4)" marker-end="url(#arr-b4)"/>
        <text x="186" y="55" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#1e3a8a">p</text>
        <text x="186" y="115" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#1e3a8a">q</text>
        <text x="140" y="16" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#1e3a8a">t</text>
        <!-- Intersection 1 at (113.9, 52), Intersection 2 at (82.3, 112) -->
        <text x="98" y="45" font-size="12" font-family="Georgia, serif" fill="#0f172a">1</text>
        <text x="123" y="45" font-size="12" font-family="Georgia, serif" fill="#0f172a">2</text>
        <text x="94" y="66" font-size="12" font-family="Georgia, serif" fill="#0f172a">3</text>
        <text x="118" y="66" font-size="12" font-family="Georgia, serif" fill="#0f172a">4</text>
        <text x="67" y="105" font-size="12" font-family="Georgia, serif" fill="#0f172a">5</text>
        <text x="92" y="105" font-size="12" font-family="Georgia, serif" fill="#0f172a">6</text>
        <text x="62" y="126" font-size="12" font-family="Georgia, serif" fill="#0f172a">7</text>
        <text x="87" y="126" font-size="12" font-family="Georgia, serif" fill="#0f172a">8</text>
      </svg>`;

    case "fr5": // Triangle JKL with angles J=64, L=48 (not to scale)
      return `<svg viewBox="0 0 210 155" width="205" height="150" xmlns="http://www.w3.org/2000/svg">
        <polygon points="105,22 36,130 174,130" fill="none" stroke="#0f766e" stroke-width="2" stroke-linejoin="round"/>
        <text x="102" y="15" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#0f172a">K</text>
        <text x="23" y="138" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#0f172a">J</text>
        <text x="179" y="138" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#0f172a">L</text>
        <text x="51" y="123" font-size="11.5" font-family="Georgia, serif" fill="#0f172a">64&deg;</text>
        <text x="142" y="123" font-size="11.5" font-family="Georgia, serif" fill="#0f172a">48&deg;</text>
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
          { x: 4, y: -7, fill: "#64748b", label: "Start (4,-7)", labelOffset: [-34, -8] },
          { x: 4, y: 7, fill: "#2563eb", label: "(4,7)", labelOffset: [5, -6] },
          { x: -2, y: 7, fill: "#16a34a", label: "Final (-2,7)", labelOffset: [-54, -7] }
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
            vertices: [[1, -2], [5, -1], [4, -5]],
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
            vertices: [[1, -2], [5, -1], [4, -5]],
            fill: "rgba(100, 116, 139, 0.14)",
            stroke: "#64748b",
            showDots: true,
            dash: "3,3"
          },
          {
            vertices: [[2, 1], [1, 5], [5, 4]],
            fill: "rgba(22, 163, 74, 0.2)",
            stroke: "#16a34a",
            showDots: true,
            labels: ["(2,1)", "(1,5)", "(5,4)"],
            labelOffsets: [[6, 11], [6, -5], [6, 3]]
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
            vertices: [[-2, 1], [3, -1], [-1, -3]],
            fill: "rgba(37, 99, 235, 0.18)",
            stroke: "#2563eb",
            showDots: true,
            labels: ["D", "E", "F"],
            labelOffsets: [[-12, -5], [5, 11], [-13, 10]]
          },
          {
            vertices: [[-6, 3], [9, -3], [-3, -9]],
            fill: "rgba(22, 163, 74, 0.16)",
            stroke: "#16a34a",
            showDots: true,
            labels: ["D'", "E'", "F'"],
            labelOffsets: [[6, -6], [-19, 13], [7, 4]]
          }
        ]
      });

    case "fr9a": // Two separate right triangles: leg 12 ft, hyp 15 ft
      return `<svg viewBox="0 0 210 105" width="205" height="100" xmlns="http://www.w3.org/2000/svg">
        <polygon points="30,18 30,86 84,86" fill="none" stroke="#0f766e" stroke-width="1.8" stroke-linejoin="round"/>
        <polyline points="30,76 40,76 40,86" fill="none" stroke="#0f766e" stroke-width="1.4"/>
        <text x="2" y="56" font-size="10.5" font-family="Georgia, serif" fill="#0f172a">12 ft</text>
        <text x="61" y="47" font-size="10.5" font-family="Georgia, serif" fill="#0f172a">15 ft</text>
        <polygon points="182,86 182,18 128,86" fill="none" stroke="#0f766e" stroke-width="1.8" stroke-linejoin="round"/>
        <polyline points="172,86 172,76 182,76" fill="none" stroke="#0f766e" stroke-width="1.4"/>
        <text x="186" y="56" font-size="10.5" font-family="Georgia, serif" fill="#0f172a">12 ft</text>
        <text x="128" y="47" font-size="10.5" font-family="Georgia, serif" fill="#0f172a">15 ft</text>
      </svg>`;

    case "fr9b": // Kite-like two triangles sharing vertical diagonal, two pairs of congruent sides, NO right angles
      return `<svg viewBox="0 0 210 105" width="205" height="100" xmlns="http://www.w3.org/2000/svg">
        <polygon points="105,12 46,60 105,94 164,60" fill="none" stroke="#0f766e" stroke-width="1.8" stroke-linejoin="round"/>
        <line x1="105" y1="12" x2="105" y2="94" stroke="#0f766e" stroke-width="1.6"/>
        <!-- 1 tick on upper left & upper right -->
        <line x1="72" y1="32" x2="79" y2="40" stroke="#0f766e" stroke-width="1.6"/>
        <line x1="138" y1="32" x2="131" y2="40" stroke="#0f766e" stroke-width="1.6"/>
        <!-- 2 ticks on lower left & lower right -->
        <line x1="71" y1="71" x2="76" y2="80" stroke="#0f766e" stroke-width="1.5"/>
        <line x1="76" y1="74" x2="81" y2="83" stroke="#0f766e" stroke-width="1.5"/>
        <line x1="139" y1="71" x2="134" y2="80" stroke="#0f766e" stroke-width="1.5"/>
        <line x1="134" y1="74" x2="129" y2="83" stroke="#0f766e" stroke-width="1.5"/>
      </svg>`;

    case "fr9c": // Rectangle split by diagonal with two right angles & opposite sides congruent (HL!)
      return `<svg viewBox="0 0 210 105" width="205" height="100" xmlns="http://www.w3.org/2000/svg">
        <rect x="42" y="20" width="126" height="66" fill="none" stroke="#0f766e" stroke-width="1.8"/>
        <line x1="42" y1="20" x2="168" y2="86" stroke="#0f766e" stroke-width="1.8"/>
        <!-- Right angle bottom-left and top-right -->
        <polyline points="42,76 52,76 52,86" fill="none" stroke="#0f766e" stroke-width="1.4"/>
        <polyline points="158,20 158,30 168,30" fill="none" stroke="#0f766e" stroke-width="1.4"/>
        <!-- 1 tick on left and right vertical legs -->
        <line x1="37" y1="53" x2="47" y2="53" stroke="#0f766e" stroke-width="1.6"/>
        <line x1="163" y1="53" x2="173" y2="53" stroke="#0f766e" stroke-width="1.6"/>
      </svg>`;

    case "fr9d": // Two right triangles with BOTH legs marked congruent (1 tick, 2 ticks), hypotenuse unmarked
      return `<svg viewBox="0 0 210 105" width="205" height="100" xmlns="http://www.w3.org/2000/svg">
        <polygon points="28,22 28,84 94,84" fill="none" stroke="#0f766e" stroke-width="1.8" stroke-linejoin="round"/>
        <polyline points="28,74 38,74 38,84" fill="none" stroke="#0f766e" stroke-width="1.4"/>
        <line x1="23" y1="50" x2="33" y2="50" stroke="#0f766e" stroke-width="1.6"/>
        <line x1="59" y1="79" x2="59" y2="89" stroke="#0f766e" stroke-width="1.6"/>
        <line x1="65" y1="79" x2="65" y2="89" stroke="#0f766e" stroke-width="1.6"/>

        <polygon points="182,84 182,22 116,84" fill="none" stroke="#0f766e" stroke-width="1.8" stroke-linejoin="round"/>
        <polyline points="172,84 172,74 182,74" fill="none" stroke="#0f766e" stroke-width="1.4"/>
        <line x1="177" y1="50" x2="187" y2="50" stroke="#0f766e" stroke-width="1.6"/>
        <line x1="144" y1="79" x2="144" y2="89" stroke="#0f766e" stroke-width="1.6"/>
        <line x1="150" y1="79" x2="150" y2="89" stroke="#0f766e" stroke-width="1.6"/>
      </svg>`;

    case "fr10": // Kite/shared-side triangles MNP and QNP sharing NP
      return `<svg viewBox="0 0 200 140" width="195" height="136" xmlns="http://www.w3.org/2000/svg">
        <polygon points="40,70 110,20 165,70 110,120" fill="none" stroke="#0f766e" stroke-width="1.9" stroke-linejoin="round"/>
        <line x1="40" y1="70" x2="165" y2="70" stroke="#0f766e" stroke-width="1.8"/>
        <text x="106" y="14" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#0f172a">M</text>
        <text x="106" y="135" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#0f172a">Q</text>
        <text x="24" y="74" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#0f172a">N</text>
        <text x="171" y="74" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#0f172a">P</text>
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
          { a: 2, b: -6, c: 12, stroke: "#2563eb", label: "2x-6y=12", labelPos: [-9.3, -7.2] },
          { a: 3, b: 1, c: 4, stroke: "#dc2626", label: "y=-3x+4", labelPos: [1.5, 6.5] }
        ],
        points: [
          { x: 0, y: -2, fill: "#2563eb", r: 3.2 },
          { x: 6, y: 0, fill: "#2563eb", r: 3.2 },
          { x: 0, y: 4, fill: "#dc2626", r: 3.2 },
          { x: 1, y: 1, fill: "#dc2626", r: 3.2 }
        ]
      });

    case "mc1": // Line segment MN
      return `<svg viewBox="0 0 185 55" width="175" height="52" xmlns="http://www.w3.org/2000/svg">
        <line x1="30" y1="36" x2="155" y2="20" stroke="#0f766e" stroke-width="2.2"/>
        <circle cx="30" cy="36" r="3.6" fill="#0f766e"/>
        <circle cx="155" cy="20" r="3.6" fill="#0f766e"/>
        <text x="25" y="25" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#0f172a">M</text>
        <text x="150" y="13" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#0f172a">N</text>
      </svg>`;

    case "mc2": // Ray KJ starting at K on the right, arrow past J on the left
      return `<svg viewBox="0 0 185 55" width="175" height="52" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-mc2" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#0f766e"/>
          </marker>
        </defs>
        <line x1="150" y1="32" x2="25" y2="32" stroke="#0f766e" stroke-width="2.2" marker-end="url(#arr-mc2)"/>
        <circle cx="150" cy="32" r="3.6" fill="#0f766e"/>
        <circle cx="65" cy="32" r="3.6" fill="#0f766e"/>
        <text x="61" y="21" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#0f172a">J</text>
        <text x="146" y="21" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#0f172a">K</text>
      </svg>`;

    case "mc3": // Plane P with M, line RS containing T, line UV piercing plane at T
      return `<svg viewBox="0 0 215 165" width="195" height="150" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-mc3" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#0f766e"/>
          </marker>
        </defs>
        <polygon points="48,54 192,54 166,120 22,120" fill="#f8fafc" stroke="#0f766e" stroke-width="1.8"/>
        <text x="172" y="69" font-size="12" font-style="italic" font-family="Georgia, serif" fill="#0f172a">P</text>
        <!-- Point M in plane P -->
        <circle cx="72" cy="74" r="2.6" fill="#0f172a"/>
        <text x="56" y="78" font-size="11.5" font-style="italic" font-family="Georgia, serif" fill="#0f172a">M</text>
        <!-- Line RS in plane P passing through T(132, 98) -->
        <line x1="42" y1="98" x2="165" y2="98" stroke="#0f766e" stroke-width="1.7" marker-start="url(#arr-mc3)" marker-end="url(#arr-mc3)"/>
        <circle cx="64" cy="98" r="2.6" fill="#0f172a"/>
        <text x="60" y="112" font-size="11.5" font-style="italic" font-family="Georgia, serif" fill="#0f172a">R</text>
        <circle cx="102" cy="98" r="2.6" fill="#0f172a"/>
        <text x="98" y="112" font-size="11.5" font-style="italic" font-family="Georgia, serif" fill="#0f172a">S</text>
        <circle cx="132" cy="98" r="2.6" fill="#0f172a"/>
        <text x="120" y="92" font-size="11.5" font-style="italic" font-family="Georgia, serif" fill="#0f172a">T</text>
        <!-- Vertical line UV piercing plane P at T(132,98) -->
        <line x1="132" y1="98" x2="132" y2="12" stroke="#0f766e" stroke-width="1.7" marker-end="url(#arr-mc3)"/>
        <line x1="132" y1="98" x2="132" y2="120" stroke="#0f766e" stroke-width="1.5" stroke-dasharray="3,3"/>
        <line x1="132" y1="120" x2="132" y2="152" stroke="#0f766e" stroke-width="1.7" marker-end="url(#arr-mc3)"/>
        <circle cx="132" cy="30" r="2.6" fill="#0f172a"/>
        <text x="119" y="34" font-size="11.5" font-style="italic" font-family="Georgia, serif" fill="#0f172a">U</text>
        <circle cx="132" cy="138" r="2.6" fill="#0f172a"/>
        <text x="119" y="142" font-size="11.5" font-style="italic" font-family="Georgia, serif" fill="#0f172a">V</text>
      </svg>`;

    case "mc4": // Segment P - Q - R
      return `<svg viewBox="0 0 280 42" width="265" height="40" xmlns="http://www.w3.org/2000/svg">
        <line x1="20" y1="26" x2="260" y2="26" stroke="#0f766e" stroke-width="2"/>
        <circle cx="20" cy="26" r="3" fill="#0f766e"/>
        <circle cx="110" cy="26" r="3" fill="#0f766e"/>
        <circle cx="260" cy="26" r="3" fill="#0f766e"/>
        <text x="16" y="16" font-size="11.5" font-style="italic" font-family="Georgia, serif" fill="#0f172a">P</text>
        <text x="106" y="16" font-size="11.5" font-style="italic" font-family="Georgia, serif" fill="#0f172a">Q</text>
        <text x="256" y="16" font-size="11.5" font-style="italic" font-family="Georgia, serif" fill="#0f172a">R</text>
      </svg>`;

    case "mc6": // Angle PQS split by ray QR into 1 and 2
      return `<svg viewBox="0 0 155 125" width="145" height="118" xmlns="http://www.w3.org/2000/svg">
        <line x1="28" y1="102" x2="22" y2="20" stroke="#0f766e" stroke-width="2"/>
        <line x1="28" y1="102" x2="128" y2="102" stroke="#0f766e" stroke-width="2"/>
        <line x1="28" y1="102" x2="118" y2="56" stroke="#0f766e" stroke-width="2"/>
        <circle cx="22" cy="20" r="2.6" fill="#0f766e"/>
        <circle cx="28" cy="102" r="2.6" fill="#0f766e"/>
        <circle cx="128" cy="102" r="2.6" fill="#0f766e"/>
        <circle cx="118" cy="56" r="2.6" fill="#0f766e"/>
        <text x="10" y="18" font-size="11.5" font-style="italic" font-family="Georgia, serif" fill="#0f172a">P</text>
        <text x="15" y="114" font-size="11.5" font-style="italic" font-family="Georgia, serif" fill="#0f172a">Q</text>
        <text x="124" y="56" font-size="11.5" font-style="italic" font-family="Georgia, serif" fill="#0f172a">R</text>
        <text x="134" y="106" font-size="11.5" font-style="italic" font-family="Georgia, serif" fill="#0f172a">S</text>
        <text x="43" y="72" font-size="11" font-family="Georgia, serif" fill="#0f172a">1</text>
        <text x="64" y="96" font-size="11" font-family="Georgia, serif" fill="#0f172a">2</text>
      </svg>`;

    case "mc7": { // Growth pattern of small squares: Fig 1 (6), Fig 2 (6+5=11), Fig 3 (6+5+4=15)
      const sq = (x, y) => `<rect x="${x}" y="${y}" width="11" height="11" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.3"/>`;
      let out = `<svg viewBox="0 0 360 72" width="350" height="70" xmlns="http://www.w3.org/2000/svg">`;
      // Fig 1: 6 squares
      for (let c = 0; c < 6; c++) out += sq(14 + c * 11, 36);
      out += `<text x="47" y="63" font-size="10.5" font-family="Arial, sans-serif" fill="#0f172a" text-anchor="middle">Figure 1</text>`;
      // Fig 2: 6 bottom + 5 top
      for (let c = 0; c < 6; c++) out += sq(122 + c * 11, 36);
      for (let c = 0; c < 5; c++) out += sq(122 + c * 11, 25);
      out += `<text x="155" y="63" font-size="10.5" font-family="Arial, sans-serif" fill="#0f172a" text-anchor="middle">Figure 2</text>`;
      // Fig 3: 6 + 5 + 4
      for (let c = 0; c < 6; c++) out += sq(236 + c * 11, 36);
      for (let c = 0; c < 5; c++) out += sq(236 + c * 11, 25);
      for (let c = 0; c < 4; c++) out += sq(236 + c * 11, 14);
      out += `<text x="269" y="63" font-size="10.5" font-family="Arial, sans-serif" fill="#0f172a" text-anchor="middle">Figure 3</text>`;
      out += `</svg>`;
      return out;
    }

    case "mc11-15": // Two collinear segments A-B-C and D-E-F
      return `<svg viewBox="0 0 220 90" width="210" height="86" xmlns="http://www.w3.org/2000/svg">
        <line x1="25" y1="28" x2="195" y2="28" stroke="#0f766e" stroke-width="2"/>
        <circle cx="25" cy="28" r="3" fill="#0f766e"/><text x="21" y="18" font-size="11.5" font-style="italic" font-family="Georgia, serif">A</text>
        <circle cx="95" cy="28" r="3" fill="#0f766e"/><text x="91" y="18" font-size="11.5" font-style="italic" font-family="Georgia, serif">B</text>
        <circle cx="195" cy="28" r="3" fill="#0f766e"/><text x="191" y="18" font-size="11.5" font-style="italic" font-family="Georgia, serif">C</text>

        <line x1="25" y1="68" x2="195" y2="68" stroke="#0f766e" stroke-width="2"/>
        <circle cx="25" cy="68" r="3" fill="#0f766e"/><text x="21" y="58" font-size="11.5" font-style="italic" font-family="Georgia, serif">D</text>
        <circle cx="95" cy="68" r="3" fill="#0f766e"/><text x="91" y="58" font-size="11.5" font-style="italic" font-family="Georgia, serif">E</text>
        <circle cx="195" cy="68" r="3" fill="#0f766e"/><text x="191" y="58" font-size="11.5" font-style="italic" font-family="Georgia, serif">F</text>
      </svg>`;

    case "mc16-19": // Lines g and h cut by transversal t, angles 1..8
      return `<svg viewBox="0 0 215 165" width="200" height="155" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-b16" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#0f172a"/>
          </marker>
        </defs>
        <line x1="66" y1="18" x2="54" y2="148" stroke="#0f172a" stroke-width="1.8" marker-start="url(#arr-b16)" marker-end="url(#arr-b16)"/>
        <line x1="146" y1="18" x2="146" y2="148" stroke="#0f172a" stroke-width="1.8" marker-start="url(#arr-b16)" marker-end="url(#arr-b16)"/>
        <line x1="18" y1="52" x2="192" y2="116" stroke="#0f172a" stroke-width="1.8" marker-start="url(#arr-b16)" marker-end="url(#arr-b16)"/>
        <text x="64" y="12" font-size="12" font-style="italic" font-family="Georgia, serif">g</text>
        <text x="143" y="12" font-size="12" font-style="italic" font-family="Georgia, serif">h</text>
        <text x="195" y="122" font-size="12" font-style="italic" font-family="Georgia, serif">t</text>
        <!-- Intersection with g near (61.5, 68), with h at (146, 99) -->
        <text x="45" y="80" font-size="11.5" font-family="Georgia, serif">1</text>
        <text x="47" y="55" font-size="11.5" font-family="Georgia, serif">2</text>
        <text x="67" y="84" font-size="11.5" font-family="Georgia, serif">3</text>
        <text x="69" y="61" font-size="11.5" font-family="Georgia, serif">4</text>
        <text x="131" y="112" font-size="11.5" font-family="Georgia, serif">5</text>
        <text x="132" y="87" font-size="11.5" font-family="Georgia, serif">6</text>
        <text x="152" y="118" font-size="11.5" font-family="Georgia, serif">7</text>
        <text x="152" y="92" font-size="11.5" font-family="Georgia, serif">8</text>
      </svg>`;

    case "mc20": // Parallel lines u || v cut by transversal w, 68° and (4x-12)°
      return `<svg viewBox="0 0 220 140" width="210" height="134" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-mc20" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#0f766e"/>
          </marker>
        </defs>
        <!-- Parallel slanted lines u and v (slope ~68 deg) -->
        <line x1="48" y1="126" x2="96" y2="14" stroke="#0f766e" stroke-width="1.8" marker-start="url(#arr-mc20)" marker-end="url(#arr-mc20)"/>
        <line x1="114" y1="126" x2="162" y2="14" stroke="#0f766e" stroke-width="1.8" marker-start="url(#arr-mc20)" marker-end="url(#arr-mc20)"/>
        <!-- Parallel arrowheads -->
        <polyline points="80,41 87,35 88,44" fill="none" stroke="#0f766e" stroke-width="1.7"/>
        <polyline points="146,41 153,35 154,44" fill="none" stroke="#0f766e" stroke-width="1.7"/>
        <!-- Transversal w -->
        <line x1="14" y1="74" x2="206" y2="74" stroke="#0f766e" stroke-width="1.8" marker-start="url(#arr-mc20)" marker-end="url(#arr-mc20)"/>
        <text x="98" y="14" font-size="11.5" font-style="italic" font-family="Georgia, serif">u</text>
        <text x="165" y="14" font-size="11.5" font-style="italic" font-family="Georgia, serif">v</text>
        <text x="14" y="88" font-size="11.5" font-style="italic" font-family="Georgia, serif">w</text>
        <text x="41" y="90" font-size="11" font-family="Georgia, serif">68&deg;</text>
        <text x="108" y="89" font-size="11" font-style="italic" font-family="Georgia, serif">z&deg;</text>
        <text x="148" y="66" font-size="11" font-family="Georgia, serif">(4<tspan font-style="italic">x</tspan> &minus; 12)&deg;</text>
      </svg>`;

    case "mc21": // Vertical r, s, t; horizontal u, v; right angles at (r,u), (s,u), (t,v)
      return `<svg viewBox="0 0 180 135" width="175" height="130" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-mc21" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#0f172a"/>
          </marker>
        </defs>
        <line x1="42" y1="12" x2="42" y2="124" stroke="#0f172a" stroke-width="1.7" marker-start="url(#arr-mc21)" marker-end="url(#arr-mc21)"/>
        <line x1="86" y1="12" x2="86" y2="124" stroke="#0f172a" stroke-width="1.7" marker-start="url(#arr-mc21)" marker-end="url(#arr-mc21)"/>
        <line x1="130" y1="12" x2="130" y2="124" stroke="#0f172a" stroke-width="1.7" marker-start="url(#arr-mc21)" marker-end="url(#arr-mc21)"/>
        <line x1="14" y1="45" x2="162" y2="45" stroke="#0f172a" stroke-width="1.7" marker-start="url(#arr-mc21)" marker-end="url(#arr-mc21)"/>
        <line x1="14" y1="90" x2="162" y2="90" stroke="#0f172a" stroke-width="1.7" marker-start="url(#arr-mc21)" marker-end="url(#arr-mc21)"/>
        <!-- Right angle boxes at (r,u), (s,u), (t,v) -->
        <polyline points="42,33 54,33 54,45" fill="none" stroke="#0f172a" stroke-width="1.4"/>
        <polyline points="86,33 98,33 98,45" fill="none" stroke="#0f172a" stroke-width="1.4"/>
        <polyline points="118,90 118,78 130,78" fill="none" stroke="#0f172a" stroke-width="1.4"/>
        <text x="48" y="17" font-size="11.5" font-style="italic" font-family="Georgia, serif">r</text>
        <text x="92" y="17" font-size="11.5" font-style="italic" font-family="Georgia, serif">s</text>
        <text x="136" y="17" font-size="11.5" font-style="italic" font-family="Georgia, serif">t</text>
        <text x="152" y="38" font-size="11.5" font-style="italic" font-family="Georgia, serif">u</text>
        <text x="152" y="83" font-size="11.5" font-style="italic" font-family="Georgia, serif">v</text>
      </svg>`;

    case "mc22": // Isosceles triangle PQR: PQ = PR, angle R = 38 deg
      return `<svg viewBox="0 0 180 115" width="175" height="110" xmlns="http://www.w3.org/2000/svg">
        <polygon points="90,22 25,95 155,95" fill="none" stroke="#0f766e" stroke-width="1.9" stroke-linejoin="round"/>
        <line x1="53" y1="54" x2="62" y2="62" stroke="#0f766e" stroke-width="1.6"/>
        <line x1="127" y1="54" x2="118" y2="62" stroke="#0f766e" stroke-width="1.6"/>
        <text x="86" y="15" font-size="12" font-style="italic" font-family="Georgia, serif">P</text>
        <text x="12" y="102" font-size="12" font-style="italic" font-family="Georgia, serif">Q</text>
        <text x="159" y="102" font-size="12" font-style="italic" font-family="Georgia, serif">R</text>
        <text x="116" y="89" font-size="11" font-family="Georgia, serif">38&deg;</text>
      </svg>`;

    case "mc23": // Right triangle GHK with sides 5, 12, 13
      return `<svg viewBox="0 0 185 110" width="175" height="105" xmlns="http://www.w3.org/2000/svg">
        <polygon points="40,22 40,86 156,86" fill="none" stroke="#0f766e" stroke-width="1.9" stroke-linejoin="round"/>
        <polyline points="40,76 50,76 50,86" fill="none" stroke="#0f766e" stroke-width="1.4"/>
        <text x="27" y="20" font-size="11.5" font-style="italic" font-family="Georgia, serif">G</text>
        <text x="25" y="95" font-size="11.5" font-style="italic" font-family="Georgia, serif">H</text>
        <text x="160" y="95" font-size="11.5" font-style="italic" font-family="Georgia, serif">K</text>
        <text x="25" y="58" font-size="11" font-family="Georgia, serif">5</text>
        <text x="95" y="100" font-size="11" font-family="Georgia, serif">12</text>
        <text x="103" y="48" font-size="11" font-family="Georgia, serif">13</text>
      </svg>`;

    case "mc25": // Acute triangle with sides 6, 8, 9 (accurate proportions)
      return `<svg viewBox="0 0 175 105" width="165" height="100" xmlns="http://www.w3.org/2000/svg">
        <polygon points="32,86 144,86 108,24" fill="none" stroke="#0f766e" stroke-width="1.9" stroke-linejoin="round"/>
        <text x="58" y="50" font-size="11" font-family="Georgia, serif">8</text>
        <text x="131" y="53" font-size="11" font-family="Georgia, serif">6</text>
        <text x="85" y="100" font-size="11" font-family="Georgia, serif">9</text>
      </svg>`;

    case "mc26": // Triangle DEF with angles (2x+4)°, (3x-5)°, (4x+1)°
      return `<svg viewBox="0 0 245 128" width="225" height="118" xmlns="http://www.w3.org/2000/svg">
        <polygon points="22,108 134,18 224,108" fill="none" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/>
        <text x="10" y="114" font-size="11.5" font-style="italic" font-family="Georgia, serif">E</text>
        <text x="131" y="13" font-size="11.5" font-style="italic" font-family="Georgia, serif">D</text>
        <text x="229" y="114" font-size="11.5" font-style="italic" font-family="Georgia, serif">F</text>
        <text x="52" y="100" font-size="10.5" font-family="Georgia, serif">(2<tspan font-style="italic">x</tspan> + 4)&deg;</text>
        <text x="108" y="54" font-size="10.5" font-family="Georgia, serif">(4<tspan font-style="italic">x</tspan> + 1)&deg;</text>
        <text x="148" y="100" font-size="10.5" font-family="Georgia, serif">(3<tspan font-style="italic">x</tspan> &minus; 5)&deg;</text>
      </svg>`;

    case "mc27": // Exterior angle x°, remote interiors 42° and 87°
      return `<svg viewBox="0 0 205 115" width="195" height="110" xmlns="http://www.w3.org/2000/svg">
        <line x1="18" y1="95" x2="155" y2="95" stroke="#4f46e5" stroke-width="1.8"/>
        <line x1="90" y1="95" x2="178" y2="20" stroke="#4f46e5" stroke-width="1.8"/>
        <line x1="155" y1="95" x2="178" y2="20" stroke="#4f46e5" stroke-width="1.8"/>
        <text x="68" y="89" font-size="11" font-style="italic" font-family="Georgia, serif">x&deg;</text>
        <text x="150" y="51" font-size="11" font-family="Georgia, serif">42&deg;</text>
        <text x="132" y="89" font-size="11" font-family="Georgia, serif">87&deg;</text>
      </svg>`;

    case "mc28": // Parallel lines k || l and m || n; 74° and x°
      return `<svg viewBox="0 0 220 132" width="208" height="126" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-mc28" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#0284c7"/>
          </marker>
        </defs>
        <line x1="46" y1="120" x2="62" y2="12" stroke="#0284c7" stroke-width="1.7" marker-start="url(#arr-mc28)" marker-end="url(#arr-mc28)"/>
        <line x1="114" y1="120" x2="130" y2="12" stroke="#0284c7" stroke-width="1.7" marker-start="url(#arr-mc28)" marker-end="url(#arr-mc28)"/>
        <line x1="12" y1="44" x2="196" y2="44" stroke="#0284c7" stroke-width="1.7" marker-start="url(#arr-mc28)" marker-end="url(#arr-mc28)"/>
        <line x1="12" y1="92" x2="196" y2="92" stroke="#0284c7" stroke-width="1.7" marker-start="url(#arr-mc28)" marker-end="url(#arr-mc28)"/>
        <!-- Parallel arrows on k, l (single) and m, n (double) -->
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
        <text x="62" y="59" font-size="10.5" font-style="italic" font-family="Georgia, serif">x&deg;</text>
        <text x="56" y="86" font-size="10.5" font-family="Georgia, serif">74&deg;</text>
        <text x="132" y="36" font-size="10" font-family="Georgia, serif">(3<tspan font-style="italic">z</tspan> &minus; 14)&deg;</text>
      </svg>`;

    case "mc29": // Reflection of asymmetric scalene triangle A -> B
      return `<svg viewBox="0 0 185 88" width="175" height="84" xmlns="http://www.w3.org/2000/svg">
        <polygon points="18,74 78,74 34,20" fill="none" stroke="#334155" stroke-width="1.8" stroke-linejoin="round"/>
        <text x="38" y="61" font-size="12" font-weight="700" font-family="Arial, sans-serif">A</text>
        <polygon points="107,74 167,74 151,20" fill="none" stroke="#334155" stroke-width="1.8" stroke-linejoin="round"/>
        <text x="140" y="61" font-size="12" font-weight="700" font-family="Arial, sans-serif">B</text>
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
            vertices: [[2, 2], [6, 2], [6, 6], [2, 4]],
            fill: "rgba(100, 116, 139, 0.14)",
            stroke: "#64748b",
            caption: "Figure A",
            captionPos: [2.2, 6.8],
            captionColor: "#475569"
          },
          {
            vertices: [[1, -3], [3, -3], [3, -1], [1, -2]],
            fill: "rgba(2, 132, 199, 0.2)",
            stroke: "#0284c7",
            caption: "Figure B",
            captionPos: [0.6, -4.5],
            captionColor: "#0284c7"
          }
        ]
      });

    case "mc33": // Congruent (8, 15, 17) * 1.2 => (9.6, 18.0, 20.4) triangles, angles 28° and 62°
      return `<svg viewBox="0 0 215 205" width="195" height="186" xmlns="http://www.w3.org/2000/svg">
        <!-- Top triangle: right angle at top-left (38, 18), horizontal leg 9.6 (64 px), vertical leg 18.0 (120 px) -->
        <polygon points="38,18 102,18 38,138" fill="none" stroke="#334155" stroke-width="1.7" stroke-linejoin="round"/>
        <polyline points="38,27 47,27 47,18" fill="none" stroke="#334155" stroke-width="1.3"/>
        <text x="54" y="13" font-size="10.5" font-family="Georgia, serif">9.6 in</text>
        <text x="6" y="80" font-size="10.5" font-family="Georgia, serif">18.0</text>
        <text x="12" y="92" font-size="10.5" font-family="Georgia, serif">in</text>
        <text x="75" y="84" font-size="10.5" font-family="Georgia, serif">20.4 in</text>
        <text x="68" y="31" font-size="10" font-family="Georgia, serif">62&deg;</text>
        <text x="41" y="92" font-size="9.5" font-family="Georgia, serif">28&deg;</text>

        <!-- Bottom rotated triangle: right angle at bottom-right (158, 194), horizontal top leg 18.0 (120 px), vertical right leg 9.6 (64 px) -->
        <polygon points="38,138 158,138 158,202" fill="none" stroke="#334155" stroke-width="1.7" stroke-linejoin="round"/>
        <polyline points="149,138 149,147 158,147" fill="none" stroke="#334155" stroke-width="1.3"/>
        <text x="55" y="185" font-size="10.5" font-family="Georgia, serif">6<tspan font-style="italic">x</tspan> in</text>
        <text x="82" y="151" font-size="10" font-family="Georgia, serif">2<tspan font-style="italic">y</tspan>&deg;</text>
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
            vertices: [[-6, 2], [-2, 2], [-2, 6], [-6, 4]],
            fill: "rgba(100, 116, 139, 0.14)",
            stroke: "#64748b",
            caption: "Figure A",
            captionPos: [-7.2, 6.8],
            captionColor: "#475569"
          },
          {
            vertices: [[1, 1], [3, 1], [3, 3], [1, 2]],
            fill: "rgba(2, 132, 199, 0.2)",
            stroke: "#0284c7",
            caption: "Figure B",
            captionPos: [0.8, 3.8],
            captionColor: "#0284c7"
          }
        ]
      });

    case "mc35": // DEF and QRP with matching angles & ticks
      return `<svg viewBox="0 0 265 110" width="255" height="105" xmlns="http://www.w3.org/2000/svg">
        <!-- Triangle DEF -->
        <polygon points="24,18 24,90 108,90" fill="none" stroke="#0f172a" stroke-width="1.9" stroke-linejoin="round"/>
        <text x="12" y="18" font-size="11.5" font-style="italic" font-family="Georgia, serif">D</text>
        <text x="11" y="96" font-size="11.5" font-style="italic" font-family="Georgia, serif">E</text>
        <text x="113" y="96" font-size="11.5" font-style="italic" font-family="Georgia, serif">F</text>
        <text x="29" y="47" font-size="10" font-family="Georgia, serif">42&deg;</text>
        <text x="29" y="83" font-size="10" font-family="Georgia, serif">75&deg;</text>
        <!-- ticks: DE=1, EF=2, DF=3 -->
        <line x1="19" y1="54" x2="29" y2="54" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="63" y1="85" x2="63" y2="95" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="69" y1="85" x2="69" y2="95" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="59" y1="53" x2="66" y2="46" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="63" y1="57" x2="70" y2="50" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="67" y1="61" x2="74" y2="54" stroke="#0f172a" stroke-width="1.5"/>

        <!-- Triangle QRP (Q=42, R=75, P=63) rotated -->
        <polygon points="154,28 232,16 238,94" fill="none" stroke="#0f172a" stroke-width="1.9" stroke-linejoin="round"/>
        <text x="140" y="30" font-size="11.5" font-style="italic" font-family="Georgia, serif">Q</text>
        <text x="235" y="15" font-size="11.5" font-style="italic" font-family="Georgia, serif">R</text>
        <text x="242" y="102" font-size="11.5" font-style="italic" font-family="Georgia, serif">P</text>
        <text x="175" y="42" font-size="10" font-family="Georgia, serif">42&deg;</text>
        <text x="206" y="36" font-size="10" font-family="Georgia, serif">75&deg;</text>
        <!-- ticks: QR=1, RP=2, QP=3 -->
        <line x1="191" y1="17" x2="193" y2="27" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="230" y1="52" x2="240" y2="51" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="230" y1="58" x2="240" y2="57" stroke="#0f172a" stroke-width="1.6"/>
        <line x1="188" y1="60" x2="195" y2="53" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="192" y1="64" x2="199" y2="57" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="196" y1="68" x2="203" y2="61" stroke="#0f172a" stroke-width="1.5"/>
      </svg>`;

    case "mc36": // Bowtie PQT and SRT intersecting at T
      return `<svg viewBox="0 0 185 88" width="180" height="84" xmlns="http://www.w3.org/2000/svg">
        <line x1="26" y1="16" x2="156" y2="70" stroke="#0f172a" stroke-width="1.8"/>
        <line x1="26" y1="70" x2="156" y2="16" stroke="#0f172a" stroke-width="1.8"/>
        <line x1="26" y1="16" x2="26" y2="70" stroke="#0f172a" stroke-width="1.8"/>
        <line x1="156" y1="16" x2="156" y2="70" stroke="#0f172a" stroke-width="1.8"/>
        <text x="14" y="18" font-size="11.5" font-style="italic" font-family="Georgia, serif">P</text>
        <text x="14" y="75" font-size="11.5" font-style="italic" font-family="Georgia, serif">Q</text>
        <text x="87" y="33" font-size="11.5" font-style="italic" font-family="Georgia, serif">T</text>
        <text x="161" y="18" font-size="11.5" font-style="italic" font-family="Georgia, serif">R</text>
        <text x="161" y="75" font-size="11.5" font-style="italic" font-family="Georgia, serif">S</text>
      </svg>`;

    case "mc37": // Bowtie MNP and QRP intersecting at P
      return `<svg viewBox="0 0 185 88" width="180" height="84" xmlns="http://www.w3.org/2000/svg">
        <line x1="26" y1="18" x2="158" y2="70" stroke="#0f172a" stroke-width="1.8"/>
        <line x1="26" y1="70" x2="158" y2="18" stroke="#0f172a" stroke-width="1.8"/>
        <line x1="26" y1="18" x2="26" y2="70" stroke="#0f172a" stroke-width="1.8"/>
        <line x1="158" y1="18" x2="158" y2="70" stroke="#0f172a" stroke-width="1.8"/>
        <text x="11" y="18" font-size="11.5" font-style="italic" font-family="Georgia, serif">M</text>
        <text x="13" y="75" font-size="11.5" font-style="italic" font-family="Georgia, serif">N</text>
        <text x="88" y="34" font-size="11.5" font-style="italic" font-family="Georgia, serif">P</text>
        <text x="162" y="18" font-size="11.5" font-style="italic" font-family="Georgia, serif">R</text>
        <text x="162" y="75" font-size="11.5" font-style="italic" font-family="Georgia, serif">Q</text>
      </svg>`;

    case "mc38": // Hinge theorem: GHK (32°) and LMN (84°)
      return `<svg viewBox="0 0 240 118" width="225" height="112" xmlns="http://www.w3.org/2000/svg">
        <!-- GHK: narrow 32° at G(48, 16) -->
        <polygon points="48,16 18,100 78,100" fill="none" stroke="#0f172a" stroke-width="1.7" stroke-linejoin="round"/>
        <line x1="28" y1="56" x2="38" y2="60" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="58" y1="60" x2="68" y2="56" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="59" y1="64" x2="69" y2="60" stroke="#0f172a" stroke-width="1.5"/>
        <text x="44" y="12" font-size="11" font-style="italic" font-family="Georgia, serif">G</text>
        <text x="8" y="108" font-size="11" font-style="italic" font-family="Georgia, serif">H</text>
        <text x="82" y="108" font-size="11" font-style="italic" font-family="Georgia, serif">K</text>
        <text x="40" y="62" font-size="9.5" font-family="Georgia, serif">32&deg;</text>

        <!-- LMN: wide 84° at L(165, 36) -->
        <polygon points="165,36 113,92 217,92" fill="none" stroke="#0f172a" stroke-width="1.7" stroke-linejoin="round"/>
        <line x1="135" y1="60" x2="143" y2="68" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="188" y1="67" x2="195" y2="60" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="191" y1="70" x2="198" y2="63" stroke="#0f172a" stroke-width="1.5"/>
        <text x="161" y="29" font-size="11" font-style="italic" font-family="Georgia, serif">L</text>
        <text x="103" y="102" font-size="11" font-style="italic" font-family="Georgia, serif">M</text>
        <text x="219" y="102" font-size="11" font-style="italic" font-family="Georgia, serif">N</text>
        <text x="156" y="59" font-size="10" font-family="Georgia, serif">84&deg;</text>
      </svg>`;

    case "mc39": // Angle bisector theorem: Q vertex, rays QP, QR, bisector QS, 28° & 28°, SR = 9
      return `<svg viewBox="0 0 175 130" width="165" height="124" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arr-mc39" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M 1 2 L 8 5 L 1 8 z" fill="#0f172a"/>
          </marker>
        </defs>
        <line x1="88" y1="16" x2="22" y2="114" stroke="#0f172a" stroke-width="1.7" marker-end="url(#arr-mc39)"/>
        <line x1="88" y1="16" x2="154" y2="114" stroke="#0f172a" stroke-width="1.7" marker-end="url(#arr-mc39)"/>
        <line x1="88" y1="16" x2="88" y2="120" stroke="#0f172a" stroke-width="1.7" marker-end="url(#arr-mc39)"/>
        <!-- Perpendiculars from S(88, 90) to QP and QR -->
        <line x1="88" y1="90" x2="48" y2="75" stroke="#0f172a" stroke-width="1.5"/>
        <line x1="88" y1="90" x2="128" y2="75" stroke="#0f172a" stroke-width="1.5"/>
        <!-- Right-angle marks -->
        <polyline points="52,68 58,71 55,77" fill="none" stroke="#0f172a" stroke-width="1.3"/>
        <polyline points="124,68 118,71 121,77" fill="none" stroke="#0f172a" stroke-width="1.3"/>
        <text x="84" y="11" font-size="11" font-style="italic" font-family="Georgia, serif">Q</text>
        <text x="34" y="78" font-size="11" font-style="italic" font-family="Georgia, serif">P</text>
        <text x="134" y="78" font-size="11" font-style="italic" font-family="Georgia, serif">R</text>
        <text x="92" y="100" font-size="11" font-style="italic" font-family="Georgia, serif">S</text>
        <text x="64" y="64" font-size="9.5" font-family="Georgia, serif">28&deg;</text>
        <text x="95" y="64" font-size="9.5" font-family="Georgia, serif">28&deg;</text>
        <text x="108" y="94" font-size="10.5" font-family="Georgia, serif">9</text>
      </svg>`;

    default:
      return "";
  }
}

const FREE_RESPONSE = [
  {
    id: "fr1",
    num: 1,
    type: "coords",
    prompt: "Find the midpoint <i>M</i> of the line segment joining the points <i>P</i> = (&minus;7, 10) and <i>Q</i> = (5, &minus;4).",
    blankLabel: "Midpoint",
    answerDisplay: "(-1, 3)",
    answerCoords: [-1, 3],
    explanation: `Use the Midpoint Formula: M = ((x₁ + x₂)/2, (y₁ + y₂)/2) = ((-7 + 5)/2, (10 + (-4))/2) = (-2/2, 6/2) = (-1, 3).`
  },
  {
    id: "fr2",
    num: 2,
    type: "number",
    prompt: "Find the distance between the points <i>C</i> = (&minus;4, 7) and <i>D</i> = (2, &minus;1). Show your work.",
    blankLabel: "Distance",
    answerDisplay: "10",
    answerNumber: 10,
    explanation: `Use the Distance Formula: d = √[(2 − (−4))² + (−1 − 7)²] = √[6² + (−8)²] = √(36 + 64) = √100 = 10.`
  },
  {
    id: "fr3",
    num: 3,
    type: "logic",
    prompt: "Given the conditional, write the converse, inverse, and contrapositive of the statement. Then, find the truth value of each by circling T for true or F for false.",
    conditional: "If a polygon is a square, then it is a rectangle.",
    rows: [
      { key: "conditional", label: "Conditional", text: "If a polygon is a square, then it is a rectangle.", truth: "T", readOnly: true },
      { key: "converse", label: "Converse", expectedText: "If a polygon is a rectangle, then it is a square.", truth: "F" },
      { key: "inverse", label: "Inverse", expectedText: "If a polygon is not a square, then it is not a rectangle.", truth: "F" },
      { key: "contrapositive", label: "Contrapositive", expectedText: "If a polygon is not a rectangle, then it is not a square.", truth: "T" }
    ],
    answerDisplay: "Conditional: T | Converse: If a polygon is a rectangle, then it is a square. (F) | Inverse: If a polygon is not a square, then it is not a rectangle. (F) | Contrapositive: If a polygon is not a rectangle, then it is not a square. (T)",
    explanation: "All squares are rectangles (True), but a non-square rectangle such as 2 × 5 shows the converse and inverse are False. The contrapositive is logically equivalent to the conditional (True)."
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
    givenHtml: "<i>p</i> " + sym.para + " <i>q</i>",
    proveHtml: sym.ang + "2 " + sym.cong + " " + sym.ang + "6",
    diagramId: "fr4",
    numRows: 4,
    answerRows: [
      { statement: "p ∥ q", reason: "Given" },
      { statement: "∠2 ≅ ∠3", reason: "Vertical Angles Congruence Theorem" },
      { statement: "∠3 ≅ ∠6", reason: "Alternate Interior Angles Theorem" },
      { statement: "∠2 ≅ ∠6", reason: "Transitive Property" }
    ],
    altProof: "Alternative valid proof: (1) p ∥ q [Given], (2) ∠2 ≅ ∠7 [Alternate Exterior Angles Theorem], (3) ∠7 ≅ ∠6 [Vertical Angles Congruence Theorem], (4) ∠2 ≅ ∠6 [Transitive Property].",
    explanation: "Start with Given (p ∥ q), relate ∠2 to ∠3 via Vertical Angles Congruence Theorem, relate ∠3 to ∠6 via Alternate Interior Angles Theorem, and conclude ∠2 ≅ ∠6 by Transitive Property (or Substitution)."
  },
  {
    id: "fr5",
    num: 5,
    type: "text",
    prompt: `Order the side lengths <i>JK</i>, <i>KL</i>, and <i>LJ</i> from least to greatest as a single inequality. (the picture is not drawn to scale)`,
    diagramId: "fr5",
    blankLabel: "Inequality",
    answerDisplay: "JK < KL < LJ",
    acceptedAnswers: ["JK < KL < LJ", "JK<KL<LJ", "KJ < KL < JL", "KJ<KL<JL"],
    explanation: "First find m∠K = 180° − (64° + 48°) = 68°. Since 48° < 64° < 68°, the sides opposite ∠L, ∠J, and ∠K satisfy JK < KL < LJ."
  },
  {
    id: "fr6",
    num: 6,
    type: "coords-grid",
    prompt: "Reflect (4, &minus;7) over the <i>x</i>-axis. <strong>Then</strong> translate the result left 6 units.<br>What are the coordinates of the final point?",
    diagramId: "fr6",
    answerDiagramId: "fr6-ans",
    blankLabel: "Final Point",
    answerDisplay: "(-2, 7)",
    answerCoords: [-2, 7],
    expectedGridPoints: [[-2, 7]],
    explanation: "Reflecting (4, −7) over the x-axis negates y to give (4, 7). Translating left 6 units subtracts 6 from x: (4 − 6, 7) = (−2, 7)."
  },
  {
    id: "fr7",
    num: 7,
    type: "grid-triangle",
    prompt: "Draw the following triangle after a 90&deg; counterclockwise rotation about the origin.",
    diagramId: "fr7",
    answerDiagramId: "fr7-ans",
    originalVertices: [[1, -2], [5, -1], [4, -5]],
    expectedVertices: [[2, 1], [1, 5], [5, 4]],
    answerDisplay: "Vertices at (2, 1), (1, 5), and (5, 4)",
    explanation: "Using the 90° counterclockwise rotation rule (x, y) → (−y, x): (1, −2) → (2, 1), (5, −1) → (1, 5), and (4, −5) → (5, 4)."
  },
  {
    id: "fr8",
    num: 8,
    type: "dilation",
    prompt: `${sym.tri}<i>DEF</i> with the vertices <i>D</i>(&minus;2, 1), <i>E</i>(3, &minus;1), and <i>F</i>(&minus;1, &minus;3) is dilated with a scale factor of 3. The result is ${sym.tri}<i>D&prime;E&prime;F&prime;</i>.`,
    diagramId: "fr8",
    answerDiagramId: "fr8-ans",
    pointsInput: [
      { name: "D", orig: [-2, 1], img: [-6, 3] },
      { name: "E", orig: [3, -1], img: [9, -3] },
      { name: "F", orig: [-1, -3], img: [-3, -9] }
    ],
    generalRule: ["3x", "3y"],
    answerDisplay: "D'(-6, 3), E'(9, -3), F'(-3, -9); Rule: (x, y) → (3x, 3y)",
    explanation: "Multiply each coordinate by the scale factor k = 3: D(−2, 1) → (−6, 3), E(3, −1) → (9, −3), F(−1, −3) → (−3, −9). General rule: (x, y) → (3x, 3y)."
  },
  {
    id: "fr9",
    num: 9,
    type: "hl-grid",
    prompt: "For each pair of triangles, determine whether the Hypotenuse-Leg (HL) Congruence Property can be used to prove that the triangles are congruent.",
    panels: [
      { key: "a", diagramId: "fr9a", answer: "Yes", why: "Both are right triangles with congruent hypotenuses (15 ft) and congruent legs (12 ft)." },
      { key: "b", diagramId: "fr9b", answer: "No", why: "No right angles are given (triangles are congruent by SSS, not HL)." },
      { key: "c", diagramId: "fr9c", answer: "Yes", why: "Both are right triangles, share the diagonal hypotenuse (Reflexive), and have congruent legs." },
      { key: "d", diagramId: "fr9d", answer: "No", why: "Both pairs of legs are congruent (proving SAS), not the hypotenuses." }
    ],
    answerDisplay: "(a) Yes   (b) No   (c) Yes   (d) No",
    explanation: "(a) Yes — right angles, leg 12 ft, hyp 15 ft. (b) No — no right angles (SSS). (c) Yes — right angles, shared hypotenuse, congruent legs. (d) No — two legs given (SAS), hypotenuses unmarked."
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
    givenHtml: `${sym.ang}<i>M</i> ${sym.cong} ${sym.ang}<i>Q</i>,<br>${sym.seg("NP")} bisects ${sym.ang}<i>MNQ</i>`,
    proveHtml: `${sym.tri}<i>MNP</i> ${sym.cong} ${sym.tri}<i>QNP</i>`,
    diagramId: "fr10",
    numRows: 5,
    answerRows: [
      { statement: "∠M ≅ ∠Q", reason: "Given" },
      { statement: "NP bisects ∠MNQ", reason: "Given" },
      { statement: "∠MNP ≅ ∠QNP", reason: "Definition of an Angle Bisector" },
      { statement: "NP ≅ NP", reason: "Reflexive Property" },
      { statement: "△MNP ≅ △QNP", reason: "AAS" }
    ],
    explanation: "From the givens, ∠M ≅ ∠Q and ∠MNP ≅ ∠QNP (Definition of an Angle Bisector). With the shared non-included side NP ≅ NP (Reflexive Property), △MNP ≅ △QNP by AAS."
  },
  {
    id: "fr11",
    num: 11,
    type: "graph-lines",
    prompt: "Complete the following:",
    line1Text: "2<i>x</i> &minus; 6<i>y</i> = 12",
    line2Text: "<i>y</i> = &minus;3<i>x</i> + 4",
    diagramId: "fr11",
    answerDiagramId: "fr11-ans",
    answerChoice: "Perpendicular",
    answerDisplay: "Line 1: y = (1/3)x − 2 (slope 1/3); Line 2: y = −3x + 4 (slope −3); Answer: Perpendicular; Reasoning: Slopes are opposite reciprocals whose product is (1/3)(−3) = −1.",
    explanation: "Rewrite 2x − 6y = 12 as −6y = −2x + 12, so y = (1/3)x − 2 (slope m₁ = 1/3). The second line y = −3x + 4 has slope m₂ = −3. Because (1/3)(−3) = −1 (opposite reciprocals), the lines are perpendicular."
  }
];

const MULTIPLE_CHOICE = [
  {
    num: 1,
    prompt: "Classify the figure as a line, ray, or line segment. Then, show how to write it.",
    diagramId: "mc1",
    choices: [
      { letter: "a", html: `Line; ${sym.line("MN")}` },
      { letter: "b", html: `Line Segment; ${sym.seg("MN")}` },
      { letter: "c", html: `Ray; ${sym.ray("MN")}` },
      { letter: "d", html: `Line Segment; ${sym.ray("NM")}` }
    ],
    answer: ["b"],
    explanation: "It has two endpoints M and N with no arrows, so it is a line segment written with a solid overbar."
  },
  {
    num: 2,
    prompt: "Classify the figure as a line, ray, or line segment. Then, show how to write it.",
    diagramId: "mc2",
    choices: [
      { letter: "a", html: `Ray; ${sym.ray("JK")}` },
      { letter: "b", html: `Line; ${sym.line("KJ")}` },
      { letter: "c", html: `Ray; ${sym.ray("KJ")}` },
      { letter: "d", html: `Line Segment; ${sym.seg("KJ")}` }
    ],
    answer: ["c"],
    explanation: "The figure starts at endpoint K and extends endlessly through J, so it is ray KJ (endpoint first)."
  },
  {
    num: 3,
    prompt: "Using the diagram to the right, select the true statement, if any.",
    diagramId: "mc3",
    choices: [
      { letter: "a", html: `Points <i>R</i>, <i>T</i>, and <i>M</i> are collinear` },
      { letter: "b", html: `Line ${sym.line("UV")} lies completely inside plane <i>P</i>` },
      { letter: "c", html: `Points <i>R</i>, <i>T</i>, <i>S</i>, and <i>M</i> are coplanar` },
      { letter: "d", html: `None of the above are true` }
    ],
    answer: ["c"],
    explanation: "Points R, S, T, and M all lie in plane P, making them coplanar. M is not on line RS, and line UV only intersects plane P at T."
  },
  {
    num: 4,
    prompt: "In the figure below, <i>PR</i> = 19 and <i>PQ</i> = 7. Find <i>QR</i>.",
    diagramId: "mc4",
    choices: [
      { letter: "a", html: "<i>QR</i> = 26" },
      { letter: "b", html: "<i>QR</i> = 13" },
      { letter: "c", html: "<i>QR</i> = 133" },
      { letter: "d", html: "<i>QR</i> = 12" }
    ],
    answer: ["d"],
    explanation: "By the Segment Addition Postulate, PQ + QR = PR, so 7 + QR = 19, giving QR = 12."
  },
  {
    num: 5,
    prompt: "Calculate the distance between <i>G</i> = (&minus;4, 7) and <i>H</i> = (6, &minus;5). Round your answer to the nearest hundredth.",
    choices: [
      { letter: "a", html: "No Solution" },
      { letter: "b", html: "12.17" },
      { letter: "c", html: "10.20" },
      { letter: "d", html: "15.62" }
    ],
    answer: ["d"],
    explanation: "d = √[(6 − (−4))² + (−5 − 7)²] = √(10² + (−12)²) = √244 ≈ 15.62."
  },
  {
    num: 6,
    prompt: `In the figure below, <i>m</i>${sym.ang}<i>PQS</i> = 112&deg;, and <i>m</i>${sym.ang}1 is 28&deg; more than <i>m</i>${sym.ang}2. Find <i>m</i>${sym.ang}2.`,
    diagramId: "mc6",
    choices: [
      { letter: "a", html: "70&deg;" },
      { letter: "b", html: "42&deg;" },
      { letter: "c", html: "84&deg;" },
      { letter: "d", html: "None of the Above" }
    ],
    answer: ["b"],
    explanation: "Let m∠2 = x, so m∠1 = x + 28. Then x + (x + 28) = 112 → 2x = 84 → x = 42°."
  },
  {
    num: 7,
    prompt: "The sequence of figures below shows a pattern. If the pattern continues, how many small squares will Figure 4 have?",
    diagramId: "mc7",
    choices: [
      { letter: "a", html: "16" },
      { letter: "b", html: "18" },
      { letter: "c", html: "19" },
      { letter: "d", html: "20" }
    ],
    answer: ["b"],
    explanation: "Figure 1 has 6, Figure 2 adds 5 (11), Figure 3 adds 4 (15), so Figure 4 adds 3: 15 + 3 = 18."
  },
  {
    num: 8,
    prompt: "Write a conditional statement from this statement: <strong>Winter begins in December.</strong>",
    choices: [
      { letter: "a", html: "If it is December, then winter is beginning." },
      { letter: "b", html: "Winter is the coldest season of the year." },
      { letter: "c", html: "If it is not December, then it is summer." },
      { letter: "d", html: "If winter is beginning, then it will snow." }
    ],
    answer: ["a"],
    explanation: "Rewriting in if-then form without adding unrelated claims yields: If it is December, then winter is beginning."
  },
  {
    num: 9,
    prompt: "Write the converse, inverse, and contrapositive of the conditional statement: <strong>If a shape is a square, then it has four right angles.</strong>",
    choices: [
      {
        letter: "a",
        html: `Converse: If a shape does not have four right angles, then it is not a square.<br>
               Inverse: If a shape is not a square, then it does not have four right angles.<br>
               Contrapositive: If a shape has four right angles, then it is a square.`
      },
      {
        letter: "b",
        html: `Converse: If a shape is not a square, then it does not have four right angles.<br>
               Inverse: If a shape has four right angles, then it is a square.<br>
               Contrapositive: If a shape does not have four right angles, then it is not a square.`
      },
      {
        letter: "c",
        html: `Converse: If a shape has four right angles, then it is a square.<br>
               Inverse: If a shape is not a square, then it does not have four right angles.<br>
               Contrapositive: If a shape does not have four right angles, then it is not a square.`
      },
      {
        letter: "d",
        html: `Converse: If a shape has four right angles, then it is a square.<br>
               Inverse: If a shape does not have four right angles, then it is not a square.<br>
               Contrapositive: If a shape is not a square, then it does not have four right angles.`
      }
    ],
    answer: ["c"],
    explanation: "Converse swaps p and q (q → p); Inverse negates both (~p → ~q); Contrapositive swaps and negates both (~q → ~p)."
  },
  {
    num: 10,
    prompt: "State the Property of Equality that allows you to go from Step 1 to Step 2 in the work below.<br><strong>Step 1:</strong> 4<i>x</i> = 36<br><strong>Step 2:</strong> <i>x</i> = 9",
    choices: [
      { letter: "a", html: "Addition Property of Equality" },
      { letter: "b", html: "Subtraction Property of Equality" },
      { letter: "c", html: "Multiplication Property of Equality" },
      { letter: "d", html: "Division Property of Equality" }
    ],
    answer: ["d"],
    explanation: "Dividing both sides of 4x = 36 by 4 gives x = 9, which is the Division Property of Equality."
  },
  // MC 11-15 grouped proof block
  {
    num: 11,
    proofGroupStart: true,
    proofGroupPrompt: "#11&ndash;15 are found in the proof below. Pick the letter of the appropriate reason to complete each step of the proof. You can use a reason more than once.",
    proofGiven: "<i>AB</i> = <i>DE</i>, <i>BC</i> = <i>EF</i>",
    proofProve: "<i>AC</i> = <i>DF</i>",
    diagramId: "mc11-15",
    proofChoiceBank: [
      { letter: "a", text: "Substitution" },
      { letter: "b", text: "Segment Addition Property" },
      { letter: "c", text: "Angle Addition Property" },
      { letter: "d", text: "Definition of Congruent Segments" },
      { letter: "e", text: "Given" }
    ],
    proofStatementHtml: "<i>BC</i> = <i>EF</i>",
    choices: [
      { letter: "a", html: "a" }, { letter: "b", html: "b" }, { letter: "c", html: "c" }, { letter: "d", html: "d" }, { letter: "e", html: "e" }
    ],
    answer: ["e"],
    explanation: "BC = EF is directly stated in the Given information (e)."
  },
  {
    num: 12,
    inProofGroup: true,
    proofStatementHtml: "<i>AC</i> = <i>AB</i> + <i>BC</i>",
    choices: [
      { letter: "a", html: "a" }, { letter: "b", html: "b" }, { letter: "c", html: "c" }, { letter: "d", html: "d" }, { letter: "e", html: "e" }
    ],
    answer: ["b"],
    explanation: "Adding adjacent collinear segments AB and BC to get AC is the Segment Addition Property (b)."
  },
  {
    num: 13,
    inProofGroup: true,
    proofStatementHtml: "<i>DF</i> = <i>DE</i> + <i>EF</i>",
    choices: [
      { letter: "a", html: "a" }, { letter: "b", html: "b" }, { letter: "c", html: "c" }, { letter: "d", html: "d" }, { letter: "e", html: "e" }
    ],
    answer: ["b"],
    explanation: "Adding adjacent collinear segments DE and EF to get DF is the Segment Addition Property (b)."
  },
  {
    num: 14,
    inProofGroup: true,
    proofStatementHtml: "<i>AC</i> = <i>DE</i> + <i>EF</i>",
    choices: [
      { letter: "a", html: "a" }, { letter: "b", html: "b" }, { letter: "c", html: "c" }, { letter: "d", html: "d" }, { letter: "e", html: "e" }
    ],
    answer: ["a"],
    explanation: "Replacing AB with DE and BC with EF in AC = AB + BC uses Substitution (a)."
  },
  {
    num: 15,
    inProofGroup: true,
    proofGroupEnd: true,
    proofStatementHtml: "<i>AC</i> = <i>DF</i>",
    choices: [
      { letter: "a", html: "a" }, { letter: "b", html: "b" }, { letter: "c", html: "c" }, { letter: "d", html: "d" }, { letter: "e", html: "e" }
    ],
    answer: ["a"],
    explanation: "Replacing DE + EF with DF in AC = DE + EF uses Substitution (a)."
  },
  // MC 16-19 shared diagram
  {
    num: 16,
    sharedHeader: "For #16 &ndash; 19 use the picture to the right.",
    sharedDiagramId: "mc16-19",
    prompt: "Name a pair of alternate interior angles.",
    choices: [
      { letter: "a", html: `${sym.ang}4 and ${sym.ang}5` },
      { letter: "b", html: `${sym.ang}4 and ${sym.ang}6` },
      { letter: "c", html: `${sym.ang}2 and ${sym.ang}8` },
      { letter: "d", html: `${sym.ang}1 and ${sym.ang}8` }
    ],
    answer: ["a"],
    explanation: "∠4 and ∠5 lie between lines g and h on opposite sides of transversal t, so they are alternate interior angles."
  },
  {
    num: 17,
    inSharedDiagram: "mc16-19",
    prompt: "Name a pair of consecutive interior angles.",
    choices: [
      { letter: "a", html: `${sym.ang}2 and ${sym.ang}7` },
      { letter: "b", html: `${sym.ang}3 and ${sym.ang}6` },
      { letter: "c", html: `${sym.ang}1 and ${sym.ang}5` },
      { letter: "d", html: `${sym.ang}3 and ${sym.ang}5` }
    ],
    answer: ["d"],
    explanation: "∠3 and ∠5 lie between lines g and h on the same (bottom) side of transversal t."
  },
  {
    num: 18,
    inSharedDiagram: "mc16-19",
    prompt: "Name a pair of corresponding angles.",
    choices: [
      { letter: "a", html: `${sym.ang}4 and ${sym.ang}5` },
      { letter: "b", html: `${sym.ang}2 and ${sym.ang}6` },
      { letter: "c", html: `${sym.ang}3 and ${sym.ang}5` },
      { letter: "d", html: `${sym.ang}1 and ${sym.ang}7` }
    ],
    answer: ["b"],
    explanation: "∠2 and ∠6 occupy the same relative position (top-left) at each intersection."
  },
  {
    num: 19,
    inSharedDiagram: "mc16-19",
    prompt: `Which of the following statements can be used to prove <i>g</i> ${sym.para} <i>h</i>?`,
    choices: [
      { letter: "a", html: `${sym.ang}1 ${sym.cong} ${sym.ang}4` },
      { letter: "b", html: `${sym.ang}3 ${sym.cong} ${sym.ang}5` },
      { letter: "c", html: `${sym.ang}2 ${sym.cong} ${sym.ang}7` },
      { letter: "d", html: `${sym.ang}5 ${sym.cong} ${sym.ang}8` }
    ],
    answer: ["c"],
    explanation: "∠2 and ∠7 are alternate exterior angles; if they are congruent, then g ∥ h by the Alternate Exterior Angles Converse."
  },
  {
    num: 20,
    prompt: "Use the picture to the right to find the value of <i>x</i>.",
    diagramId: "mc20",
    choices: [
      { letter: "a", html: "<i>x</i> = 31" },
      { letter: "b", html: "<i>x</i> = 20" },
      { letter: "c", html: "No Solution" },
      { letter: "d", html: "<i>x</i> = 14" }
    ],
    answer: ["b"],
    explanation: "Because u ∥ v, the 68° angle and (4x − 12)° are congruent alternate exterior angles: 4x − 12 = 68 → 4x = 80 → x = 20."
  },
  {
    num: 21,
    prompt: `In the picture to the right, can you determine <i>u</i> ${sym.para} <i>v</i> using the given markings?`,
    diagramId: "mc21",
    choices: [
      { letter: "a", html: `Yes, because corresponding right angles are congruent.` },
      { letter: "b", html: `Yes, <i>r</i> ${sym.para} <i>s</i> and <i>s</i> ${sym.para} <i>t</i>, so <i>u</i> ${sym.para} <i>v</i> by the Transitive Property.` },
      { letter: "c", html: `No, perpendicular lines can never be parallel.` },
      { letter: "d", html: `No, the angles marked are not touching the same transversal connecting <i>u</i> and <i>v</i>.` }
    ],
    answer: ["d"],
    explanation: "Right angles are marked along r and s on line u, and along t on line v. No single transversal connects u and v with marked right angles."
  },
  {
    num: 22,
    prompt: `Find <i>m</i>${sym.ang}<i>P</i>.`,
    diagramId: "mc22",
    choices: [
      { letter: "a", html: "38&deg;" },
      { letter: "b", html: "71&deg;" },
      { letter: "c", html: "104&deg;" },
      { letter: "d", html: "142&deg;" }
    ],
    answer: ["c"],
    explanation: "Since PQ ≅ PR, base angles ∠Q and ∠R are both 38°. Thus m∠P = 180° − 38° − 38° = 104°."
  },
  {
    num: 23,
    prompt: "What is the most specific classification for the triangle below?",
    diagramId: "mc23",
    choices: [
      { letter: "a", html: "Acute and Isosceles" },
      { letter: "b", html: "Right and Isosceles" },
      { letter: "c", html: "Right and Scalene" },
      { letter: "d", html: "Obtuse and Scalene" }
    ],
    answer: ["c"],
    explanation: "The triangle has one 90° angle (Right) and three unequal side lengths 5, 12, and 13 (Scalene)."
  },
  {
    num: 24,
    prompt: "Which of the following sets of three angle measures <strong>CAN</strong> form a triangle?",
    choices: [
      { letter: "a", html: "48&deg;, 53&deg;, 69&deg;" },
      { letter: "b", html: "35&deg;, 62&deg;, 83&deg;" },
      { letter: "c", html: "95&deg;, 45&deg;, 50&deg;" },
      { letter: "d", html: "28&deg;, 64&deg;, 78&deg;" }
    ],
    answer: ["b"],
    explanation: "A triangle's interior angles must sum to 180°: 35° + 62° + 83° = 180°."
  },
  {
    num: 25,
    prompt: "Given the following triangle, classify it by its angles.",
    diagramId: "mc25",
    choices: [
      { letter: "a", html: "Right Triangle" },
      { letter: "b", html: "Obtuse Triangle" },
      { letter: "c", html: "Equiangular Triangle" },
      { letter: "d", html: "Acute Triangle" }
    ],
    answer: ["d"],
    explanation: "Check c² vs a² + b²: 9² = 81 and 6² + 8² = 36 + 64 = 100. Because 9² < 6² + 8², the triangle is acute."
  },
  {
    num: 26,
    prompt: `Find <i>x</i>. Then, find the measure of the <strong>smallest</strong> angle in ${sym.tri}<i>DEF</i>.`,
    diagramId: "mc26",
    choices: [
      { letter: "a", html: "20&deg;" },
      { letter: "b", html: "44&deg;" },
      { letter: "c", html: "55&deg;" },
      { letter: "d", html: "81&deg;" }
    ],
    answer: ["b"],
    explanation: "(2x + 4) + (3x − 5) + (4x + 1) = 180 → 9x = 180 → x = 20. The angles are 44°, 55°, and 81°; the smallest is 44°."
  },
  {
    num: 27,
    prompt: "Solve for <i>x</i>.",
    diagramId: "mc27",
    choices: [
      { letter: "a", html: "<i>x</i> = 51&deg;" },
      { letter: "b", html: "<i>x</i> = 45&deg;" },
      { letter: "c", html: "<i>x</i> = 93&deg;" },
      { letter: "d", html: "<i>x</i> = 129&deg;" }
    ],
    answer: ["d"],
    explanation: "By the Exterior Angle Theorem, the exterior angle equals the sum of the two remote interior angles: x = 42° + 87° = 129°."
  },
  {
    num: 28,
    prompt: `Find the measure of <i>x</i>, given <i>k</i> ${sym.para} <i>l</i> and <i>m</i> ${sym.para} <i>n</i>.`,
    diagramId: "mc28",
    choices: [
      { letter: "a", html: "74&deg;" },
      { letter: "b", html: "106&deg;" },
      { letter: "c", html: "16&deg;" },
      { letter: "d", html: "None of the above." }
    ],
    answer: ["b"],
    explanation: "Since k ∥ l, 74° and x° are consecutive interior angles along transversal m, so x + 74 = 180 → x = 106°."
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
    answer: ["a"],
    explanation: "Figure B is a mirror image of Figure A flipped horizontally across a vertical line of reflection."
  },
  {
    num: 30,
    prompt: `${sym.tri}<i>PQR</i> has coordinates <i>P</i>(2, &minus;4), <i>Q</i>(6, 0), and <i>R</i>(&minus;3, 8). What are the coordinates of <i>R&prime;</i> after a dilation with a scale factor of ${sym.frac("5", "2")}?`,
    choices: [
      { letter: "a", html: `(&minus;${sym.frac("15", "2")}, 20)` },
      { letter: "b", html: "(5, &minus;10)" },
      { letter: "c", html: "(15, 0)" },
      { letter: "d", html: `(&minus;${sym.frac("6", "5")}, ${sym.frac("16", "5")})` },
      { letter: "e", html: "None of the above." }
    ],
    answer: ["a"],
    explanation: "Multiply R(−3, 8) by 5/2: (−3 · 5/2, 8 · 5/2) = (−15/2, 20)."
  },
  {
    num: 31,
    prompt: "What rule correctly represents the transformation from Figure A to Figure B?",
    diagramId: "mc31",
    choices: [
      { letter: "a", html: `(<i>x</i>, <i>y</i>) &rarr; (<i>x</i>, &minus;<i>y</i>) &rarr; (${sym.frac("1", "2")}<i>x</i>, ${sym.frac("1", "2")}<i>y</i>)` },
      { letter: "b", html: `(<i>x</i>, <i>y</i>) &rarr; (${sym.frac("1", "2")}<i>x</i>, ${sym.frac("1", "2")}<i>y</i>) &rarr; (<i>x</i>, <i>y</i> &minus; 8)` },
      { letter: "c", html: `(<i>x</i>, <i>y</i>) &rarr; (<i>x</i>, <i>y</i> &minus; 8) &rarr; (${sym.frac("1", "2")}<i>x</i>, ${sym.frac("1", "2")}<i>y</i>)` },
      { letter: "d", html: `(<i>x</i>, <i>y</i>) &rarr; (&minus;<i>x</i>, &minus;<i>y</i>) &rarr; (${sym.frac("1", "2")}<i>x</i>, ${sym.frac("1", "2")}<i>y</i>)` },
      { letter: "e", html: "None of the above" }
    ],
    answer: ["c"],
    explanation: "Translating Figure A down 8 units maps (2, 2), (6, 2), (6, 6), (2, 4) to (2, −6), (6, −6), (6, −2), (2, −4); dilating by 1/2 yields (1, −3), (3, −3), (3, −1), (1, −2) = Figure B."
  },
  {
    num: 32,
    prompt: "The point <i>B</i>(&minus;7, 15) is reflected over the <i>y</i>-axis. What are the coordinates of <i>B&prime;</i>?",
    choices: [
      { letter: "a", html: "(&minus;7, &minus;15)" },
      { letter: "b", html: "(7, 15)" },
      { letter: "c", html: "(7, &minus;15)" },
      { letter: "d", html: "(15, &minus;7)" }
    ],
    answer: ["b"],
    explanation: "Reflecting across the y-axis negates the x-coordinate: (−7, 15) → (7, 15)."
  },
  {
    num: 33,
    prompt: "Given the rotation at the right, find the value of <i>x</i> and <i>y</i>.",
    diagramId: "mc33",
    choices: [
      { letter: "a", html: "<i>x</i> = 3.4, <i>y</i> = 14" },
      { letter: "b", html: "<i>x</i> = 3.4, <i>y</i> = 31" },
      { letter: "c", html: "<i>x</i> = 3.0, <i>y</i> = 14" },
      { letter: "d", html: "<i>x</i> = 3.0, <i>y</i> = 31" }
    ],
    answer: ["a"],
    explanation: "Matching corresponding parts of the rotated congruent triangles: hypotenuse 6x = 20.4 → x = 3.4, and angle between long leg (18.0) and hypotenuse is 2y = 28 → y = 14."
  },
  {
    num: 34,
    multiSelect: true,
    prompt: "Which sequences of transformations will map Figure A onto Figure B? <strong>Choose all that apply.</strong>",
    diagramId: "mc34",
    choices: [
      { letter: "a", html: `Translate Figure A to the right 8 units, and then dilate that result with a scale factor of ${sym.frac("1", "2")} centered at the origin.` },
      { letter: "b", html: `Reflect Figure A over the <i>y</i>-axis, and then dilate that result with a scale factor of ${sym.frac("1", "2")} centered at the origin.` },
      { letter: "c", html: `Dilate Figure A with a scale factor of ${sym.frac("1", "2")} centered at the origin, and then translate that result to the right 4 units.` },
      { letter: "d", html: `Rotate Figure A 90&deg; clockwise about the origin, and then dilate that result with a scale factor of ${sym.frac("1", "2")} centered at the origin.` }
    ],
    answer: ["a", "c"],
    explanation: "Both (a) (x + 8, y) → (½(x+8), ½y) = (½x + 4, ½y) and (c) (½x, ½y) → (½x + 4, ½y) map Figure A onto Figure B."
  },
  {
    num: 35,
    prompt: "Choose the congruence statement for the triangles below.",
    diagramId: "mc35",
    choices: [
      { letter: "a", html: `${sym.tri}<i>DEF</i> ${sym.cong} ${sym.tri}<i>PQR</i>` },
      { letter: "b", html: `${sym.tri}<i>DEF</i> ${sym.cong} ${sym.tri}<i>RPQ</i>` },
      { letter: "c", html: `${sym.tri}<i>DEF</i> ${sym.cong} ${sym.tri}<i>QPR</i>` },
      { letter: "d", html: `${sym.tri}<i>DEF</i> ${sym.cong} ${sym.tri}<i>QRP</i>` }
    ],
    answer: ["d"],
    explanation: "Matching corresponding vertices by angle measures and side ticks gives D ↔ Q (42°), E ↔ R (75°), and F ↔ P (63°), so △DEF ≅ △QRP."
  },
  {
    num: 36,
    prompt: "Which congruence property would be used to prove the two triangles below are congruent?",
    givenInline: `<strong>Given:</strong> ${sym.ang}<i>P</i> ${sym.cong} ${sym.ang}<i>S</i> and ${sym.seg("QT")} ${sym.cong} ${sym.seg("RT")}<br><strong>Prove:</strong> ${sym.tri}<i>PQT</i> ${sym.cong} ${sym.tri}<i>SRT</i>`,
    diagramId: "mc36",
    choices: [
      { letter: "a", html: "SSS Congruence Property" },
      { letter: "b", html: "SAS Congruence Property" },
      { letter: "c", html: "AAS Congruence Property" },
      { letter: "d", html: "ASA Congruence Property" },
      { letter: "e", html: "HL Congruence Property" }
    ],
    answer: ["c"],
    explanation: "Given ∠P ≅ ∠S, vertical angles ∠PTQ ≅ ∠STR, and non-included sides QT ≅ RT, the triangles are congruent by AAS."
  },
  {
    num: 37,
    prompt: "Refer to the picture below. To prove the triangles are congruent, you would first state the givens and then use the ________ to show a pair of angles are congruent.",
    givenInline: `<strong>Given:</strong> ${sym.seg("MP")} ${sym.cong} ${sym.seg("QP")} and ${sym.seg("NP")} ${sym.cong} ${sym.seg("RP")}`,
    diagramId: "mc37",
    choices: [
      { letter: "a", html: "Reflexive Property" },
      { letter: "b", html: "Alternate Interior Angles Theorem" },
      { letter: "c", html: "Definition of Segment Bisector" },
      { letter: "d", html: "Vertical Angles Property" },
      { letter: "e", html: "Definition of Angle Bisector" }
    ],
    answer: ["d"],
    explanation: "With two pairs of congruent sides meeting at P, the included angles ∠MPN and ∠QPR are congruent by the Vertical Angles Property (allowing SAS)."
  },
  {
    num: 38,
    prompt: "Choose the answer option that correctly fills in the blank: <i>HK</i> ____ <i>MN</i>.",
    diagramId: "mc38",
    choices: [
      { letter: "a", html: "&lt;" },
      { letter: "b", html: "&gt;" },
      { letter: "c", html: sym.cong },
      { letter: "d", html: "None of the Above" }
    ],
    answer: ["a"],
    explanation: "Because GH ≅ LM and GK ≅ LN while m∠G (32°) < m∠L (84°), the Hinge Theorem gives HK < MN."
  },
  {
    num: 39,
    prompt: "Find <i>SP</i>.",
    diagramId: "mc39",
    choices: [
      { letter: "a", html: "<i>SP</i> = 28" },
      { letter: "b", html: "<i>SP</i> = 18" },
      { letter: "c", html: "<i>SP</i> = 9" },
      { letter: "d", html: "None of the Above" }
    ],
    answer: ["c"],
    explanation: "Because S lies on the angle bisector of ∠PQR (two 28° angles) and SP ⊥ QP, SR ⊥ QR, the Angle Bisector Theorem gives SP = SR = 9."
  }
];

return { createCoordGridSvg, sym, getDiagramSvg, FREE_RESPONSE, MULTIPLE_CHOICE };
});
