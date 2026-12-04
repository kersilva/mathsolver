import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { solveAllCategories, solvePigeonhole, type PigeonCategory, type PigeonholeResult } from '@/lib/pigeonhole'

type Mode = 'target' | 'all'
type CategoryRow = PigeonCategory & { id: number }
const EXAMPLE: CategoryRow[] = [
  { id: 1, name: 'Bolas azuis', count: 4 },
  { id: 2, name: 'Bolas brancas', count: 5 },
  { id: 3, name: 'Bolas verdes', count: 5 },
]

export function PigeonholePage() {
  const [mode, setMode] = useState<Mode>('target')
  const [categories, setCategories] = useState<CategoryRow[]>(EXAMPLE)
  const [target, setTarget] = useState('2')
  const [sameCategories, setSameCategories] = useState(true)
  const [categoryCount, setCategoryCount] = useState('26')
  const [itemsPerCategory, setItemsPerCategory] = useState('1000')
  const [result, setResult] = useState<PigeonholeResult | null>(null)
  const [error, setError] = useState('')
  const [nextId, setNextId] = useState(4)

  const updateCategory = (id: number, patch: Partial<CategoryRow>) => {
    setCategories(rows => rows.map(row => row.id === id ? { ...row, ...patch } : row))
    setResult(null)
    setError('')
  }
  const calculate = () => {
    setResult(null)
    setError('')
    try {
      const inputs = sameCategories
        ? Array.from({ length: Number(categoryCount) }, (_, index) => ({
          name: `Categoria ${index + 1}`,
          count: Number(itemsPerCategory),
        }))
        : categories.map(({ name, count }) => ({ name, count }))
      setResult(mode === 'all' ? solveAllCategories(inputs) : solvePigeonhole(inputs, Number(target)))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível calcular com esses dados.')
    }
  }
  const addCategory = () => {
    setCategories(rows => [...rows, { id: nextId, name: `Categoria ${rows.length + 1}`, count: 1 }])
    setNextId(id => id + 1)
    setResult(null)
  }
  const removeCategory = (id: number) => {
    setCategories(rows => rows.filter(row => row.id !== id))
    setResult(null)
  }
  const loadExample = () => {
    setMode('target')
    setCategories(EXAMPLE)
    setTarget('2')
    setNextId(4)
    setResult(null)
    setError('')
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background font-sans text-foreground">
      <header className="border-b border-border bg-card p-4">
        <h1 className="text-xl font-bold text-emerald-400">PCP · Princípio dos Pombos</h1>
        <p className="mt-1 text-xs text-muted-foreground">Modele as categorias do enunciado e descubra quantas escolhas garantem o resultado pedido.</p>
      </header>
      <div className="flex min-h-0 flex-1 overflow-auto">
        <aside className="flex w-full max-w-lg shrink-0 flex-col gap-5 overflow-y-auto border-r border-border bg-card p-5">
          <section className="flex flex-col gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">O que a questão pede?</h2>
            <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-border p-3 text-sm">
              <input type="radio" name="pigeon-mode" checked={mode === 'target'} onChange={() => { setMode('target'); setResult(null) }} className="mt-1 accent-emerald-500" />
              <span><strong>Repetição em alguma categoria</strong><span className="mt-1 block text-xs text-muted-foreground">Ex.: garantir 3 cartas do mesmo naipe.</span></span>
            </label>
            <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-border p-3 text-sm">
              <input type="radio" name="pigeon-mode" checked={mode === 'all'} onChange={() => { setMode('all'); setResult(null) }} className="mt-1 accent-emerald-500" />
              <span><strong>Pelo menos uma de cada categoria</strong><span className="mt-1 block text-xs text-muted-foreground">Ex.: garantir ao menos uma bola de cada cor.</span></span>
            </label>
          </section>
          {mode === 'target' && (
            <>
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Meta de ocorrências em uma categoria
                <Input type="number" min={1} step={1} value={target} onChange={event => { setTarget(event.target.value); setResult(null) }} />
                <span className="text-xs font-normal text-muted-foreground">Use 2 para “duas no mesmo estado/dia/cor”, 3 para “três do mesmo naipe”, etc.</span>
              </label>
              <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-border p-3 text-sm">
                <input type="checkbox" checked={sameCategories} onChange={event => { setSameCategories(event.target.checked); setResult(null) }} className="mt-1 accent-emerald-500" />
                <span><strong>Todas as categorias têm a mesma quantidade disponível</strong><span className="mt-1 block text-xs text-muted-foreground">Útil para estados, dias do ano, turmas e naipes; cadastre a categoria uma vez com sua multiplicidade.</span></span>
              </label>
              {sameCategories && (
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5 text-sm font-medium">Número de categorias<Input type="number" min={1} step={1} value={categoryCount} onChange={event => { setCategoryCount(event.target.value); setResult(null) }} placeholder="Ex.: 26 estados" /></label>
                  <label className="flex flex-col gap-1.5 text-sm font-medium">Elementos por categoria<Input type="number" min={0} step={1} value={itemsPerCategory} onChange={event => { setItemsPerCategory(event.target.value); setResult(null) }} placeholder="Ex.: 1000" /></label>
                </div>
              )}
            </>
          )}
          {(mode === 'all' || !sameCategories) && <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Categorias (gavetas)</h2>
              <Button size="sm" variant="outline" onClick={addCategory}>+ Categoria</Button>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">Informe cada grupo possível e quantos elementos ele tem. Se o enunciado não der limites, use um número maior do que o total que espera retirar.</p>
            <div className="flex flex-col gap-2">
              {categories.map((category, index) => (
                <div key={category.id} className="flex items-center gap-2">
                  <span className="w-5 text-center text-xs text-muted-foreground">{index + 1}</span>
                  <Input aria-label={`Nome da categoria ${index + 1}`} value={category.name} onChange={event => updateCategory(category.id, { name: event.target.value })} placeholder="Estado, cor, dia..." />
                  <Input aria-label={`Quantidade da categoria ${index + 1}`} className="w-28" type="number" min={0} step={1} value={category.count} onChange={event => updateCategory(category.id, { count: event.target.value === '' ? 0 : Number(event.target.value) })} />
                  <Button variant="ghost" size="sm" aria-label={`Remover categoria ${index + 1}`} disabled={categories.length <= 1} onClick={() => removeCategory(category.id)}>×</Button>
                </div>
              ))}
            </div>
          </section>}
          <section className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3">
            <p className="text-xs font-semibold text-emerald-300">Exemplo da lista: bolas de cores diferentes</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Com 4 azuis, 5 brancas e 5 verdes, para garantir uma de cada cor, no pior caso saem todas as bolas de duas cores: 5 + 5. A seguinte garante a terceira cor.</p>
            <Button size="sm" variant="outline" className="mt-2" onClick={loadExample}>Carregar exemplo</Button>
          </section>
          <div className="mt-auto flex gap-2 border-t border-border pt-4">
            <Button className="flex-1 bg-emerald-500 font-bold text-slate-950 hover:bg-emerald-400" onClick={calculate}>Calcular garantia</Button>
            <Button variant="outline" onClick={loadExample}>Limpar</Button>
          </div>
        </aside>
        <main className="min-w-0 flex-1 overflow-auto p-6">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-emerald-400">Resultado e raciocínio</h2>
            {error ? (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-5 text-sm text-rose-100" role="alert">{error}</div>
            ) : result ? (
              <section className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-5 text-emerald-100" aria-live="polite">
                <p className="text-xs font-semibold uppercase tracking-wider opacity-80">Mínimo necessário para garantir</p>
                <p className="my-3 text-5xl font-bold">{result.answer}</p>
                <p className="mb-4 text-sm">Com {result.maximumWithoutGuarantee} escolhas ainda é possível não alcançar a meta. A escolha seguinte garante o resultado.</p>
                <ol className="space-y-2 text-sm leading-relaxed">
                  {result.explanation.map((step, index) => <li key={step} className="flex gap-2"><span className="font-semibold text-emerald-300">{index + 1}.</span><span>{step}</span></li>)}
                </ol>
              </section>
            ) : (
              <div className="rounded-xl border border-dashed border-border p-8 text-sm leading-relaxed text-muted-foreground">Informe as categorias, as quantidades e a meta. A calculadora primeiro encontra o pior caso que ainda falha; somando mais uma escolha, obtemos a garantia.</div>
            )}
            <section className="mt-6 rounded-xl border border-border bg-card/40 p-5">
              <h3 className="mb-3 text-sm font-semibold">Como modelar os exercícios da lista</h3>
              <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
                <li><strong className="text-foreground">Mesma categoria (estado, naipe, aniversário):</strong> escolha “Repetição em alguma categoria”, informe a quantidade em cada estado/naipe/dia e a meta de ocorrências.</li>
                <li><strong className="text-foreground">Ao menos uma de cada cor:</strong> escolha “Pelo menos uma de cada categoria” e informe quantas bolas existem em cada cor.</li>
                <li><strong className="text-foreground">Turmas com pelo menos 40 alunos:</strong> cadastre as 9 turmas com 40 cada e meta 4. Usar 40 calcula o pior caso compatível com o enunciado.</li>
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Para garantir r em alguma categoria, o limite sem garantia é somar min(quantidade disponível, r − 1) em cada categoria. Para garantir todas as categorias, pode-se deixar uma unidade em cada grupo e retirar o restante.</p>
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}
