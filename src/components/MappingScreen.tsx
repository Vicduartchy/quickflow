import { useApp } from '../lib/context'
import { buildWorkItems, dateQuality, previewValues, suggestCategory } from '../lib/mapping'
import Stepper from './Stepper'
import { Alert, AlertDescription } from './ui/alert'
import type { ColumnMapping } from '../types'
import { Button } from './ui/button'

const FIELDS: Array<{ key: keyof ColumnMapping; labelKey: string; required?: boolean }> = [
  { key: 'id', labelKey: 'id' },
  { key: 'type', labelKey: 'type' },
  { key: 'team', labelKey: 'team' },
  { key: 'entryDate', labelKey: 'entryDate', required: true },
  { key: 'exitDate', labelKey: 'exitDate' },
  { key: 'currentStatus', labelKey: 'currentStatus' },
]

export default function MappingScreen() {
  const { t, headers, mapping, setMapping, rawRows, setWorkItems, setStep, flowPolicy, setFlowPolicy } = useApp()

  function onChange(field: keyof ColumnMapping, value: string) {
    setMapping({ ...mapping, [field]: value === '' ? null : value })
  }

  function onContinue() {
    const items = buildWorkItems(rawRows, mapping)
    setWorkItems(items)
    // Sugere a classificação dos status novos pelo nome; o que o usuário já escolheu é mantido
    const known = new Set(flowPolicy.statusConfigs.map(c => c.status))
    const novos = [...new Set(items.map(i => i.currentStatus).filter(Boolean) as string[])]
      .filter(status => !known.has(status))
      .map(status => ({ status, category: suggestCategory(status), layer: 'none' as const }))
    if (novos.length > 0) setFlowPolicy({ statusConfigs: [...flowPolicy.statusConfigs, ...novos] })
    setStep('policy')
  }

  const canContinue = mapping.entryDate !== null
  const readable = canContinue ? buildWorkItems(rawRows, mapping).length : 0
  const dateFields: Array<keyof ColumnMapping> = ['entryDate', 'exitDate']

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <Stepper />
      <h1 className="text-2xl font-bold text-[#092140] mb-2">{t.mapping.title}</h1>
      <p className="text-[#D99789] mb-8">{t.mapping.subtitle}</p>
      <div className="bg-white rounded-xl shadow-sm border border-[#F2C5BB] overflow-hidden">
        {FIELDS.map(({ key, labelKey, required }) => {
          const examples = previewValues(rawRows, mapping[key])
          const quality = dateFields.includes(key) ? dateQuality(rawRows, mapping[key]) : null
          const badDates = quality !== null && quality.filled > 0 && quality.valid / quality.filled < 0.8
          return (
            <div key={key} className="px-6 py-4 border-b border-[#F2F2F2] last:border-0">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <div className="sm:w-40">
                  <div className="text-sm font-medium text-[#092140]">
                    {t.mapping[labelKey as 'id']}
                    {required && <span className="text-[#BF452A] ml-1" aria-hidden="true">*</span>}
                  </div>
                  <div className="text-[11px] text-[#888]">{required ? t.mapping.required : t.mapping.optional}</div>
                </div>
                <select
                  aria-label={t.mapping[labelKey as 'id']}
                  value={mapping[key] ?? ''}
                  onChange={(e) => onChange(key, e.target.value)}
                  className="flex-1 border border-[#D99789] rounded-lg px-3 py-2 text-sm text-[#092140] focus:outline-none focus:border-[#BF452A]"
                >
                  <option value="">{t.mapping.none}</option>
                  {headers.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
              <p className="text-xs text-[#666] mt-2 sm:ml-44">{t.mapping.help[key]}</p>
              {mapping[key] && (
                <p className="text-xs text-[#888] mt-1 sm:ml-44">
                  {t.mapping.examples}: {examples.length > 0 ? examples.join(' · ') : t.mapping.noExamples}
                </p>
              )}
              {badDates && quality && (
                <Alert className="mt-2 sm:ml-44 bg-amber-50 border-amber-200 text-amber-800 text-xs">
                  <AlertDescription>{t.mapping.dateWarn(quality.valid, quality.filled)}</AlertDescription>
                </Alert>
              )}
            </div>
          )
        })}
      </div>
      {canContinue && (
        <p className="text-xs text-[#666] mt-3">{t.mapping.rowsRead(readable, rawRows.length)}</p>
      )}
      <div className="flex gap-3 mt-6">
        <Button variant="outline" onClick={() => setStep('upload')}>
          {t.mapping.back}
        </Button>
        <Button onClick={onContinue} disabled={!canContinue}>
          {t.mapping.next}
        </Button>
      </div>
    </div>
  )
}
