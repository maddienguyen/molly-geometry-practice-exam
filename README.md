# Geometry Semester 1 Practice Exam (Form B)

An interactive practice exam website and printable 13-page PDF study guide covering **Geometry Semester 1** (**11 Free Response** + **39 Multiple Choice** = **50 questions**), complete with custom vector geometric diagrams, interactive coordinate planes, instant grading, and a verified Answer Key.

## Links

- **Form B — Interactive Exam Website:** https://maddienguyen.github.io/molly-geometry-practice-exam/
- **Form B — Printable PDF (with Answer Key):** [Geometry_Semester_1_Practice_Exam_Form_B.pdf](./Geometry_Semester_1_Practice_Exam_Form_B.pdf)
- **Form C (with Challenge Questions) — Interactive Exam Website:** https://maddienguyen.github.io/molly-geometry-practice-exam/form-c/
- **Form C (with Challenge Questions) — Printable PDF:** [form-c/Geometry_Semester_1_Practice_Exam_Form_C.pdf](./form-c/Geometry_Semester_1_Practice_Exam_Form_C.pdf)

## Features

- **50 Verified Problems** matching Geometry Semester 1 difficulty and topics (Midpoint & Distance Formulas, Logic & Conditional Statements, Parallel Lines & Proofs, Triangle Inequalities, Rigid Transformations & Dilations, HL & Triangle Congruence Proofs, Linear Equations & Slopes, and more).
- **Interactive Coordinate Grids** (FR #6, #7, #8, #11): click directly on the coordinate plane to plot points, triangles, dilations, and lines.
- **Instant Auto-Grading & Worked Answer Key:** click **Check My Answers** for a live breakdown (`0–50`), or view/hide the complete **Answer Key & Worked Solutions** at the bottom of the exam.
- **13-Page Printable PDF:** US Letter classroom formatting with blank work spaces, word banks, proof tables, and pages 11–13 dedicated to worked solutions and solution graphs.

## Verification & Rebuilding

- Verify all 50 problems, answers, and SVG diagrams:
  ```bash
  node verify-exam.mjs
  ```
- Regenerate the PDF from `exam-data.js` (requires Node.js and Google Chrome):
  ```bash
  node build-pdf.mjs
  ```
