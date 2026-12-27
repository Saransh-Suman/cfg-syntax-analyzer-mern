/**
 * Context-Free Grammar (CFG) Engine & LL(1) Predictive Parser
 * Implements:
 *  - Grammar parsing (A -> α | β)
 *  - FIRST & FOLLOW set computation
 *  - LL(1) Parsing Table construction & conflict detection
 *  - Step-by-step LL(1) stack parsing
 *  - Parse Tree (CST) generation
 *  - Leftmost Derivation (LMD)
 */

const EPS = 'ε';
const EOF = '$';

function parseGrammar(rulesText, explicitStart = null) {
  const productions = {};
  const nonTerminals = new Set();
  const order = [];

  const lines = rulesText
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && !l.startsWith('//'));

  for (const line of lines) {
    const arrowIdx = line.indexOf('->');
    if (arrowIdx === -1) continue;
    const lhs = line.slice(0, arrowIdx).trim();
    const rhsPart = line.slice(arrowIdx + 2).trim();
    if (!lhs || !rhsPart) continue;

    if (!nonTerminals.has(lhs)) {
      nonTerminals.add(lhs);
      order.push(lhs);
      productions[lhs] = [];
    }

    const alts = rhsPart.split('|').map((a) => a.trim());
    for (const alt of alts) {
      if (alt === 'eps' || alt === 'epsilon' || alt === EPS || alt === '') {
        productions[lhs].push([EPS]);
      } else {
        productions[lhs].push(alt.split(/\s+/));
      }
    }
  }

  const terminals = new Set();
  for (const lhs of order) {
    for (const rhs of productions[lhs]) {
      for (const sym of rhs) {
        if (sym !== EPS && !nonTerminals.has(sym)) {
          terminals.add(sym);
        }
      }
    }
  }

  const startSymbol = explicitStart && nonTerminals.has(explicitStart) ? explicitStart : order[0] || '';

  return {
    startSymbol,
    nonTerminals: order,
    terminals: Array.from(terminals),
    productions
  };
}

function computeFirst(grammar) {
  const first = {};
  for (const nt of grammar.nonTerminals) first[nt] = new Set();
  for (const t of grammar.terminals) first[t] = new Set([t]);

  let changed = true;
  while (changed) {
    changed = false;
    for (const lhs of grammar.nonTerminals) {
      for (const rhs of grammar.productions[lhs]) {
        if (rhs.length === 1 && rhs[0] === EPS) {
          if (!first[lhs].has(EPS)) {
            first[lhs].add(EPS);
            changed = true;
          }
          continue;
        }
        let allNullable = true;
        for (const sym of rhs) {
          const symFirst = first[sym] || new Set([sym]);
          for (const f of symFirst) {
            if (f !== EPS && !first[lhs].has(f)) {
              first[lhs].add(f);
              changed = true;
            }
          }
          if (!symFirst.has(EPS)) {
            allNullable = false;
            break;
          }
        }
        if (allNullable && !first[lhs].has(EPS)) {
          first[lhs].add(EPS);
          changed = true;
        }
      }
    }
  }

  const result = {};
  for (const nt of grammar.nonTerminals) {
    result[nt] = Array.from(first[nt]);
  }
  return result;
}

function firstOfSequence(seq, firstSets, nonTerminalsSet) {
  const res = new Set();
  if (!seq || seq.length === 0 || (seq.length === 1 && seq[0] === EPS)) {
    res.add(EPS);
    return res;
  }
  let allNullable = true;
  for (const sym of seq) {
    const f = nonTerminalsSet.has(sym) ? new Set(firstSets[sym] || []) : new Set([sym]);
    for (const item of f) {
      if (item !== EPS) res.add(item);
    }
    if (!f.has(EPS)) {
      allNullable = false;
      break;
    }
  }
  if (allNullable) res.add(EPS);
  return res;
}

function computeFollow(grammar, firstSets) {
  const follow = {};
  const ntSet = new Set(grammar.nonTerminals);
  for (const nt of grammar.nonTerminals) follow[nt] = new Set();
  if (grammar.startSymbol) follow[grammar.startSymbol].add(EOF);

  let changed = true;
  while (changed) {
    changed = false;
    for (const lhs of grammar.nonTerminals) {
      for (const rhs of grammar.productions[lhs]) {
        for (let i = 0; i < rhs.length; i++) {
          const B = rhs[i];
          if (!ntSet.has(B)) continue;
          const beta = rhs.slice(i + 1);
          const firstBeta = firstOfSequence(beta, firstSets, ntSet);
          for (const f of firstBeta) {
            if (f !== EPS && !follow[B].has(f)) {
              follow[B].add(f);
              changed = true;
            }
          }
          if (firstBeta.has(EPS) || beta.length === 0) {
            for (const f of follow[lhs]) {
              if (!follow[B].has(f)) {
                follow[B].add(f);
                changed = true;
              }
            }
          }
        }
      }
    }
  }

  const result = {};
  for (const nt of grammar.nonTerminals) {
    result[nt] = Array.from(follow[nt]);
  }
  return result;
}

function buildLL1Table(grammar, firstSets, followSets) {
  const table = {};
  const conflicts = [];
  const ntSet = new Set(grammar.nonTerminals);
  const cols = [...grammar.terminals, EOF];

  for (const nt of grammar.nonTerminals) {
    table[nt] = {};
    for (const t of cols) table[nt][t] = [];
  }

  for (const lhs of grammar.nonTerminals) {
    for (const rhs of grammar.productions[lhs]) {
      const firstRhs = firstOfSequence(rhs, firstSets, ntSet);
      for (const t of firstRhs) {
        if (t !== EPS) {
          if (!table[lhs][t]) table[lhs][t] = [];
          table[lhs][t].push(rhs);
        }
      }
      if (firstRhs.has(EPS)) {
        for (const b of followSets[lhs] || []) {
          if (!table[lhs][b]) table[lhs][b] = [];
          table[lhs][b].push(rhs);
        }
      }
    }
  }

  for (const nt of grammar.nonTerminals) {
    for (const t of cols) {
      if (table[nt][t].length > 1) {
        conflicts.push({
          nonTerminal: nt,
          terminal: t,
          entries: table[nt][t].map((r) => `${nt} -> ${r.join(' ')}`)
        });
      }
    }
  }

  // Detect direct left recursion
  const leftRecursion = [];
  for (const lhs of grammar.nonTerminals) {
    for (const rhs of grammar.productions[lhs]) {
      if (rhs[0] === lhs) {
        leftRecursion.push(`${lhs} -> ${rhs.join(' ')}`);
      }
    }
  }

  return { table, columns: cols, conflicts, leftRecursion, isLL1: conflicts.length === 0 && leftRecursion.length === 0 };
}

function analyzeInput(rulesText, startSymbol, tokens) {
  const grammar = parseGrammar(rulesText, startSymbol);
  if (!grammar.startSymbol) {
    return {
      accepted: false,
      message: 'No valid grammar rules found.',
      grammar,
      first: {},
      follow: {},
      ll1: { table: {}, columns: [], conflicts: [], leftRecursion: [], isLL1: false },
      steps: [],
      derivation: [],
      parseTree: null
    };
  }

  const first = computeFirst(grammar);
  const follow = computeFollow(grammar, first);
  const ll1 = buildLL1Table(grammar, first, follow);

  // Map tokens to grammar symbols (try exact lexeme first, then grammarSymbol)
  const termSet = new Set(grammar.terminals);
  const inputSymbols = tokens.map((tok) => {
    if (termSet.has(tok.lexeme)) return tok.lexeme;
    if (termSet.has(tok.grammarSymbol)) return tok.grammarSymbol;
    return tok.lexeme;
  });
  inputSymbols.push(EOF);

  if (!ll1.isLL1) {
    return {
      accepted: false,
      message: ll1.leftRecursion.length > 0
        ? `Grammar is not LL(1): Left recursion detected (${ll1.leftRecursion.join(', ')}).`
        : `Grammar is not LL(1): ${ll1.conflicts.length} parsing table conflict(s) detected.`,
      grammar,
      first,
      follow,
      ll1,
      steps: [],
      derivation: [],
      parseTree: null
    };
  }

  // Build parse tree nodes alongside stack
  let nodeIdCounter = 1;
  const root = { id: nodeIdCounter++, symbol: grammar.startSymbol, isTerminal: false, children: [] };

  const stack = [
    { symbol: EOF, node: null },
    { symbol: grammar.startSymbol, node: root }
  ];
  let idx = 0;
  const steps = [];
  const derivation = [grammar.startSymbol];
  let currentSentential = [grammar.startSymbol];
  let accepted = false;
  let message = '';
  const ntSet = new Set(grammar.nonTerminals);
  const MAX_STEPS = 200;

  while (steps.length < MAX_STEPS) {
    const topObj = stack[stack.length - 1];
    const top = topObj.symbol;
    const lookahead = inputSymbols[idx];
    const stackStr = stack.map((s) => s.symbol).join(' ');
    const inputStr = inputSymbols.slice(idx).join(' ');

    if (top === EOF && lookahead === EOF) {
      steps.push({ step: steps.length + 1, stack: stackStr, input: inputStr, action: 'Accept' });
      accepted = true;
      message = 'Input string accepted! Syntax is valid according to the CFG.';
      break;
    }

    if (!ntSet.has(top)) {
      if (top === lookahead) {
        steps.push({ step: steps.length + 1, stack: stackStr, input: inputStr, action: `Match '${lookahead}'` });
        stack.pop();
        idx++;
      } else {
        steps.push({
          step: steps.length + 1,
          stack: stackStr,
          input: inputStr,
          action: `Syntax Error: expected '${top}', got '${lookahead}'`
        });
        message = `Syntax Error at token '${lookahead}': expected '${top}'.`;
        break;
      }
    } else {
      const cell = (ll1.table[top] && ll1.table[top][lookahead]) || [];
      if (cell.length === 0) {
        steps.push({
          step: steps.length + 1,
          stack: stackStr,
          input: inputStr,
          action: `Syntax Error: no rule for M[${top}, ${lookahead}]`
        });
        message = `Syntax Error: unexpected token '${lookahead}' while expanding '${top}'.`;
        break;
      }
      const prod = cell[0];
      steps.push({
        step: steps.length + 1,
        stack: stackStr,
        input: inputStr,
        action: `${top} -> ${prod.join(' ')}`
      });

      // Update leftmost derivation
      const replaceIdx = currentSentential.indexOf(top);
      if (replaceIdx !== -1) {
        const replacement = prod.length === 1 && prod[0] === EPS ? [] : prod;
        currentSentential = [
          ...currentSentential.slice(0, replaceIdx),
          ...replacement,
          ...currentSentential.slice(replaceIdx + 1)
        ];
        derivation.push(currentSentential.length > 0 ? currentSentential.join(' ') : EPS);
      }

      stack.pop();
      const childNodes = prod.map((sym) => ({
        id: nodeIdCounter++,
        symbol: sym,
        isTerminal: sym === EPS || !ntSet.has(sym),
        children: []
      }));
      topObj.node.children = childNodes;

      if (!(prod.length === 1 && prod[0] === EPS)) {
        for (let j = childNodes.length - 1; j >= 0; j--) {
          stack.push({ symbol: childNodes[j].symbol, node: childNodes[j] });
        }
      }
    }
  }

  if (steps.length >= MAX_STEPS) {
    message = 'Parsing aborted: exceeded maximum step limit.';
  }

  return {
    accepted,
    message,
    grammar,
    first,
    follow,
    ll1,
    steps,
    derivation,
    parseTree: accepted ? root : root
  };
}

module.exports = { parseGrammar, computeFirst, computeFollow, buildLL1Table, analyzeInput };
