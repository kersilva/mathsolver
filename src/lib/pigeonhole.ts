export type PigeonCategory = { name: string; count: number }

export type PigeonholeResult = {
  answer: number
  maximumWithoutGuarantee: number
  explanation: string[]
}

/** Minimum selections to force a target number in at least one category. */
export function solvePigeonhole(categories: PigeonCategory[], target: number): PigeonholeResult {
  if (!Number.isSafeInteger(target) || target < 1) throw new Error('A meta deve ser um inteiro positivo.')
  if (!categories.length) throw new Error('Adicione ao menos uma categoria.')
  if (categories.some(category => !category.name.trim())) throw new Error('Informe o nome de todas as categorias.')
  if (categories.some(category => !Number.isSafeInteger(category.count) || category.count < 0)) {
    throw new Error('As quantidades devem ser inteiros não negativos.')
  }
  const maximumWithoutGuarantee = categories.reduce((sum, category) => sum + Math.min(category.count, target - 1), 0)
  const answer = maximumWithoutGuarantee + 1
  const limitingCategories = categories.filter(category => category.count < target - 1)
  return {
    answer,
    maximumWithoutGuarantee,
    explanation: [
      `Para ainda evitar ${target} ocorrências em qualquer categoria, podemos pegar no máximo ${target - 1} de cada uma.`,
      ...limitingCategories.map(category => `${category.name}: há somente ${category.count}, então esse é o limite disponível.`),
      `O maior total que ainda não garante a meta é ${categories.map(category => `min(${category.count}, ${target - 1})`).join(' + ')} = ${maximumWithoutGuarantee}.`,
      `Com mais uma seleção, ${answer}, a meta é garantida pelo princípio das gavetas.`,
    ],
  }
}

/** Minimum selections to ensure at least one element from every category. */
export function solveAllCategories(categories: PigeonCategory[]): PigeonholeResult {
  if (!categories.length) throw new Error('Adicione ao menos uma categoria.')
  if (categories.some(category => !category.name.trim())) throw new Error('Informe o nome de todas as categorias.')
  if (categories.some(category => !Number.isSafeInteger(category.count) || category.count < 0)) {
    throw new Error('As quantidades devem ser inteiros não negativos.')
  }
  const missing = categories.filter(category => category.count === 0)
  if (missing.length) throw new Error(`Não é possível garantir uma categoria sem elementos: ${missing.map(category => category.name).join(', ')}.`)
  // To avoid representing every category, omit one category completely and
  // take everything from the others. The hardest category to omit is the
  // smallest one, because it leaves the largest possible selection count.
  const omittedCategory = categories.reduce((smallest, category) =>
    category.count < smallest.count ? category : smallest,
  )
  const maximumWithoutGuarantee = categories.reduce((sum, category) => sum + category.count, 0) - omittedCategory.count
  const answer = maximumWithoutGuarantee + 1
  return {
    answer,
    maximumWithoutGuarantee,
    explanation: [
      `Para ainda faltar uma categoria, podemos deixar de fora ${omittedCategory.name}, que tem ${omittedCategory.count} unidades, e retirar todas as outras.`,
      `Esse pior caso é ${categories.map(category => category.name === omittedCategory.name ? null : String(category.count)).filter(Boolean).join(' + ')} = ${maximumWithoutGuarantee}.`,
      `A retirada seguinte, número ${answer}, garante ao menos uma unidade de cada categoria.`,
    ],
  }
}
