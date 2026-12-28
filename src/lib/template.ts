// Planilha modelo e prompt de IA genéricos: servem para qualquer base, de qualquer ferramenta.
import type { Lang } from '../types'

export const TEMPLATE_HEADERS: Record<Lang, string[]> = {
  'pt-BR': ['ID', 'Tipo', 'Time', 'Data de entrada', 'Data de saída', 'Status'],
  'en-US': ['ID', 'Type', 'Team', 'Entry date', 'Exit date', 'Status'],
}

// 10 linhas fictícias. Datas em AAAA-MM-DD; item sem data de saída = ainda em andamento.
const SAMPLE: string[][] = [
  ['101', 'A', 'Time 1', '2026-01-05', '2026-01-09', 'Done'],
  ['102', 'A', 'Time 1', '2026-01-05', '2026-01-14', 'Done'],
  ['103', 'B', 'Time 2', '2026-01-07', '2026-01-12', 'Done'],
  ['104', 'A', 'Time 2', '2026-01-08', '2026-01-23', 'Done'],
  ['105', 'C', 'Time 1', '2026-01-12', '2026-01-16', 'Done'],
  ['106', 'B', 'Time 1', '2026-01-14', '2026-01-30', 'Done'],
  ['107', 'A', 'Time 2', '2026-01-19', '2026-01-22', 'Done'],
  ['108', 'C', 'Time 2', '2026-01-21', '', 'In progress'],
  ['109', 'A', 'Time 1', '2026-01-26', '', 'In progress'],
  ['110', 'B', 'Time 2', '2026-02-02', '', 'To do'],
]

const SAMPLE_LABELS: Record<Lang, { types: Record<string, string>; teams: Record<string, string>; status: Record<string, string> }> = {
  'pt-BR': {
    types: { A: 'História', B: 'Defeito', C: 'Tarefa' },
    teams: { 'Time 1': 'Time 1', 'Time 2': 'Time 2' },
    status: { Done: 'Concluído', 'In progress': 'Em andamento', 'To do': 'A fazer' },
  },
  'en-US': {
    types: { A: 'Story', B: 'Bug', C: 'Task' },
    teams: { 'Time 1': 'Team 1', 'Time 2': 'Team 2' },
    status: { Done: 'Done', 'In progress': 'In progress', 'To do': 'To do' },
  },
}

export function templateRows(lang: Lang): string[][] {
  const l = SAMPLE_LABELS[lang]
  return SAMPLE.map(([id, type, team, entry, exit, status]) => [
    id, l.types[type], l.teams[team], entry, exit, l.status[status],
  ])
}

function csvCell(v: string): string {
  return /[",\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
}

export function templateCsv(lang: Lang): string {
  const lines = [TEMPLATE_HEADERS[lang], ...templateRows(lang)].map(r => r.map(csvCell).join(','))
  return lines.join('\n') + '\n'
}

export function templateObjects(lang: Lang): Record<string, string>[] {
  const headers = TEMPLATE_HEADERS[lang]
  return templateRows(lang).map(r => Object.fromEntries(headers.map((h, i) => [h, r[i]])))
}

export function aiPrompt(lang: Lang): string {
  if (lang === 'en-US') {
    return `You are a data-organizing assistant. Below I will paste (or attach) a dataset exported from a work-management tool. It can come from any tool and be in any language.

Turn it into a CSV table with exactly these columns, in this order:
${TEMPLATE_HEADERS['en-US'].join(', ')}

Rules:
1. One row per work item.
2. Entry date: the date the work started. If there is no start date, use the creation date. Required.
3. Exit date: the date the work was finished. Leave it empty if the item is still in progress.
4. Write all dates as YYYY-MM-DD.
5. Status: the item's current state, keeping the original names.
6. Type and Team: fill them in if the dataset has them; otherwise leave them empty.
7. Do not invent data or dates. If something is missing or ambiguous, leave it empty.
8. Reply with the CSV inside a code block, with a header row and comma-separated values. After the CSV, list in a few short lines anything you were unsure about.

Dataset:
[PASTE OR ATTACH YOUR DATA HERE]`
  }
  return `Você é um assistente de organização de dados. Abaixo vou colar (ou anexar) uma base exportada de uma ferramenta de gestão de trabalho. Ela pode vir de qualquer ferramenta e estar em qualquer idioma.

Transforme-a em uma tabela CSV com exatamente estas colunas, nesta ordem:
${TEMPLATE_HEADERS['pt-BR'].join(', ')}

Regras:
1. Uma linha por item de trabalho.
2. Data de entrada: a data em que o trabalho começou. Se não houver data de início, use a data de criação. Obrigatória.
3. Data de saída: a data em que o trabalho foi concluído. Deixe vazia se o item ainda está em andamento.
4. Escreva todas as datas no formato AAAA-MM-DD.
5. Status: o estado atual do item, mantendo os nomes originais.
6. Tipo e Time: preencha se a base tiver essas informações; caso contrário, deixe vazio.
7. Não invente dados nem datas. Se algo estiver faltando ou ambíguo, deixe vazio.
8. Responda com o CSV dentro de um bloco de código, com linha de cabeçalho e valores separados por vírgula. Depois do CSV, liste em poucas linhas o que ficou em dúvida.

Base de dados:
[COLE OU ANEXE SEUS DADOS AQUI]`
}
