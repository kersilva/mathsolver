export type CountingKind =
  | 'permutation'
  | 'multiset-permutation'
  | 'arrangement'
  | 'combination'
  | 'arrangement-with-repetition'
  | 'combination-with-repetition'
  | 'single-selection'
  | 'restricted'

export type CountingProblem = {
  n: number
  k?: number
  allElements: boolean
  orderMatters: boolean
  repetition: boolean
  identicalFrequencies?: number[]
  hasRestrictions: boolean
}

export type CountingResult = {
  kind: CountingKind
  title: string
  formula: string
  value: bigint | null
  explanation: string
}

const factorial = (n: number): bigint => {
  let result = 1n
  for (let i = 2; i <= n; i += 1) result *= BigInt(i)
  return result
}

const arrangement = (n: number, k: number) => {
  let result = 1n
  for (let i = 0; i < k; i += 1) result *= BigInt(n - i)
  return result
}

const combination = (n: number, k: number) => {
  const r = Math.min(k, n - k)
  let result = 1n
  for (let i = 1; i <= r; i += 1) {
    result = (result * BigInt(n - r + i)) / BigInt(i)
  }
  return result
}

export function solveCountingProblem(problem: CountingProblem): CountingResult {
  const { n, k, allElements, orderMatters, repetition, hasRestrictions } = problem
  if (!Number.isSafeInteger(n) || n < 0 || n > 10000) {
    throw new Error('Informe uma quantidade inteira entre 0 e 10.000.')
  }

  let kind: CountingKind
  let title: string
  let formula: string
  let value: bigint
  let explanation: string

  if (allElements) {
    if (!orderMatters) {
      kind = 'single-selection'
      title = 'Seleção de todos os elementos, sem ordem'
      formula = `C(${n}, ${n}) = 1`
      value = 1n
      explanation = 'Como todos os elementos são usados e a ordem não cria resultados diferentes, há uma única seleção.'
    } else if (problem.identicalFrequencies !== undefined) {
      const frequencies = problem.identicalFrequencies
      if (frequencies.length === 0 || frequencies.some(count => !Number.isSafeInteger(count) || count < 1) || frequencies.reduce((sum, count) => sum + count, 0) !== n) {
        throw new Error('As frequências devem ser inteiros positivos cuja soma seja n.')
      }
      kind = 'multiset-permutation'
      title = 'Permutação com elementos repetidos'
      formula = `${n}! / (${frequencies.map(count => `${count}!`).join(' · ')})`
      value = factorial(n) / frequencies.reduce((product, count) => product * factorial(count), 1n)
      explanation = 'Ordena todos os elementos e divide pelas permutações internas de cada grupo de elementos iguais.'
    } else {
      kind = 'permutation'
      title = 'Permutação simples'
      formula = `${n}!`
      value = factorial(n)
      explanation = 'Todos os elementos distintos são ordenados; cada posição recebe um elemento diferente.'
    }
  } else {
    if (!Number.isSafeInteger(k) || k === undefined || k < 0 || k > 10000) {
      throw new Error('Informe k como um inteiro entre 0 e 10.000.')
    }
    if (!repetition && k > n) throw new Error('Sem repetição, não dá para preencher mais posições do que há elementos.')

    if (orderMatters && repetition) {
      kind = 'arrangement-with-repetition'
      title = 'Arranjo com repetição'
      formula = `${n}^${k}`
      value = BigInt(n) ** BigInt(k)
      explanation = 'Há n opções independentes para cada uma das k posições; a mesma opção pode aparecer mais de uma vez.'
    } else if (orderMatters) {
      kind = 'arrangement'
      title = 'Arranjo sem repetição'
      formula = `A(${n}, ${k}) = ${n}! / (${n} − ${k})!`
      value = arrangement(n, k)
      explanation = 'A ordem das k posições importa e cada elemento pode ser usado uma única vez.'
    } else if (repetition) {
      kind = 'combination-with-repetition'
      title = 'Combinação com repetição'
      formula = n === 0 && k > 0 ? '0 (não há elementos disponíveis)' : `C(${n} + ${k} − 1, ${k})`
      value = n === 0 && k > 0 ? 0n : combination(n + k - 1, k)
      explanation = 'A ordem não importa, mas cada tipo de elemento pode ser escolhido mais de uma vez.'
    } else {
      kind = 'combination'
      title = 'Combinação simples'
      formula = `C(${n}, ${k}) = ${n}! / (${k}! · (${n} − ${k})!)`
      value = combination(n, k)
      explanation = 'Escolhem-se k elementos distintos entre n; trocar a ordem não cria um novo resultado.'
    }
  }

  if (hasRestrictions) {
    return {
      kind: 'restricted',
      title: `Problema com restrições · base: ${title.toLowerCase()}`,
      formula,
      value: null,
      explanation: `${explanation} A restrição adicional exige separar casos ou contar o complemento; esta tela identifica o método-base, mas não aplica automaticamente uma restrição específica.`,
    }
  }

  return { kind, title, formula, value, explanation }
}
