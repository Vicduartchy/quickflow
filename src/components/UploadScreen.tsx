import { useRef, useState } from 'react'
import * as XLSX from 'xlsx'
import { useApp } from '../lib/context'
import { autoMapColumns, buildWorkItems, decodeCsvBytes } from '../lib/mapping'
import { aiPrompt, templateCsv, templateObjects } from '../lib/template'
import { DEMO_FLOW_POLICY, DEMO_HEADERS, generateDemoRows } from '../lib/demo'
import { IconBarChart, IconClock, IconLock, IconWarning, IconExternalLink } from './Icons'
import { Button } from './ui/button'
import { Alert, AlertDescription } from './ui/alert'

export default function UploadScreen() {
  const { t, lang, setStep, setRawRows, setHeaders, setWorkItems, setMapping, setFlowPolicy } = useApp()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  function processFile(file: File) {
    setError(null)
    setLoading(true)
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target!.result as ArrayBuffer)
        // CSVs devem ser lidos com raw:true para preservar datas como texto
        // XLSX/XLS usam cellDates:true para converter seriais corretamente
        const isCSV = file.name.toLowerCase().endsWith('.csv')
        const wb = isCSV
          ? XLSX.read(decodeCsvBytes(data), { type: 'string', raw: true })
          : XLSX.read(data, { type: 'array', cellDates: true })
        const ws = wb.Sheets[wb.SheetNames[0]]
        const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '', raw: isCSV })
        if (rows.length === 0) {
          setError('Arquivo vazio ou sem dados.')
          setLoading(false)
          return
        }
        const headers = Object.keys(rows[0])
        const mapping = autoMapColumns(headers)
        const items = buildWorkItems(rows, mapping)
        setRawRows(rows)
        setHeaders(headers)
        setMapping(mapping)
        setWorkItems(items)
        setStep('mapping')
      } catch {
        setError('Erro ao ler o arquivo. Verifique se é um CSV ou XLSX válido.')
      }
      setLoading(false)
    }
    reader.readAsArrayBuffer(file)
  }

  function loadDemo() {
    setError(null)
    const rows = generateDemoRows()
    const mapping = autoMapColumns(DEMO_HEADERS)
    setRawRows(rows)
    setHeaders(DEMO_HEADERS)
    setMapping(mapping)
    setWorkItems(buildWorkItems(rows, mapping))
    setFlowPolicy(DEMO_FLOW_POLICY)
    setStep('dashboard')
  }

  function downloadFile(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = name
    a.click()
    URL.revokeObjectURL(url)
  }

  function downloadTemplateCsv() {
    downloadFile(new Blob(['\ufeff' + templateCsv(lang)], { type: 'text/csv;charset=utf-8' }), 'quickflow-modelo.csv')
  }

  function downloadTemplateXlsx() {
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(templateObjects(lang)), 'QuickFlow')
    XLSX.writeFile(wb, 'quickflow-modelo.xlsx')
  }

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(aiPrompt(lang))
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setError(lang === 'en-US' ? 'Could not copy. Select the text and copy it manually.' : 'Não foi possível copiar. Selecione o texto e copie manualmente.')
    }
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) processFile(file)
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) processFile(file)
  }

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-56px)] px-4 py-10">
      <div className="w-full max-w-2xl">

        {/* Hero */}
        <div className="mb-8 text-center">
          <img
            src="/quickflow/quickflow-logo-dark.png"
            alt="QuickFlow"
            className="h-44 object-contain mx-auto mb-2"
          />
          <p className="text-lg text-[#BF452A] font-medium mb-4">Métricas de fluxo ágil, sem complicação.</p>
          <p className="text-[#555] text-sm leading-relaxed max-w-xl mx-auto">
            O <strong>QuickFlow</strong> transforma a sua planilha, de qualquer ferramenta, em um dashboard completo de gestão de fluxo —
            com <strong>Cycle Time</strong>, <strong>Throughput</strong>, <strong>Aging WIP</strong> e muito mais.
            Tudo direto no seu navegador, sem cadastro, sem servidor, sem custo.
          </p>
        </div>

        {/* Cards de benefício */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8 text-center">
          {[
            { Icon: IconBarChart, title: 'Cycle Time & Throughput', desc: 'Percentis P50, P85, P95 e mediana de entregas por período.' },
            { Icon: IconClock, title: 'Aging WIP', desc: 'Veja quais itens estão envelhecendo além do limite saudável.' },
            { Icon: IconLock, title: '100% Privado', desc: 'Seus dados nunca saem do seu navegador.' },
          ].map(({ Icon, title, desc }) => (
            <div key={title} className="bg-white border border-[#F2C5BB] rounded-xl p-4 shadow-sm">
              <div className="flex justify-center mb-2"><Icon size={24} className="text-[#BF452A]" /></div>
              <div className="text-xs font-bold text-[#092140] mb-1">{title}</div>
              <div className="text-xs text-[#888] leading-snug">{desc}</div>
            </div>
          ))}
        </div>

        {/* Upload */}
        <h2 className="text-base font-semibold text-[#092140] mb-3">{t.upload.title}</h2>
        <p className="text-[#D99789] text-sm mb-4">{t.upload.subtitle}</p>
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors
            ${dragging ? 'border-[#BF452A] bg-[#F2C5BB]/20' : 'border-[#D99789] hover:border-[#BF452A] hover:bg-[#F2C5BB]/10'}`}
        >
          <div className="flex justify-center mb-4"><IconBarChart size={44} className="text-[#D99789]" /></div>
          <p className="text-[#092140] font-semibold mb-1">{t.upload.button}</p>
          <p className="text-[#D99789] text-sm">{t.upload.or}</p>
          <p className="text-[#D99789] text-xs mt-2">.csv, .xlsx</p>
          <input ref={inputRef} type="file" accept=".csv,.xlsx,.xls" className="hidden" onChange={onFileChange} />
        </div>
        <h2 className="text-base font-semibold text-[#092140] mt-8 mb-3">{t.upload.startTitle}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-white border border-[#F2C5BB] rounded-xl p-4 shadow-sm flex flex-col">
            <div className="text-sm font-bold text-[#092140] mb-1">{t.upload.templateTitle}</div>
            <p className="text-xs text-[#666] leading-snug mb-3 flex-1">{t.upload.templateDesc}</p>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={downloadTemplateCsv}>{t.upload.templateCsv}</Button>
              <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={downloadTemplateXlsx}>{t.upload.templateXlsx}</Button>
            </div>
          </div>
          <div className="bg-white border border-[#F2C5BB] rounded-xl p-4 shadow-sm flex flex-col">
            <div className="text-sm font-bold text-[#092140] mb-1">{t.upload.demoTitle}</div>
            <p className="text-xs text-[#666] leading-snug mb-3 flex-1">{t.upload.demoHint}</p>
            <div>
              <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={loadDemo}>{t.upload.demo}</Button>
            </div>
          </div>
        </div>

        <details className="mt-3 bg-white border border-[#F2C5BB] rounded-xl shadow-sm group">
          <summary className="cursor-pointer select-none px-4 py-3 text-sm font-bold text-[#092140]">{t.upload.aiTitle}</summary>
          <div className="px-4 pb-4 text-xs text-[#555] leading-relaxed">
            <p className="mb-3">{t.upload.aiIntro}</p>
            <ol className="list-decimal pl-5 mb-3 space-y-1">
              <li>{t.upload.aiStep1}</li>
              <li>{t.upload.aiStep2}</li>
              <li>{t.upload.aiStep3}</li>
            </ol>
            <pre className="whitespace-pre-wrap bg-[#F2F2F2] border border-[#F2C5BB] rounded-lg p-3 text-[11px] leading-snug max-h-64 overflow-auto mb-2" tabIndex={0}>{aiPrompt(lang)}</pre>
            <Button type="button" size="sm" className="rounded-full mb-3" onClick={copyPrompt}>{copied ? t.upload.aiCopied : t.upload.aiCopy}</Button>
            <span role="status" aria-live="polite" className="sr-only">{copied ? t.upload.aiCopied : ''}</span>
            <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2 mb-2">{t.upload.aiPrivacy}</p>
            <p>{t.upload.aiDirect}</p>
          </div>
        </details>
        {loading && <div className="mt-4 text-center text-[#BF452A] font-medium animate-pulse">Processando arquivo...</div>}

        {error && (
          <Alert variant="destructive" className="mt-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Aviso de privacidade */}
        <Alert className="mt-5 bg-amber-50 border-amber-200 text-amber-800 text-xs">
          <IconWarning size={15} className="shrink-0 text-amber-600" />
          <AlertDescription>
            <strong>Seus dados ficam apenas no seu navegador.</strong> O QuickFlow não envia nem armazena nenhuma informação em servidores. Se você atualizar ou fechar a página, os dados serão perdidos.
          </AlertDescription>
        </Alert>

        {/* CTA da criadora */}
        <div className="mt-8 bg-[#092140] rounded-2xl px-6 py-5 flex flex-col sm:flex-row items-center gap-4">
          <img src="/quickflow/logo-white.png" alt="Vic Duarte" className="h-10 object-contain shrink-0" />
          <div className="flex-1 text-center sm:text-left">
            <p className="text-white text-sm font-semibold mb-0.5">Criado por Vic Duarte</p>
            <p className="text-[#D99789] text-xs leading-snug">
              Especialista em gestão estratégica e aprendizagem. Ajuda times e organizações a usarem dados de fluxo para tomar decisões melhores e entregar mais valor.
            </p>
          </div>
          <Button asChild size="sm" className="shrink-0 rounded-full">
            <a href="https://vicduarte.com.br/" target="_blank" rel="noopener noreferrer">
              <span className="flex items-center gap-1.5">Conheça o trabalho <IconExternalLink size={12} /></span>
            </a>
          </Button>
        </div>

      </div>
    </div>
  )
}
