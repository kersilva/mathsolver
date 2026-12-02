import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { solveCardinalityProblem, type CardinalityEquation, type CardinalityResult } from '@/lib/sets'

type EquationRow = { id: number; expression: string; value: string }

const INITIAL_EQUATION: EquationRow = { id: 1, expression: '', value: '' }

export function SetsPage() {
  const [setNames, setSetNames] = useState('A, B, C')
  const [equations, setEquations] = useState<EquationRow[]>([INITIAL_EQUATION])
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState<CardinalityResult | null>(null)
  const [nextId, setNextId] = useState(2)

  const updateEquation = (id: number, patch: Partial<EquationRow>) => {
    setEquations(current => current.map(row => row.id === id ? { ...row, ...patch } : row))
    setResult(null)
  }

  const calculate = () => {
    const activeRows = equations.filter(row => row.expression.trim() || row.value.trim())
    if (activeRows.some(row => !row.expression.trim() || !row.value.trim())) {
      setResult({ status: 'inconsistent', explanation: 'Preencha a expressão e o valor de cada linha, ou remova a linha vazia.' })
      return
    }
    if (!question.trim()) {
      setResult({ status: 'inconsistent', explanation: 'Informe qual expressão você quer calcular.' })
      return
    }

    const parsed: CardinalityEquation[] = activeRows.map(row => ({
      expression: row.expression,
      value: Number(row.value),
    }))
    setResult(solveCardinalityProblem(setNames.split(',').map(name => name.trim()), parsed, question))
  }

  const addEquation = () => {
    setEquations(rows => [...rows, { id: nextId, expression: '', value: '' }])
    setNextId(id => id + 1)
    setResult(null)
  }

  const removeEquation = (id: number) => {
    setEquations(rows => rows.filter(row => row.id !== id))
    setResult(null)
  }

  const reset = () => {
    setSetNames('A, B, C')
    setEquations([INITIAL_EQUATION])
    setQuestion('')
    setResult(null)
    setNextId(2)
  }

  const statusStyles = result?.status === 'unique'
    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
    : result?.status === 'underdetermined'
      ? 'border-amber-500/40 bg-amber-500/10 text-amber-100'
      : 'border-rose-500/40 bg-rose-500/10 text-rose-100'

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background font-sans text-foreground">
      <header className="border-b border-border bg-card p-4">
        <h1 className="text-xl font-bold text-emerald-400">Conjuntos · Calculadora de cardinalidade</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Informe as cardinalidades conhecidas e a expressão que quer descobrir.
        </p>
      </header>

      <div className="flex min-h-0 flex-1 overflow-auto">
        <aside className="flex w-full max-w-md shrink-0 flex-col gap-5 overflow-y-auto border-r border-border bg-card p-4">
          <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Conjuntos
            <Input value={setNames} onChange={event => { setSetNames(event.target.value); setResult(null) }} placeholder="A, B, C" />
            <span className="normal-case tracking-normal">Separe os nomes por vírgula. Use até 8 conjuntos.</span>
          </label>

          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Cardinalidades conhecidas</h2>
              <Button size="sm" variant="outline" onClick={addEquation}>+ Equação</Button>
            </div>
            <p className="text-xs text-muted-foreground">Uma relação por linha. Ex.: <span className="font-mono">A ∩ B = 12</span> ou <span className="font-mono">A ∪ B = 40</span>.</p>
            <div className="flex flex-col gap-2">
              {equations.map((row, index) => (
                <div key={row.id} className="flex items-center gap-2">
                  <span className="w-5 text-center text-xs text-muted-foreground">{index + 1}</span>
                  <Input
                    aria-label={`Expressão da equação ${index + 1}`}
                    value={row.expression}
                    onChange={event => updateEquation(row.id, { expression: event.target.value })}
                    placeholder="A ∩ B"
                    className="font-mono"
                  />
                  <span className="text-muted-foreground">=</span>
                  <Input
                    aria-label={`Cardinalidade da equação ${index + 1}`}
                    type="number"
                    min={0}
                    step={1}
                    value={row.value}
                    onChange={event => updateEquation(row.id, { value: event.target.value })}
                    placeholder="?"
                    className="w-24 font-mono"
                  />
                  <Button variant="ghost" size="sm" aria-label={`Remover equação ${index + 1}`} onClick={() => removeEquation(row.id)}>×</Button>
                </div>
              ))}
            </div>
          </section>

          <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            O que você quer descobrir?
            <Input value={question} onChange={event => { setQuestion(event.target.value); setResult(null) }} placeholder="A \\ B" className="font-mono" />
          </label>

          <div className="rounded-lg border border-border bg-background/50 p-3 text-xs leading-relaxed text-muted-foreground">
            <p className="mb-1 font-semibold text-foreground">Operadores</p>
            <p><span className="font-mono">∪</span> união · <span className="font-mono">∩</span> interseção · <span className="font-mono">\</span> diferença · <span className="font-mono">A′</span> complemento</p>
            <p className="mt-1">Use parênteses para controlar a ordem. O complemento é relativo ao universo do problema; inclua uma equação para o universo, por exemplo <span className="font-mono">A ∪ A′ = 50</span>.</p>
          </div>

          <div className="mt-auto flex gap-2 border-t border-border pt-4">
            <Button className="flex-1 bg-emerald-500 font-bold text-slate-950 hover:bg-emerald-400" onClick={calculate}>Calcular</Button>
            <Button variant="outline" onClick={reset}>Limpar</Button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 overflow-auto p-6">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-emerald-400">Resultado</h2>
            {result ? (
              <section className={`rounded-xl border p-5 ${statusStyles}`} aria-live="polite">
                <p className="text-xs font-semibold uppercase tracking-wider opacity-80">
                  {result.status === 'unique' ? 'Resposta determinada' : result.status === 'underdetermined' ? 'Faltam dados' : 'Não foi possível calcular'}
                </p>
                {result.status === 'unique' && <p className="my-2 text-4xl font-bold">{result.value}</p>}
                <p className="text-sm leading-relaxed">{result.explanation}</p>
              </section>
            ) : (
              <div className="rounded-xl border border-dashed border-border p-8 text-sm leading-relaxed text-muted-foreground">
                Adicione as relações conhecidas, escreva a expressão pedida e clique em <strong className="text-foreground">Calcular</strong>. A calculadora verifica se os dados permitem determinar um valor único.
              </div>
            )}
            <div className="mt-6 rounded-xl border border-border bg-card/40 p-5">
              <h3 className="mb-2 text-sm font-semibold">Como a calculadora decide?</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Ela representa as regiões possíveis do diagrama de Venn como incógnitas e traduz cada cardinalidade em uma equação. Se a expressão perguntada puder ser deduzida dessas equações, mostra o valor e a combinação usada; se não, indica que falta informação.
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
