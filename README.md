# Compiler Syntax Analysis Using Context-Free Grammar (MERN Stack)

**Course:** Theory of Computation (BCS503) — Assignment 2: TOC Application Development  
**Stack:** MongoDB · Express.js · React (Vite + Tailwind CSS v4) · Node.js  

## Features
1. **Lexical Analyzer (Tokenizer):** Converts raw input expressions and statements into typed token streams (`ID`, `NUM`, `OP`, `LPAREN`, `RPAREN`, etc.) with exact character positions.
2. **Context-Free Grammar (CFG) Engine:**
   - Parses custom CFG rules in `A -> α | β` notation.
   - Automatically computes **FIRST** and **FOLLOW** sets using fixed-point iteration.
   - Builds the **LL(1) Predictive Parsing Table** and detects **LL(1) conflicts / ambiguity**.
3. **Top-Down LL(1) Stack Parser:** Executes step-by-step stack-based parsing (`Stack | Input | Action`) with accept/error diagnostics.
4. **Interactive SVG Parse Tree Visualizer:** Renders hierarchical Concrete Syntax Trees (CST) with smooth, responsive SVG layout.
5. **LMD & RMD Derivations:** Displays Leftmost Derivation (LMD) and Rightmost Derivation (RMD) sequences.
6. **MongoDB Persistence:** Saves custom grammars and parse history (includes automatic in-memory fallback if MongoDB is not running locally).

## Quick Start

### 1. Backend (Express + Node + MongoDB)
```bash
cd server
npm install
npm run dev
```
The backend runs on `http://localhost:5000`.  
*(Optional)* Copy `.env.example` to `.env` and set `MONGO_URI` if using MongoDB Atlas or local `mongod`. If MongoDB is unavailable, the server gracefully falls back to an in-memory store so the demo always works.

### 2. Frontend (React + Vite + Tailwind CSS v4)
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Project Structure
```
cfg-syntax-analyzer-mern/
├── server/
│   ├── server.js
│   ├── models/
│   │   ├── Grammar.js
│   │   └── ParseHistory.js
│   ├── engine/
│   │   ├── lexer.js
│   │   └── cfgParser.js
│   ├── data/
│   │   └── presets.js
│   └── routes/
│       └── api.js
├── client/
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── index.css
│       ├── App.jsx
│       └── components/
│           ├── Navbar.jsx
│           └── ParseTreeSVG.jsx
├── PROJECT_REPORT_BCS503.md
└── README.md
```
