import { useMemo, useState } from 'react'
import {
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, BarChart, Bar, LabelList,
  AreaChart, Area, Legend, PieChart, Pie, Cell,
} from 'recharts'
import type { WorkItem, GroupBy } from '../../types'
import { getPercentile, getGroupKey, getGroupLabel } from '../../lib/mapping'
import { IconTrophy, IconCircleDot } from '../Icons'
import { useApp } from '../../lib/context'

interface Props { items: WorkItem[]; agingItems: WorkItem[]; groupBy: GroupBy; excludeZeroCT?: boolean }

const C = { navy: '#092140', terra: '#BF452A', salmon: '#D99789', blush: '#F2C5BB' }

// Dica (tooltip) no mesmo estilo do site: borda rosa, cantos retos
const TT = { fontSize: 12, borderRadius: 0, border: '1px solid #F2C5BB', boxShadow: '0 2px 0 rgba(9,33,64,.14)', color: '#092140' }

const PALETTE = [
  C.terra, C.navy, C.salmon, '#6B7280', '#10B981', '#8B5CF6', '#F59E0B',
  '#3B82F6', '#EC4899', '#14B8A6', '#F97316', '#84CC16',
]

export default function Charts({ items, agingItems, groupBy, excludeZeroCT }: Props) {
  const concluded = items.filter(i => i.cycleTime !== undefined)
  const concludedFiltered = excludeZeroCT ? concluded.filter(i => i.cycleTime! > 0) : concluded
  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 print:grid-cols-1">
      <ScatterplotChart items={concludedFiltered} groupBy={groupBy} />
      <ThroughputRunChart items={concludedFiltered} groupBy={groupBy} />
      <AgingChart items={agingItems} />
      <HistogramChart items={concludedFiltered} />
      <CFDChart items={items} groupBy={groupBy} />
      <BreakdownChart items={items} />
    </div>
  )
}

// ─── Card com explicação colapsável ──────────────────────────────────────────

import { IconSearch } from '../Icons'

function Card({
  title, desc, explanation, insight, children,
}: {
  title: string
  desc: string
  explanation: string
  insight: string
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const { lang } = useApp()
  return (
    <div className="bg-white rounded-xl border border-[#F2C5BB] shadow-sm p-5 print:break-inside-avoid flex flex-col">
      <div className="flex items-start justify-between mb-1">
        <h3 className="font-bold text-[#092140]">{title}</h3>
        <button
          onClick={() => setOpen(o => !o)}
          aria-expanded={open}
          className="ml-2 shrink-0 flex items-center gap-1.5 px-3 min-h-9 rounded-full border border-[#BF452A] text-[#BF452A] hover:bg-[#BF452A] hover:text-white text-xs font-bold transition-colors"
        >
          <span aria-hidden="true">{open ? '–' : '?'}</span>
          <span>{lang === 'en-US' ? 'How to read' : 'Como ler'}</span>
        </button>
      </div>
      <p className="text-[#8a5a50] text-xs mb-2">{desc}</p>
      {open && (
        <div className="mb-4 bg-[#F9F4F2] border border-[#F2C5BB] rounded-lg px-4 py-3 text-xs text-[#092140] leading-relaxed">
          {explanation}
        </div>
      )}
      {!open && <div className="mb-2" />}
      <div className="flex-1">
        {children}
      </div>
      <div className="mt-4 pt-3 border-t border-gray-100">
        <p className="text-xs text-[#555] leading-relaxed flex items-start gap-1.5">
          <IconSearch size={13} className="text-[#BF452A] shrink-0 mt-0.5" />
          <span><strong className="text-[#092140]">Insight Kanban:</strong> {insight}</span>
        </p>
      </div>
    </div>
  )
}

function Empty({ msg }: { msg?: string }) {
  return (
    <div className="h-64 flex flex-col items-center justify-center gap-1 text-center border border-dashed border-[#F2C5BB] text-[#8a5a50] text-sm px-4">
      <span className="font-semibold text-[#092140]">{msg ?? 'Sem dados suficientes.'}</span>
      <span className="text-xs">Ajuste os filtros ou confira o mapeamento das colunas.</span>
    </div>
  )
}

// ─── Scatterplot ──────────────────────────────────────────────────────────────

function ScatterplotChart({ items }: { items: WorkItem[]; groupBy: GroupBy }) {
  const sorted = items.map(i => i.cycleTime!).sort((a, b) => a - b)
  const p50 = getPercentile(sorted, 50)
  const p85 = getPercentile(sorted, 85)
  const p95 = getPercentile(sorted, 95)
  const data = items.map(i => ({ x: i.exitDate!.getTime(), y: i.cycleTime!, id: i.id }))

  const explanation =
    'Cada ponto representa um item entregue. O eixo horizontal mostra quando foi concluído e o eixo vertical mostra quantos dias levou (Cycle Time). ' +
    'Quanto mais alto o ponto, mais tempo o item ficou em andamento. ' +
    'As linhas tracejadas são os percentis: P50 significa que metade dos itens foi entregue em até esse tempo; P85 e P95 mostram os limites para 85% e 95% dos itens, respectivamente. ' +
    'Use o P85 como referência para dar previsões de prazo com alta confiança — ao prometer uma entrega, diga que ela ocorrerá em até P85 dias.'

  const insight = 'No Kanban, o foco não é a média, mas a previsibilidade. O P85 é o seu SLA (Acordo de Nível de Serviço). Use-o para prometer prazos com 85% de confiança. Pontos muito acima do P85 formam a "cauda longa", indicando variabilidade que deve ser mitigada com limites de WIP e remoção de bloqueios.'

  return (
    <Card title="Cycle Time Scatterplot" desc="Distribuição do Cycle Time por item concluído." explanation={explanation} insight={insight}>
      {items.length === 0 ? <Empty /> : (
        <>
          <div className="flex gap-4 mb-3 flex-wrap">
            {[
              { label: 'P50', value: p50, color: C.terra },
              { label: 'P85', value: p85, color: C.salmon },
              { label: 'P95', value: p95, color: C.navy },
            ].map(({ label, value, color }) => (
              <div key={label} className="flex items-center gap-1.5">
                <span className="inline-block w-6 h-0.5 border-t-2 border-dashed" style={{ borderColor: color }} />
                <span className="text-xs font-semibold" style={{ color }}>{label}: {value}d</span>
              </div>
            ))}
          </div>
          <div className="flex">
            <ResponsiveContainer width="100%" height={260}>
              <ScatterChart margin={{ top: 10, right: 8, bottom: 10, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.blush} />
                <XAxis dataKey="x" type="number" domain={['auto', 'auto']} tick={{ fontSize: 10, fill: C.salmon }}
                  tickFormatter={v => new Date(v).toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' })} />
                <YAxis dataKey="y" tick={{ fontSize: 11, fill: C.salmon }} unit="d" />
                <Tooltip content={({ payload }) => {
                  if (!payload?.length) return null
                  const d = payload[0].payload
                  return (
                    <div className="bg-white border border-[#F2C5BB] px-3 py-2 rounded shadow text-xs">
                      <div>ID: {d.id}</div><div>Cycle Time: {d.y}d</div><div>{new Date(d.x).toLocaleDateString('pt-BR')}</div>
                    </div>
                  )
                }} />
                <ReferenceLine y={p50} stroke={C.terra} strokeDasharray="4 2" />
                <ReferenceLine y={p85} stroke={C.salmon} strokeDasharray="4 2" />
                <ReferenceLine y={p95} stroke={C.navy} strokeDasharray="4 2" />
                <Scatter data={data} fill={C.terra} fillOpacity={0.6} r={3} />
              </ScatterChart>
            </ResponsiveContainer>
            {/* Rótulos dos percentis fora do gráfico, à direita */}
            <div className="flex flex-col justify-between pl-2 py-2" style={{ height: 260 }}>
              {[{ label: 'P95', value: p95, color: C.navy }, { label: 'P85', value: p85, color: C.salmon }, { label: 'P50', value: p50, color: C.terra }].map(({ label, value, color }) => (
                <div key={label} className="flex flex-col items-start">
                  <span className="text-[10px] font-bold leading-none" style={{ color }}>{label}</span>
                  <span className="text-[10px] leading-none" style={{ color }}>{value}d</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </Card>
  )
}

// ─── Throughput Run Chart ─────────────────────────────────────────────────────

function ThroughputRunChart({ items, groupBy }: { items: WorkItem[]; groupBy: GroupBy }) {
  const data = useMemo(() => {
    const counts = new Map<string, number>()
    for (const item of items) {
      const key = getGroupKey(item.exitDate!, groupBy)
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, count]) => ({ key, count }))
  }, [items, groupBy])

  const showLabels = data.length <= 24

  const label = getGroupLabel(groupBy, 'pt-BR')
  const explanation =
    `Cada barra mostra quantos itens o time entregou em uma ${label}. ` +
    'Barras altas indicam períodos de alta produtividade; barras baixas podem sinalizar impedimentos, feriados ou acúmulo de trabalho não entregue. ' +
    'Observe a consistência: um time saudável tende a ter barras com alturas parecidas ao longo do tempo. ' +
    'Variações bruscas merecem investigação — tanto picos (possível entrega em lote) quanto quedas (possível bloqueio ou sobrecarga).'

  const insight = 'Mede a "taxa de saída" (Departure Rate) do sistema. O objetivo não é maximizar a entrega em um único período, mas buscar uma cadência sustentável e previsível. Variações altas indicam entregas em lote (batching), o que sobrecarrega etapas downstream. Busque fluxo contínuo.'

  return (
    <Card title="Throughput Run Chart" desc={`Itens concluídos por ${label}.`} explanation={explanation} insight={insight}>
      {data.length === 0 ? <Empty /> : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ top: showLabels ? 20 : 10, right: 20, bottom: 20, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.blush} />
            <XAxis dataKey="key" tick={{ fontSize: 10, fill: C.salmon }} angle={-30} textAnchor="end" />
            <YAxis tick={{ fontSize: 11, fill: C.salmon }} />
            <Tooltip contentStyle={TT} formatter={(v) => [v, 'itens']} />
            <Bar dataKey="count" fill={C.terra} radius={[3, 3, 0, 0]}>
              {showLabels && (
                <LabelList dataKey="count" position="top" style={{ fontSize: 9, fill: C.navy, fontWeight: 600 }} />
              )}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  )
}

// ─── Aging Chart ──────────────────────────────────────────────────────────────

function AgingChart({ items }: { items: WorkItem[] }) {
  // Sempre usa a data de hoje como referência — itens sem Closed Date estão em andamento agora
  const refDate = new Date()

  // Obtém statuses únicos ordenados por quantidade de itens (mais cheio primeiro)
  const statuses = useMemo(() => {
    const counts = new Map<string, number>()
    for (const i of items) {
      const s = i.currentStatus ?? 'Unknown'
      counts.set(s, (counts.get(s) ?? 0) + 1)
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([s]) => s)
  }, [items])

  // Calcula idade de cada item
  const dataWithAge = useMemo(() => items.map((i, idx) => {
    const status = i.currentStatus ?? 'Unknown'
    const statusIdx = statuses.indexOf(status)
    const jitter = ((idx * 2654435761) % 1000) / 1000 * 0.6 - 0.3
    const age = Math.round((refDate.getTime() - i.entryDate.getTime()) / (1000 * 60 * 60 * 24))
    return { id: i.id, status, statusIdx: statusIdx + jitter, age, _statusIdx: statusIdx }
  }), [items, statuses])

  const ages = dataWithAge.map(d => d.age).sort((a, b) => a - b)
  const p85 = getPercentile(ages, 85)
  const p95 = getPercentile(ages, 95)

  // Separa pontos em 3 zonas de risco para colorir diferente
  const dataNormal = dataWithAge.filter(d => d.age <= p85)
  const dataWarning = dataWithAge.filter(d => d.age > p85 && d.age <= p95)
  const dataCritical = dataWithAge.filter(d => d.age > p95)

  // Top 10 mais envelhecidos
  const top10 = useMemo(() =>
    [...dataWithAge].sort((a, b) => b.age - a.age).slice(0, 10)
  , [dataWithAge])

  const explanation =
    'Mostra os itens que ainda estão em andamento (sem data de conclusão) e há quantos dias cada um está no fluxo, calculado sempre a partir de hoje. ' +
    'O eixo X mostra o status atual; o eixo Y mostra a idade em dias. ' +
    'Círculos verdes estão dentro do normal; triângulos laranja ultrapassaram o P85 e merecem atenção; losangos vermelhos ultrapassaram o P95 e são urgentes. ' +
    'Colunas com muitos pontos altos indicam gargalos naquele status.'

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tooltipContent = (props: any) => {
    const payload = props?.payload
    if (!payload?.length) return null
    const d = payload[0].payload
    const zone = d.age > p95 ? 'Crítico' : d.age > p85 ? 'Atenção' : 'Normal'
    const zoneColor = d.age > p95 ? '#EF4444' : d.age > p85 ? '#F59E0B' : '#10B981'
    return (
      <div className="bg-white border border-[#F2C5BB] px-3 py-2 rounded shadow text-xs">
        <div className="font-bold mb-1 flex items-center gap-1" style={{ color: zoneColor }}><IconCircleDot size={8} />{zone}</div>
        <div>ID: {d.id}</div>
        <div>Status: {d.status}</div>
        <div>Idade: {d.age} dias</div>
      </div>
    )
  }

  const insight = 'O envelhecimento do WIP (WIP Aging) é a métrica antecedente mais importante do Kanban. Itens na zona laranja ou vermelha estão prestes a estourar o SLA (P85). Discuta-os diariamente na Kanban Meeting: "O que precisamos fazer para mover este item hoje?"'

  return (
    <Card title="Aging Chart" desc="Tempo em andamento dos itens WIP. Cor e forma indicam a zona de risco." explanation={explanation} insight={insight}>
      {dataWithAge.length === 0 ? <Empty msg="Nenhum item em andamento." /> : (
        <>
          {/* Legenda de zonas */}
          <div className="flex gap-4 mb-3 flex-wrap">
            <div className="flex items-center gap-1.5"><span className="text-[#10B981] text-sm leading-none" aria-hidden="true">●</span><span className="text-xs text-[#555]">Normal (≤ P85)</span></div>
            <div className="flex items-center gap-1.5"><span className="text-[#F59E0B] text-sm leading-none" aria-hidden="true">▲</span><span className="text-xs text-[#555]">Atenção (P85–P95)</span></div>
            <div className="flex items-center gap-1.5"><span className="text-[#EF4444] text-sm leading-none" aria-hidden="true">◆</span><span className="text-xs text-[#555]">Crítico (&gt; P95)</span></div>
            <div className="ml-auto flex items-center gap-3">
              <span className="text-xs font-semibold" style={{ color: C.salmon }}>P85: {p85}d</span>
              <span className="text-xs font-semibold" style={{ color: C.terra }}>P95: {p95}d</span>
            </div>
          </div>

          <div className="flex">
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart margin={{ top: 10, right: 8, bottom: 60, left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.blush} />
                <XAxis
                  dataKey="statusIdx"
                  type="number"
                  domain={[-0.5, statuses.length - 0.5]}
                  ticks={statuses.map((_, i) => i)}
                  tickFormatter={(v: number) => statuses[Math.round(v)] ?? ''}
                  tick={{ fontSize: 10, fill: C.navy }}
                  angle={-30}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis dataKey="age" type="number" tick={{ fontSize: 11, fill: C.salmon }} unit="d" />
                <Tooltip content={tooltipContent} />
                <ReferenceLine y={p85} stroke={C.salmon} strokeDasharray="4 2" />
                <ReferenceLine y={p95} stroke={C.terra} strokeDasharray="4 2" />
                {/* Pontos normais */}
                <Scatter data={dataNormal} fill="#10B981" fillOpacity={0.55} r={3} />
                {/* Pontos de atenção */}
                <Scatter data={dataWarning} fill="#F59E0B" fillOpacity={0.85} shape="triangle" />
                {/* Pontos críticos */}
                <Scatter data={dataCritical} fill="#EF4444" fillOpacity={0.95} shape="diamond" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          {/* Top 10 mais envelhecidos */}
          {top10.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-bold text-[#092140] mb-2 flex items-center gap-1.5"><IconTrophy size={13} className="text-[#BF452A]" /> Top 10 itens mais envelhecidos</p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-[#F9F4F2]">
                      <th className="text-left px-3 py-1.5 text-[#092140] font-semibold border-b border-[#F2C5BB]">#</th>
                      <th className="text-left px-3 py-1.5 text-[#092140] font-semibold border-b border-[#F2C5BB]">ID</th>
                      <th className="text-left px-3 py-1.5 text-[#092140] font-semibold border-b border-[#F2C5BB]">Status</th>
                      <th className="text-right px-3 py-1.5 text-[#092140] font-semibold border-b border-[#F2C5BB]">Idade</th>
                      <th className="text-center px-3 py-1.5 text-[#092140] font-semibold border-b border-[#F2C5BB]">Zona</th>
                    </tr>
                  </thead>
                  <tbody>
                    {top10.map((item, i) => {
                      const isCritical = item.age > p95
                      const isWarning = item.age > p85 && !isCritical
                      return (
                        <tr key={item.id} className={i % 2 === 0 ? 'bg-white' : 'bg-[#FAFAFA]'}>
                          <td className="px-3 py-1.5 text-[#888]">{i + 1}</td>
                          <td className="px-3 py-1.5 font-mono font-semibold text-[#092140]">{item.id}</td>
                          <td className="px-3 py-1.5 text-[#555]">{item.status}</td>
                          <td className="px-3 py-1.5 text-right font-bold" style={{ color: isCritical ? '#EF4444' : isWarning ? '#F59E0B' : '#10B981' }}>{item.age}d</td>
                          <td className="px-3 py-1.5 text-center"><IconCircleDot size={8} style={{ color: isCritical ? '#EF4444' : isWarning ? '#F59E0B' : '#10B981' }} /></td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </Card>
  )
}

// ─── Histograma CT ────────────────────────────────────────────────────────────

function HistogramChart({ items }: { items: WorkItem[] }) {
  const data = useMemo(() => {
    if (items.length === 0) return []
    const max = Math.max(...items.map(i => i.cycleTime!))
    const bucket = Math.max(1, Math.round(max / 20))
    const counts = new Map<number, number>()
    for (const item of items) {
      const b = Math.floor(item.cycleTime! / bucket) * bucket
      counts.set(b, (counts.get(b) ?? 0) + 1)
    }
    return [...counts.entries()].sort(([a], [b]) => a - b).map(([s, count]) => ({ label: `${s}-${s + bucket}d`, count }))
  }, [items])

  const showLabels = data.length <= 20

  const explanation =
    'Agrupa os itens entregues por faixas de Cycle Time e mostra quantos itens caem em cada faixa. ' +
    'A barra mais alta revela a faixa de tempo mais comum para entregas — o "ritmo natural" do time. ' +
    'Uma distribuição concentrada à esquerda (poucos dias) indica um fluxo ágil e previsível. ' +
    'Uma distribuição espalhada ou com cauda longa à direita indica alta variabilidade — o time entrega itens com tempos muito diferentes, o que dificulta previsões. ' +
    'Barras isoladas à direita podem ser itens problemáticos que merecem análise individual.'

  const insight = 'A forma da distribuição revela a saúde do fluxo. Um sistema previsível tem uma curva estreita (baixa variabilidade). Uma curva achatada com cauda longa à direita indica que o sistema é governado por exceções e bloqueios, não por políticas explícitas de fluxo.'

  return (
    <Card title="Histograma Cycle Time" desc="Frequência de cada faixa de Cycle Time." explanation={explanation} insight={insight}>
      {data.length === 0 ? <Empty /> : (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ top: showLabels ? 20 : 10, right: 20, bottom: 20, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.blush} />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: C.salmon }} angle={-30} textAnchor="end" />
            <YAxis tick={{ fontSize: 11, fill: C.salmon }} />
            <Tooltip contentStyle={TT} formatter={(v) => [v, 'itens']} />
            <Bar dataKey="count" fill={C.navy} radius={[3, 3, 0, 0]}>
              {showLabels && (
                <LabelList dataKey="count" position="top" style={{ fontSize: 9, fill: C.navy, fontWeight: 600 }} />
              )}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  )
}

// ─── CFD Chart ────────────────────────────────────────────────────────────────

function CFDChart({ items, groupBy }: { items: WorkItem[]; groupBy: GroupBy }) {
  const statuses = useMemo(() => [...new Set(items.map(i => i.currentStatus).filter(Boolean) as string[])], [items])
  const data = useMemo(() => {
    const byPeriod = new Map<string, Map<string, number>>()
    for (const item of items) {
      const key = getGroupKey(item.entryDate, groupBy)
      if (!byPeriod.has(key)) byPeriod.set(key, new Map())
      const s = item.currentStatus ?? 'Unknown'
      byPeriod.get(key)!.set(s, (byPeriod.get(key)!.get(s) ?? 0) + 1)
    }
    return [...byPeriod.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, counts]) => {
      const row: Record<string, unknown> = { key }
      for (const s of statuses) row[s] = counts.get(s) ?? 0
      return row
    })
  }, [items, groupBy, statuses])

  const explanation =
    'Mostra como os itens se distribuem entre os status ao longo do tempo. ' +
    'Cada cor representa um status; a altura total da pilha é o volume total de itens naquele período. ' +
    'Um fluxo saudável tem as camadas crescendo de forma proporcional e estável. ' +
    'Se uma camada (especialmente WIP ou status intermediários) crescer muito mais do que as outras, há acúmulo — sinal de gargalo. ' +
    'Se a camada "Concluído" parar de crescer enquanto as demais aumentam, o fluxo está represado.'

  const insight = 'O CFD é o raio-X do fluxo. Faixas que se alargam indicam acúmulo de WIP (gargalos). Faixas que se estreitam indicam inanição (starvation). Pela Lei de Little, manter a distância vertical (WIP) constante é essencial para manter a distância horizontal (Cycle Time) previsível.'

  return (
    <Card title="Cumulative Flow Diagram" desc="Evolução dos itens em cada status ao longo do tempo." explanation={explanation} insight={insight}>
      {data.length === 0 ? <Empty /> : (
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data} margin={{ top: 10, right: 20, bottom: 20, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.blush} />
            <XAxis dataKey="key" tick={{ fontSize: 10, fill: C.salmon }} angle={-30} textAnchor="end" />
            <YAxis tick={{ fontSize: 11, fill: C.salmon }} />
            <Tooltip contentStyle={TT} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            {statuses.map((s, i) => (
              <Area key={s} type="monotone" dataKey={s} stackId="1"
                stroke={PALETTE[i % PALETTE.length]} fill={PALETTE[i % PALETTE.length]} fillOpacity={0.7} />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      )}
    </Card>
  )
}

// ─── Stage Breakdown ─────────────────────────────────────────────────────────

type BreakdownMode = 'bar' | 'pie'

function BreakdownChart({ items }: { items: WorkItem[] }) {
  const [mode, setMode] = useState<BreakdownMode>('bar')

  const data = useMemo(() => {
    const counts = new Map<string, number>()
    for (const item of items) {
      const s = item.currentStatus ?? 'Unknown'
      counts.set(s, (counts.get(s) ?? 0) + 1)
    }
    return [...counts.entries()]
      .map(([status, count]) => ({ status, count }))
      .sort((a, b) => b.count - a.count)
  }, [items])

  const total = data.reduce((acc, d) => acc + d.count, 0)

  const explanation =
    'Mostra quantos itens estão em cada status no momento atual. ' +
    'No modo barras, é fácil comparar os volumes entre os status. No modo pizza, vê-se a proporção de cada um sobre o total. ' +
    'Um status com volume muito alto em relação aos demais pode indicar um gargalo ou ponto de acúmulo no fluxo. ' +
    'Idealmente, a maior fatia deve ser o status final (Concluído/Done). ' +
    'Se os status intermediários concentrarem a maior parte dos itens, o time está acumulando trabalho em progresso — o que aumenta o Cycle Time.'

  const insight = 'Identifica onde o trabalho está acumulado agora. Na Teoria das Restrições, o fluxo é limitado pelo gargalo. Se um status concentra grande parte do WIP, aplique um limite de WIP rigoroso nele para forçar a colaboração do time (Swarming) e resolver a restrição.'

  return (
    <Card
      title="Stage Breakdown"
      desc="Distribuição de itens por status (todos os estados)."
      explanation={explanation}
      insight={insight}
    >
      <div className="flex gap-2 mb-4">
        {(['bar', 'pie'] as BreakdownMode[]).map(m => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              mode === m
                ? 'bg-[#BF452A] text-white'
                : 'bg-[#F2F2F2] text-[#092140] hover:bg-[#F2C5BB]'
            }`}
          >
            {m === 'bar' ? 'Barras' : 'Pizza'}
          </button>
        ))}
      </div>

      {data.length === 0 ? <Empty /> : mode === 'bar' ? (
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 80, bottom: 5, left: 100 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.blush} />
            <XAxis type="number" tick={{ fontSize: 11, fill: C.salmon }} />
            <YAxis type="category" dataKey="status" tick={{ fontSize: 11, fill: C.navy }} width={95} />
            <Tooltip contentStyle={TT} formatter={(v) => [`${v} itens`, 'Total']} />
            <Bar dataKey="count" radius={[0, 3, 3, 0]}>
              {data.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
              <LabelList dataKey="count" position="right" style={{ fontSize: 10, fill: C.navy, fontWeight: 600 }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie
              data={data}
              dataKey="count"
              nameKey="status"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label={({ name, value }: { name?: string; value?: number }) => `${name ?? ''}: ${(((value ?? 0) / total) * 100).toFixed(1)}%`}
              labelLine={true}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={TT} formatter={(v) => [`${v} itens`, 'Total']} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </Card>
  )
}
