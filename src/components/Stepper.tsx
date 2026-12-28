import { useApp } from '../lib/context'
import type { Step } from '../types'

const ORDER: Step[] = ['upload', 'mapping', 'policy', 'dashboard']

export default function Stepper() {
  const { t, step } = useApp()
  const current = ORDER.indexOf(step)
  return (
    <nav aria-label={t.steps.of(current + 1, ORDER.length)} className="mb-8">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#BF452A] mb-2">{t.steps.of(current + 1, ORDER.length)}</p>
      <ol className="flex items-center gap-2">
        {ORDER.map((s, i) => (
          <li key={s} className="flex items-center gap-2 flex-1 min-w-0" aria-current={i === current ? 'step' : undefined}>
            <span
              className={`h-1.5 flex-1 rounded-full ${i < current ? 'bg-[#BF452A]' : i === current ? 'bg-[#BF452A]' : 'bg-[#F2C5BB]'}`}
              aria-hidden="true"
            />
            <span className={`hidden sm:inline text-xs whitespace-nowrap ${i === current ? 'font-bold text-[#092140]' : 'text-[#888]'}`}>
              {t.steps[s]}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  )
}
