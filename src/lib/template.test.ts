import { describe, it, expect } from 'vitest'
import { TEMPLATE_HEADERS, templateCsv, templateRows, templateObjects, aiPrompt } from './template'
import { autoMapColumns, buildWorkItems } from './mapping'

describe('planilha modelo genérica', () => {
  for (const lang of ['pt-BR', 'en-US'] as const) {
    it(`é mapeada automaticamente em todos os campos (${lang})`, () => {
      const mapping = autoMapColumns(TEMPLATE_HEADERS[lang])
      expect(Object.values(mapping).every(v => v !== null)).toBe(true)
      expect(new Set(Object.values(mapping)).size).toBe(6)
    })

    it(`gera itens concluídos e em andamento (${lang})`, () => {
      const mapping = autoMapColumns(TEMPLATE_HEADERS[lang])
      const items = buildWorkItems(templateObjects(lang), mapping)
      expect(items).toHaveLength(10)
      expect(items.filter(i => i.exitDate)).toHaveLength(7)
      expect(items.filter(i => !i.exitDate)).toHaveLength(3)
    })

    it(`tem cabeçalho e 10 linhas no CSV (${lang})`, () => {
      const linhas = templateCsv(lang).trim().split('\n')
      expect(linhas).toHaveLength(11)
      expect(linhas[0].split(',')).toEqual(TEMPLATE_HEADERS[lang])
      expect(templateRows(lang).every(r => r.length === 6)).toBe(true)
    })

    it(`o prompt cita as colunas do modelo e não menciona ferramentas (${lang})`, () => {
      const p = aiPrompt(lang)
      expect(p).toContain(TEMPLATE_HEADERS[lang].join(', '))
      expect(p).not.toMatch(/jira|azure|trello/i)
    })
  }
})
