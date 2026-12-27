export const presets = [
  {
    id: 'expr-ll1',
    name: 'Arithmetic Expressions (LL(1))',
    description: 'Left-recursion eliminated expression grammar supporting +, *, and parentheses with correct precedence.',
    startSymbol: 'E',
    rulesText: `E  -> T E'
E' -> + T E' | ε
T  -> F T'
T' -> * F T' | ε
F  -> ( E ) | id`,
    sampleInput: 'id + id * ( id + id )',
    testCases: [
      { input: 'id + id * id', expected: 'Accept', note: 'Operator precedence' },
      { input: '( id + id ) * id', expected: 'Accept', note: 'Nested grouping' },
      { input: 'id + * id', expected: 'Reject', note: 'Unexpected operator *' },
      { input: '( id + id', expected: 'Reject', note: 'Missing closing parenthesis' }
    ]
  },
  {
    id: 'balanced-parens',
    name: 'Balanced Parentheses',
    description: 'Classic non-regular Context-Free Language generating all properly nested parentheses.',
    startSymbol: 'S',
    rulesText: `S -> ( S ) S | ε`,
    sampleInput: '( ( ) ) ( )',
    testCases: [
      { input: '( ( ) )', expected: 'Accept', note: 'Properly nested' },
      { input: '( ) ( )', expected: 'Accept', note: 'Concatenated pairs' },
      { input: '( ( )', expected: 'Reject', note: 'Unbalanced opening paren' },
      { input: ') (', expected: 'Reject', note: 'Closing before opening' }
    ]
  },
  {
    id: 'simple-stmt',
    name: 'Assignment Statement Grammar',
    description: 'Mini-compiler grammar for variable assignments with expressions.',
    startSymbol: 'S',
    rulesText: `S  -> id = E ;
E  -> T E'
E' -> + T E' | ε
T  -> num | id`,
    sampleInput: 'x = 10 + y ;',
    testCases: [
      { input: 'x = 10 + y ;', expected: 'Accept', note: 'Valid assignment' },
      { input: 'a = b ;', expected: 'Accept', note: 'Direct copy' },
      { input: 'x = 10 + ;', expected: 'Reject', note: 'Missing operand' }
    ]
  },
  {
    id: 'ambiguous-expr',
    name: 'Ambiguous Expression (Conflict Demo)',
    description: 'Demonstrates left recursion and LL(1) table conflicts when grammar is ambiguous.',
    startSymbol: 'E',
    rulesText: `E -> E + E | E * E | id`,
    sampleInput: 'id + id * id',
    testCases: [
      { input: 'id + id * id', expected: 'Conflict', note: 'Multiple productions in M[E, id]' }
    ]
  }
];
