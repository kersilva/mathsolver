export type RecurrenceAddition = 'none' | 'constant' | 'linear-n' | 'linear-n-minus-one' | 'exponential'

export type RecurrenceResult = {
  terms: { index: number; value: number; substitution: string }[]
  closedForm: string
}

const format = (value: number) => Number.isInteger(value) ? String(value) : Number(value.toPrecision(10)).toString()
const termName = (index: number) => `T${index}`
const powerBase = (value: number) => value < 0 ? `(${format(value)})` : format(value)

export function solveRecurrence(
  multiplier: number,
  addition: RecurrenceAddition,
  coefficient: number,
  initial: number,
  through: number,
  startIndex = 0,
  exponentialBase = 2,
): RecurrenceResult {
  if (![multiplier, coefficient, initial, exponentialBase].every(Number.isFinite)) {
    throw new Error('Preencha os parâmetros da recorrência com números válidos.')
  }
  if (!Number.isSafeInteger(startIndex) || startIndex < 0 || startIndex > 100) throw new Error('O índice inicial deve ser um inteiro entre 0 e 100.')
  if (!Number.isSafeInteger(through) || through < startIndex || through > 100) throw new Error('O índice final deve ser inteiro e estar entre o índice inicial e 100.')
  if (addition !== 'none' && addition !== 'constant' && multiplier !== 1) {
    throw new Error('Nesta versão, parcelas que dependem de n são suportadas quando o multiplicador de T(n−1) é 1.')
  }

  const terms = [{ index: startIndex, value: initial, substitution: `${termName(startIndex)} = ${format(initial)}` }]
  for (let n = startIndex + 1; n <= through; n += 1) {
    const previous = terms[terms.length - 1].value
    let extra = 0
    let extraText = ''
    if (addition === 'constant') {
      extra = coefficient
      extraText = format(coefficient)
    } else if (addition === 'linear-n') {
      extra = coefficient * n
      extraText = `${format(coefficient)} · ${n}`
    } else if (addition === 'linear-n-minus-one') {
      extra = coefficient * (n - 1)
      extraText = `${format(coefficient)} · (${n} − 1)`
    } else if (addition === 'exponential') {
      extra = coefficient * exponentialBase ** n
      extraText = `${format(coefficient)} · ${powerBase(exponentialBase)}^${n}`
    }
    const value = multiplier * previous + extra
    const recurrenceText = multiplier === 0 ? '0' : `${format(multiplier)} · ${termName(n - 1)}`
    const substitutionText = multiplier === 0 ? '0' : `${format(multiplier)} · ${format(previous)}`
    const left = `${termName(n)} = ${recurrenceText}`
    const substituted = `${substitutionText}${extraText ? ` + ${extraText}` : ''}`
    terms.push({
      index: n,
      value,
      substitution: `${left}${extraText ? ` + ${extraText}` : ''} = ${substituted} = ${format(value)}`,
    })
  }

  let closedForm: string
  if (addition === 'none') {
    const base = powerBase(multiplier)
    const power = startIndex === 0 ? `${base}ⁿ` : `${base}^(n − ${startIndex})`
    if (initial === 0) closedForm = 'Tₙ = 0'
    else if (initial === 1) closedForm = `Tₙ = ${power}`
    else if (multiplier !== 0 && initial === multiplier ** startIndex) closedForm = `Tₙ = ${base}ⁿ`
    else closedForm = `Tₙ = ${format(initial)} · ${power}`
  } else if (addition === 'constant') {
    if (multiplier === 1) {
      closedForm = startIndex === 0
        ? `Tₙ = ${format(initial)} + ${format(coefficient)}n`
        : `Tₙ = ${format(initial)} + ${format(coefficient)}(n − ${startIndex})`
    } else if (multiplier === 0) {
      closedForm = `Tₙ = ${format(coefficient)}`
    } else {
      const equilibrium = coefficient / (1 - multiplier)
      const coefficientOfPower = initial - equilibrium
      const base = powerBase(multiplier)
      const power = startIndex === 0 ? `${base}ⁿ` : `${base}^(n − ${startIndex})`
      closedForm = coefficientOfPower === 0
        ? `Tₙ = ${format(equilibrium)}`
        : equilibrium === 0
          ? `Tₙ = ${format(coefficientOfPower)} · ${power}`
          : `Tₙ = ${format(coefficientOfPower)} · ${power} + ${format(equilibrium)}`
    }
  } else if (addition === 'linear-n') {
    if (startIndex === 1 && initial === 0 && coefficient === 1) {
      closedForm = 'Tₙ = n(n + 1) / 2 − 1'
    } else {
      const sum = `[n(n + 1) − ${startIndex}(${startIndex} + 1)] / 2`
      closedForm = initial === 0
        ? `Tₙ = ${format(coefficient)} · ${sum}`
        : `Tₙ = ${format(initial)} + ${format(coefficient)} · ${sum}`
    }
  } else if (addition === 'linear-n-minus-one') {
    if (startIndex === 0 && coefficient === 2) {
      closedForm = initial === 0 ? 'Tₙ = n² − n' : initial === 1 ? 'Tₙ = n² − n + 1' : `Tₙ = ${format(initial)} + n² − n`
    } else {
      const sum = `[n(n − 1) − ${startIndex}(${startIndex} − 1)] / 2`
      closedForm = initial === 0
        ? `Tₙ = ${format(coefficient)} · ${sum}`
        : `Tₙ = ${format(initial)} + ${format(coefficient)} · ${sum}`
    }
  } else if (exponentialBase === 1) {
    closedForm = `Tₙ = ${format(initial)} + ${format(coefficient)}(n − ${startIndex})`
  } else if (exponentialBase === 2 && coefficient === 1 && startIndex === 0 && initial === 1) {
    closedForm = 'Tₙ = 2^(n + 1) − 1'
  } else {
    const base = powerBase(exponentialBase)
    closedForm = `Tₙ = ${format(initial)} + ${format(coefficient)} · [${base}^(n + 1) − ${base}^(${startIndex} + 1)] / (${format(exponentialBase)} − 1)`
  }

  return { terms, closedForm }
}
