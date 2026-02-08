# Beam Problem Builder & Solver

An interactive educational tool for practicing beam analysis problems from Mechanics of Materials.

## Features

- **Build Custom Problems**: Create beam problems with point loads, distributed loads, and applied moments
- **Automatic Solver**: Calculates reactions, shear diagrams, and moment diagrams
- **Practice Mode**: Test yourself with auto-grading
- **Step-by-Step Solutions**: See detailed solution explanations
- **Export**: Save as PDF or share via link
- **100% Free**: No backend, runs entirely in your browser

## How to Use

### Option 1: Direct Open
Simply open `index.html` in your web browser.

### Option 2: Local Server
```bash
python3 -m http.server 8000
```
Then open: http://localhost:8000

## Problem Types

### 5.1: Shear & Moment Diagrams
- Calculate support reactions
- Generate V(x) and M(x) diagrams
- Find maximum values and locations

### 5.3: Beam Design for Bending
- Determine required section modulus
- Select appropriate cross-section dimensions
- Verify stress limits with safety factors

## Sign Conventions

- **Loads**: Negative = downward, Positive = upward
- **Shear**: Positive per standard beam convention
- **Moment**: Positive = sagging (compression on top)

## Examples Included

1. Simple point load at center
2. Multiple point loads with distributed load
3. Design problem with allowable stress

## Technology

- Pure JavaScript (no frameworks)
- HTML5 Canvas for diagrams
- KaTeX for math rendering
- Client-side only (works offline)

## License

MIT
