import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { solveCountingProblem, type CountingResult } from '@/lib/counting'

type YesNoProps = {
  label: string
  value: boolean | null
  onChange: (value: boolean) => void
  yes: string
  no: string
}

function YesNo({ label, value, onChange, yes, no }: YesNoProps) {
  const options = [
    { choice: true, text: yes },
    { choice: false, text: no },
  ]

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(({ choice, text }) => (
          <button
            key={String(choice)}
            type="button"
            aria-pressed={value === choice}
            onClick={() => onChange(choice)}
            className={`rounded-md border px-3 py-2 text-sm transition-colors ${value === choice ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300' : 'border-border bg-background hover:bg-accent'}`}
          >
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function CountingPage() {
  const [n, setN] = useState('')
  const [k, setK] = useState('')
  const [allElements, setAllElements] = useState<boolean | null>(null)
  const [orderMatters, setOrderMatters] = useState<boolean | null>(null)
  const [repetition, setRepetition] = useState<boolean | null>(null)
  const [identical, setIdentical] = useState<boolean | null>(null)
  const [frequencies, setFrequencies] = useState('')
  const [hasRestrictions, setHasRestrictions] = useState<boolean | null>(null)
  const [result, setResult] = useState<CountingResult | null>(null)
  const [error, setError] = useState('')

  const clearResult = () => {
    setResult(null)
    setError('')
  }

  const calculate = () => {
    clearResult()
    if (allElements === null || orderMatters === null || hasRestrictions === null) {
      setError('Responda às perguntas sobre todos os elementos, ordem e restrições.')
      return
    }
    if (!allElements && repetition === null) {
      setError('Informe se os elementos podem se repetir.')
      return
    }
    if (allElements && orderMatters && identical === null) {
      setError('Informe se há elementos iguais/indistinguíveis.')
      return
    }
    if (!n.trim() || (allElements === false && !k.trim())) {
      setError('Preencha a quantidade de opções n e, quando necessário, k.')
      return
    }

    const parsedFrequencies = frequencies.trim()
      ? frequencies.split(',').map(value => Number(value.trim()))
      : undefined

    try {
      setResult(solveCountingProblem({
        n: Number(n),
        k: allElements ? undefined : Number(k),
        allElements,
        orderMatters,
        repetition: repetition ?? false,
        identicalFrequencies: identical ? parsedFrequencies ?? [] : undefined,
        hasRestrictions,
      }))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível calcular com esses dados.')
    }
  }

  const reset = () => {
    setN('')
    setK('')
    setAllElements(null)
    setOrderMatters(null)
    setRepetition(null)
    setIdentical(null)
    setFrequencies('')
    setHasRestrictions(null)
    clearResult()
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background font-sans text-foreground">
      <header className="border-b border-border bg-card p-4">
        <h1 className="text-xl font-bold text-emerald-400">Combinatória · Identificar o método</h1>
        <p className="mt-1 text-xs text-muted-foreground">Responda sobre ordem, repetição e restrições para escolher a contagem adequada.</p>
      </header>

      <div className="flex min-h-0 flex-1 overflow-auto">
        <aside className="flex w-full max-w-lg shrink-0 flex-col gap-5 overflow-y-auto border-r border-border bg-card p-5">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            n · quantidade de opções/elementos
            <Input type="number" min={0} step={1} value={n} onChange={event => { setN(event.target.value); clearResult() }} placeholder="Ex.: 5" />
          </label>

          <YesNo
            label="O problema organiza todos os elementos ou escolhe apenas k?"
            value={allElements}
            onChange={value => { setAllElements(value); clearResult() }}
            yes="Usa todos"
            no="Escolhe k"
          />

          {allElements === false && (
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              k · quantidade escolhida/posições a preencher
              <Input type="number" min={0} step={1} value={k} onChange={event => { setK(event.target.value); clearResult() }} placeholder="Ex.: 3" />
            </label>
          )}

          {allElements !== null && (
            <YesNo
              label="Se trocar a ordem/posição, o resultado muda?"
              value={orderMatters}
              onChange={value => { setOrderMatters(value); clearResult() }}
              yes="Sim, ordem importa"
              no="Não, ordem não importa"
            />
          )}

          {allElements === false && (
            <YesNo
              label="Um mesmo elemento pode ser usado mais de uma vez?"
              value={repetition}
              onChange={value => { setRepetition(value); clearResult() }}
              yes="Pode repetir"
              no="Sem repetição"
            />
          )}

          {allElements === true && orderMatters === true && (
            <>
              <YesNo
                label="Há elementos iguais/indistinguíveis?"
                value={identical}
                onChange={value => { setIdentical(value); clearResult() }}
                yes="Sim"
                no="Não, todos distintos"
              />
              {identical === true && (
                <label className="flex flex-col gap-1.5 text-sm font-medium">
                  Frequência de cada grupo igual
                  <Input value={frequencies} onChange={event => { setFrequencies(event.target.value); clearResult() }} placeholder="Ex.: 3, 2, 1" />
                  <span className="text-xs font-normal text-muted-foreground">Separe por vírgula; a soma deve ser n.</span>
                </label>
              )}
            </>
          )}

          <YesNo
            label="Existe alguma condição extra? (ex.: letras juntas, cores vizinhas diferentes)"
            value={hasRestrictions}
            onChange={value => { setHasRestrictions(value); clearResult() }}
            yes="Sim, há restrição"
            no="Não há restrição extra"
          />

          <div className="mt-auto flex gap-2 border-t border-border pt-4">
            <Button className="flex-1 bg-emerald-500 font-bold text-slate-950 hover:bg-emerald-400" onClick={calculate}>Identificar e calcular</Button>
            <Button variant="outline" onClick={reset}>Limpar</Button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 overflow-auto p-6">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-emerald-400">Método identificado</h2>
            {error ? (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-5 text-sm text-rose-100" role="alert">{error}</div>
            ) : result ? (
              <section className={`rounded-xl border p-5 ${result.value === null ? 'border-amber-500/40 bg-amber-500/10 text-amber-100' : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'}`} aria-live="polite">
                <p className="text-xs font-semibold uppercase tracking-wider opacity-80">{result.title}</p>
                <p className="my-3 font-mono text-lg">{result.formula}</p>
                {result.value !== null && <p className="mb-2 break-all text-4xl font-bold">{result.value.toString()}</p>}
                <p className="text-sm leading-relaxed">{result.explanation}</p>
              </section>
            ) : (
              <div className="rounded-xl border border-dashed border-border p-8 text-sm leading-relaxed text-muted-foreground">
                Responda às perguntas à esquerda. O programa usa essas propriedades para selecionar a fórmula, em vez de decidir apenas por palavras isoladas do enunciado.
              </div>
            )}

            <section className="mt-6 rounded-xl border border-border bg-card/40 p-5">
              <h3 className="mb-3 text-sm font-semibold">Como as respostas selecionam a fórmula</h3>
              <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
                <li><strong className="text-foreground">Todos + ordem importa:</strong> permutação; se houver grupos iguais, permutação com repetição.</li>
                <li><strong className="text-foreground">Escolhe k + ordem importa:</strong> arranjo; com reutilização, arranjo com repetição.</li>
                <li><strong className="text-foreground">Escolhe k + ordem não importa:</strong> combinação; com reutilização, combinação com repetição.</li>
                <li><strong className="text-foreground">Restrição extra:</strong> o programa identifica a contagem-base e sinaliza que é preciso separar casos ou usar o complemento.</li>
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Esta versão é um questionário guiado; ela não interpreta automaticamente o texto de um PDF. Para enunciados ambíguos, as respostas às perguntas deixam explícitas as hipóteses usadas.</p>
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}
