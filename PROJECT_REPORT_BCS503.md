# Assignment 2 — Project Report
## Compiler Syntax Analysis Using Context-Free Grammar

- **Course Title:** Theory of Computation
- **Course Code:** BCS503
- **Team Size:** 02 Students
- **Application Type:** Full-Stack Web Application (MERN Stack)

---

## 1. Problem Statement
Modern compilers rely on syntax analyzers (parsers) to verify whether a stream of tokens produced by a lexical analyzer conforms to the grammatical rules of a programming language. Manually verifying derivations, computing FIRST/FOLLOW sets, constructing LL(1) parsing tables, and drawing parse trees is tedious and error-prone. This project implements a practical, interactive web-based **Syntax Analyzer** powered by **Context-Free Grammars (CFGs)** without using JFLAP.

## 2. Objectives
1. To formalize programming language constructs (expressions, balanced parentheses, assignments) using a Context-Free Grammar $G = (V, T, P, S)$.
2. To implement a **Lexical Analyzer** that tokenizes input strings using regular-expression-based rules.
3. To automate **FIRST**, **FOLLOW**, and **LL(1) Parsing Table** generation and detect grammar ambiguity/conflicts.
4. To execute **LL(1) top-down predictive parsing** and visualize the resulting **Parse Tree**, **Stack Trace**, **LMD**, and **RMD**.
5. To persist custom grammars and analysis history using MongoDB.

## 3. Connection to Theory of Computation (TOC)
| TOC Concept | Implementation in Project |
| :--- | :--- |
| **Regular Expressions / Finite Automata** | `server/engine/lexer.js` matches identifiers, numbers, operators, and parentheses to generate tokens. |
| **Context-Free Grammar $G=(V, T, P, S)$** | `server/engine/cfgParser.js` parses user-defined production rules $P$, automatically distinguishing non-terminals $V$, terminals $T$, and start symbol $S$. |
| **FIRST & FOLLOW Sets** | Fixed-point iterative algorithms compute `FIRST(X)` and `FOLLOW(A)` handling $\varepsilon$-productions. |
| **Pushdown Automaton / Stack Machine** | The LL(1) parser simulates a deterministic stack machine pushing RHS symbols in reverse order and matching terminals. |
| **Parse Trees & Derivations** | Every production expansion constructs a node in the Concrete Syntax Tree (CST) rendered via `ParseTreeSVG.jsx`. |
| **Ambiguity & Conflicts** | If a table cell `M[A, a]` contains more than one production rule, the system flags an LL(1) conflict (e.g., ambiguous grammar `E -> E + E | E * E | id`). |

## 4. Test Cases & Expected Outputs
| # | Grammar Preset | Input String | Expected Result | TOC Feature Demonstrated |
| :- | :--- | :--- | :--- | :--- |
| 1 | Arithmetic Expressions (LL(1)) | `id + id * id` | **Accepted** | Operator precedence (`*` deeper than `+`), Parse Tree |
| 2 | Arithmetic Expressions (LL(1)) | `( id + id ) * id` | **Accepted** | Nested parentheses |
| 3 | Arithmetic Expressions (LL(1)) | `id + * id` | **Rejected** | Syntax error detection in LL(1) table |
| 4 | Balanced Parentheses | `( ( ) ) ( )` | **Accepted** | Context-free nesting (non-regular language) |
| 5 | Balanced Parentheses | `( ( )` | **Rejected** | Unmatched parenthesis error at end-of-input `$` |
| 6 | Ambiguous Grammar | `id + id * id` | **LL(1) Conflict** | Left recursion & ambiguity detection |

## 5. System Architecture
- **Frontend (`client/`):** React 19, Vite, Tailwind CSS v4, Lucide Icons, custom SVG Tree Layout engine.
- **Backend (`server/`):** Node.js, Express.js REST API, custom Lexer & LL(1) CFG Parser engine.
- **Database:** MongoDB via Mongoose (`Grammar` and `ParseHistory` collections), with automatic in-memory fallback.

## 6. Conclusion
The project successfully bridges abstract Theory of Computation principles (CFG, FIRST/FOLLOW, LL(1) parsing, stack machines, and parse trees) with real-world compiler front-end engineering in a modern, interactive MERN web application.
