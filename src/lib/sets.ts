export type SetExpression =
  | { type: 'set'; name: string }
  | { type: 'union' | 'intersection' | 'difference'; left: SetExpression; right: SetExpression }
  | { type: 'complement'; value: SetExpression }

export type CardinalityEquation = { expression: string; value: number }

export type CardinalityResult =
  | { status: 'unique'; value: number; explanation: string }
  | { status: 'underdetermined'; explanation: string }
  | { status: 'inconsistent'; explanation: string }

const tokenize = (source: string) => {
  const tokens: string[] = []
  const matcher = /\s*([A-Za-z_][A-Za-z0-9_]*|∪|∩|\\|\(|\)|-|\^|&|′|'|ᶜ)/gy
  let position = 0
  while (position < source.length) {
    matcher.lastIndex = position
    const match = matcher.exec(source)
    if (!match) throw new Error(`Símbolo inválido perto de “${source.slice(position)}”.`)
    tokens.push(match[1])
    position = matcher.lastIndex
  }
  return tokens
}

export function parseSetExpression(source: string): SetExpression {
  const tokens = tokenize(source.replace(/[|]/g, ''))
  let index = 0

  const parsePrimary = (): SetExpression => {
    const token = tokens[index]
    if (!token) throw new Error('A expressão está incompleta.')
    if (token === '(') {
      index += 1
      const expression = parseUnion()
      if (tokens[index] !== ')') throw new Error('Falta fechar um parêntese.')
      index += 1
      return expression
    }
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(token)) {
      throw new Error(`Esperava o nome de um conjunto, mas encontrei “${token}”.`)
    }
    index += 1
    return { type: 'set', name: token }
  }

  const parseUnary = (): SetExpression => {
    let expression = parsePrimary()
    while (tokens[index] === "'" || tokens[index] === '′' || tokens[index] === 'ᶜ') {
      expression = { type: 'complement', value: expression }
      index += 1
    }
    return expression
  }

  const parseIntersection = (): SetExpression => {
    let expression = parseUnary()
    while (tokens[index] === '∩' || tokens[index] === '^' || tokens[index] === '&' || tokens[index] === '\\' || tokens[index] === '-') {
      const operator = tokens[index++]
      const right = parseUnary()
      expression = operator === '∩' || operator === '^' || operator === '&'
        ? { type: 'intersection', left: expression, right }
        : { type: 'difference', left: expression, right }
    }
    return expression
  }

  const parseUnion = (): SetExpression => {
    let expression = parseIntersection()
    while (tokens[index] === '∪' || tokens[index]?.toUpperCase() === 'U') {
      index += 1
      expression = { type: 'union', left: expression, right: parseIntersection() }
    }
    return expression
  }

  if (tokens.length === 0) throw new Error('Digite uma expressão, por exemplo A ^ B.')
  const result = parseUnion()
  if (index !== tokens.length) throw new Error(`Não consegui interpretar “${tokens[index]}”.`)
  return result
}

function contains(expression: SetExpression, mask: number, indexes: Map<string, number>): boolean {
  switch (expression.type) {
    case 'set': {
      const bit = indexes.get(expression.name)
      if (bit === undefined) throw new Error(`O conjunto ${expression.name} não está na lista.`)
      return (mask & (1 << bit)) !== 0
    }
    case 'union':
      return contains(expression.left, mask, indexes) || contains(expression.right, mask, indexes)
    case 'intersection':
      return contains(expression.left, mask, indexes) && contains(expression.right, mask, indexes)
    case 'difference':
      return contains(expression.left, mask, indexes) && !contains(expression.right, mask, indexes)
    case 'complement':
      return !contains(expression.value, mask, indexes)
  }
}

function coefficients(expression: SetExpression, setNames: string[]) {
  const indexes = new Map(setNames.map((name, index) => [name, index]))
  const regionCount = 1 << setNames.length
  return Array.from({ length: regionCount }, (_, mask) =>
    contains(expression, mask, indexes) ? 1 : 0,
  )
}

// RREF for a system Mx = rhs. Free variables are set to zero in the returned solution.
function solveLinearSystem(matrix: number[][], rhs: number[]) {
  const rows = matrix.length
  const cols = matrix[0]?.length ?? 0
  const work = matrix.map((row, i) => [...row, rhs[i]])
  const pivots: number[] = []
  let pivotRow = 0
  const eps = 1e-9

  for (let col = 0; col < cols && pivotRow < rows; col += 1) {
    let best = pivotRow
    for (let r = pivotRow + 1; r < rows; r += 1) {
      if (Math.abs(work[r][col]) > Math.abs(work[best][col])) best = r
    }
    if (Math.abs(work[best][col]) < eps) continue
    ;[work[pivotRow], work[best]] = [work[best], work[pivotRow]]

    const scale = work[pivotRow][col]
    for (let c = col; c <= cols; c += 1) work[pivotRow][c] /= scale
    for (let r = 0; r < rows; r += 1) {
      if (r === pivotRow) continue
      const factor = work[r][col]
      if (Math.abs(factor) < eps) continue
      for (let c = col; c <= cols; c += 1) work[r][c] -= factor * work[pivotRow][c]
    }
    pivots.push(col)
    pivotRow += 1
  }

  const inconsistent = work.some(row =>
    row.slice(0, cols).every(value => Math.abs(value) < eps) && Math.abs(row[cols]) >= eps,
  )
  const solution = Array(cols).fill(0)
  pivots.forEach((column, row) => { solution[column] = work[row][cols] })
  return { inconsistent, solution }
}

export function solveCardinalityProblem(
  setNames: string[],
  equations: CardinalityEquation[],
  question: string,
): CardinalityResult {
  const names = [...new Set(setNames.map(name => name.trim()).filter(Boolean))]
  if (names.length === 0) return { status: 'inconsistent', explanation: 'Informe ao menos um conjunto.' }
  if (names.length > 8) return { status: 'inconsistent', explanation: 'Por enquanto, use até 8 conjuntos para manter o cálculo rápido.' }
  if (names.some(name => !/^[A-Za-z_][A-Za-z0-9_]*$/.test(name))) {
    return { status: 'inconsistent', explanation: 'Use nomes simples, como A, B, C ou Grupo1.' }
  }

  try {
    const parsedEquations = equations.map(({ expression, value }) => {
      if (!Number.isSafeInteger(value) || value < 0) throw new Error('As cardinalidades devem ser inteiros não negativos.')
      const normalized = expression.trim().replace(/^\|(.+)\|$/, '$1')
      return { row: coefficients(parseSetExpression(normalized), names), value, expression: normalized }
    })
    const query = coefficients(parseSetExpression(question.trim().replace(/^\|(.+)\|$/, '$1')), names)
    if (parsedEquations.length === 0) {
      return { status: 'underdetermined', explanation: 'Adicione ao menos uma cardinalidade conhecida.' }
    }

    const matrix: number[][] = []
    const values: number[] = []
    for (const equation of parsedEquations) {
      matrix.push(equation.row)
      values.push(equation.value)

      // A zero-cardinality expression contains only empty Venn regions.
      // Add those forced-zero regions so later equations can use the implication.
      if (equation.value === 0) {
        equation.row.forEach((included, region) => {
          if (!included) return
          const forcedZero = Array(equation.row.length).fill(0)
          forcedZero[region] = 1
          matrix.push(forcedZero)
          values.push(0)
        })
      }
    }
    const consistency = solveLinearSystem(matrix, values)
    if (consistency.inconsistent) {
      return { status: 'inconsistent', explanation: 'As equações informadas se contradizem.' }
    }

    // Query is determined by the data exactly when its region vector is in row(A).
    const transposed = query.map((_, region) => matrix.map(row => row[region]))
    const relation = solveLinearSystem(transposed, query)
    if (relation.inconsistent) {
      return {
        status: 'underdetermined',
        explanation: 'Os dados não determinam um único valor para essa expressão. Adicione outra cardinalidade conhecida.',
      }
    }

    const value = relation.solution.reduce((sum, multiplier, i) => sum + multiplier * values[i], 0)
    const rounded = Math.round(value)
    if (!Number.isFinite(value) || Math.abs(value - rounded) > 1e-7 || rounded < 0) {
      return { status: 'inconsistent', explanation: 'As equações não produzem uma cardinalidade inteira não negativa.' }
    }

    const terms = relation.solution
      .slice(0, parsedEquations.length)
      .map((multiplier, i) => ({ multiplier, equation: parsedEquations[i] }))
      .filter(term => Math.abs(term.multiplier) > 1e-8)
      .map(({ multiplier, equation }) => `${multiplier < 0 ? '− ' : '+ '}${Math.abs(multiplier)} × |${equation.expression}|`)
    return {
      status: 'unique',
      value: rounded,
      explanation: terms.length ? `${terms.join(' ')} = ${rounded}` : `A expressão é vazia; cardinalidade ${rounded}.`,
    }
  } catch (error) {
    return {
      status: 'inconsistent',
      explanation: error instanceof Error ? error.message : 'Não foi possível interpretar os dados.',
    }
  }
}
