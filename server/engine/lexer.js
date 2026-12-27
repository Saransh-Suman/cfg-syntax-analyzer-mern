/**
 * Lexical Analyzer (Tokenizer) for Compiler Syntax Analysis
 * Converts raw input string into structured tokens using RegExp rules.
 */
function tokenize(input) {
  const tokens = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    // Skip whitespace
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    // Two-character or word tokens
    if (/[a-zA-Z_]/.test(ch)) {
      let start = i;
      while (i < input.length && /[a-zA-Z0-9_]/.test(input[i])) i++;
      const lexeme = input.slice(start, i);
      tokens.push({
        type: lexeme === 'id' ? 'ID' : 'ID',
        lexeme,
        grammarSymbol: lexeme === 'id' ? 'id' : 'id',
        pos: start
      });
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch)) {
      let start = i;
      while (i < input.length && /[0-9.]/.test(input[i])) i++;
      const lexeme = input.slice(start, i);
      tokens.push({
        type: 'NUMBER',
        lexeme,
        grammarSymbol: 'num',
        pos: start
      });
      continue;
    }

    // Single-character symbols & operators
    const singleMap = {
      '+': 'PLUS',
      '-': 'MINUS',
      '*': 'MUL',
      '/': 'DIV',
      '(': 'LPAREN',
      ')': 'RPAREN',
      '=': 'ASSIGN',
      ';': 'SEMI'
    };

    if (singleMap[ch]) {
      tokens.push({
        type: singleMap[ch],
        lexeme: ch,
        grammarSymbol: ch,
        pos: i
      });
      i++;
      continue;
    }

    // Unknown token
    tokens.push({
      type: 'UNKNOWN',
      lexeme: ch,
      grammarSymbol: ch,
      pos: i
    });
    i++;
  }

  return tokens;
}

module.exports = { tokenize };
