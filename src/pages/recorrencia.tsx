import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { solveRecurrence, type RecurrenceAddition, type RecurrenceResult } from '@/lib/recurrence'

export function RecurrencePage() {
  const [a, setA] = useState('3')
  const [addition, setAddition] = useState<RecurrenceAddition>('none')
  const [coefficient, setCoefficient] = useState('1')
  const [exponentialBase, setExponentialBase] = useState('2')
  const [initial, setInitial] = useState('1')
  const [startIndex, setStartIndex] = useState('0')
  const [through, setThrough] = useState('4')
  const [result, setResult] = useState<RecurrenceResult | null>(null)
  const [error, setError] = useState('')

  const calculate = () => {
    try {
      setResult(solveRecurrence(Number(a), addition, Number(coefficient), Number(initial), Number(through), Number(startIndex), Number(exponentialBase)))
      setError('')
    } catch (cause) {
      setResult(null)
      setError(cause instanceof Error ? cause.message : 'Não foi possível calcular essa recorrência.')
    }
  }
  const loadExample = () => {
    setA('3'); setAddition('none'); setCoefficient('1'); setExponentialBase('2'); setInitial('1'); setStartIndex('0'); setThrough('4')
    setResult(solveRecurrence(3, 'none', 1, 1, 4)); setError('')
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background font-sans text-foreground">
      <header className="border-b border-border bg-card p-4">
        <h1 className="text-xl font-bold text-emerald-400">Recorrência · Expansão e fórmula fechada</h1>
        <p className="mt-1 text-xs text-muted-foreground">Informe a relação entre termos consecutivos e o valor inicial para expandir a sequência e encontrar sua forma fechada.</p>
      </header>
      <div className="flex min-h-0 flex-1 overflow-auto">
        <aside className="flex w-full max-w-md shrink-0 flex-col gap-5 overflow-y-auto border-r border-border bg-card p-5">
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm">
            <p className="font-semibold text-emerald-300">Modelo desta calculadora</p>
            <p className="mt-1 font-mono">T(n) = a · T(n−1) + parcela(n)</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Escolha o padrão da parcela somada, o índice e o valor inicial. A relação começa no índice seguinte ao termo informado.</p>
            <Button size="sm" variant="outline" className="mt-2" onClick={loadExample}>Carregar exemplo</Button>
          </div>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Multiplicador a<Input type="number" step="any" value={a} onChange={event => setA(event.target.value)} /></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Parcela adicionada à recorrência<select className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={addition} onChange={event => setAddition(event.target.value as RecurrenceAddition)}><option value="none">Nenhuma</option><option value="constant">Constante c</option><option value="linear-n">c · n</option><option value="linear-n-minus-one">c · (n − 1)</option><option value="exponential">c · bⁿ</option></select></label>
          {addition !== 'none' && <label className="flex flex-col gap-1.5 text-sm font-medium">Coeficiente c<Input type="number" step="any" value={coefficient} onChange={event => setCoefficient(event.target.value)} /></label>}
          {addition === 'exponential' && <label className="flex flex-col gap-1.5 text-sm font-medium">Base b da potência<Input type="number" step="any" value={exponentialBase} onChange={event => setExponentialBase(event.target.value)} /></label>}
          <label className="flex flex-col gap-1.5 text-sm font-medium">Índice do termo inicial<input className="h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50" type="number" min={0} max={100} step={1} value={startIndex} onChange={event => setStartIndex(event.target.value)} /><span className="text-xs font-normal text-muted-foreground">Se o enunciado fornece T₁, digite 1; se fornece T₀, digite 0.</span></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Valor do termo inicial<input className="h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50" type="number" step="any" value={initial} onChange={event => setInitial(event.target.value)} /></label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">Expandir até Tₙ<Input type="number" min={0} max={200} step={1} value={through} onChange={event => setThrough(event.target.value)} /></label>
          <Button className="mt-auto bg-emerald-500 font-bold text-slate-950 hover:bg-emerald-400" onClick={calculate}>Expandir e encontrar fórmula</Button>
        </aside>
        <main className="min-w-0 flex-1 overflow-auto p-6">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-emerald-400">Resolução</h2>
            {error ? <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-5 text-sm text-rose-100" role="alert">{error}</div> : result ? (
              <>
                <section className="rounded-xl border border-border bg-card/40 p-5">
                  <h3 className="mb-3 text-sm font-semibold">Expansão termo a termo</h3>
                  <ol className="space-y-3 font-mono text-sm leading-relaxed">
                    {result.terms.map(term => <li key={term.index} className="rounded-lg bg-background/70 p-3">{term.substitution}</li>)}
                  </ol>
                </section>
                <section className="mt-5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-5 text-emerald-100" aria-live="polite">
                  <p className="text-xs font-semibold uppercase tracking-wider opacity-80">Fórmula fechada</p>
                  <p className="my-3 break-words font-mono text-2xl font-bold">{result.closedForm}</p>
                  <p className="text-sm leading-relaxed">A expansão mostra os primeiros termos; a fórmula fechada expressa o termo geral diretamente em função de n.</p>
                </section>
              </>
            ) : <div className="rounded-xl border border-dashed border-border p-8 text-sm leading-relaxed text-muted-foreground">Informe os coeficientes da recorrência, o termo inicial e até qual índice deseja expandir.</div>}
            <section className="mt-6 rounded-xl border border-border bg-card/40 p-5">
              <h3 className="mb-2 text-sm font-semibold">Exemplo esperado</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">Esta tela cobre os padrões de primeira ordem da lista: a·T(n−1), T(n−1)+n, T(n−1)+bⁿ e T(n−1)+c(n−1). Para parcelas dependentes de n, use multiplicador a = 1. Exemplo: T(n)=3T(n−1), T(0)=1 produz 3ⁿ.</p>
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}
