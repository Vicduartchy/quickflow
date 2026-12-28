// Dados de exemplo 100% fictícios, gerados de forma determinística para uma data de referência.
// Servem para experimentar o QuickFlow sem ter uma planilha à mão.
// Os nomes das colunas imitam uma exportação do Azure DevOps.

import type { FlowPolicy } from '../types'

export const DEMO_HEADERS = ['ID', 'Work Item Type', 'Area Path', 'Activated Date', 'Closed Date', 'State']

// Gerador pseudoaleatório simples (mulberry32): mesma semente, mesmos dados.
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function formatDate(d: Date): string {
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  return `${dd}/${mm}/${d.getFullYear()}`
}

const TEAMS = ['Projeto Demo\\Squad Alfa', 'Projeto Demo\\Squad Beta']
const TYPES = ['User Story', 'User Story', 'User Story', 'Bug', 'Task']

// A janela de datas acompanha o "hoje" informado, para o Aging WIP parecer realista.
export function generateDemoRows(count = 160, today: Date = new Date()): Record<string, unknown>[] {
  const rand = mulberry32(2026)
  const DAY = 86400000
  const base = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  const rows: Record<string, unknown>[] = []
  for (let i = 0; i < count; i++) {
    const inProgress = rand() < 0.08
    // Itens em andamento começaram nas últimas semanas; os concluídos, nos últimos 5 meses
    const startOffset = inProgress ? 1 + Math.floor(rand() * 35) : 5 + Math.floor(rand() * 150)
    const entry = new Date(base.getTime() - startOffset * DAY)
    // Tempo de ciclo com cauda longa: a maioria entrega rápido, poucos demoram
    const cycle = Math.max(1, Math.round(-Math.log(1 - rand()) * 6 + rand() * 3))
    const exit = new Date(entry.getTime() + cycle * DAY)
    const done = !inProgress && exit.getTime() <= base.getTime()
    rows.push({
      'ID': 1000 + i,
      'Work Item Type': TYPES[Math.floor(rand() * TYPES.length)],
      'Area Path': TEAMS[Math.floor(rand() * TEAMS.length)],
      'Activated Date': formatDate(entry),
      'Closed Date': done ? formatDate(exit) : '',
      'State': done ? 'Closed' : 'Active',
    })
  }
  return rows
}

// Política de fluxo já definida para os dados de exemplo, para ir direto ao dashboard.
export const DEMO_FLOW_POLICY: FlowPolicy = {
  statusConfigs: [
    { status: 'Active', category: 'wip', layer: 'none' },
    { status: 'Closed', category: 'done', layer: 'none' },
  ],
}
