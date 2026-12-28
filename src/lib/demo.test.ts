import { describe, it, expect } from 'vitest'
import { generateDemoRows, DEMO_HEADERS } from './demo'
import { autoMapColumns, buildWorkItems } from './mapping'

const HOJE = new Date(2026, 5, 15)

describe('dados de exemplo', () => {
  it('são determinísticos (mesmos dados a cada geração)', () => {
    expect(generateDemoRows(160, HOJE)).toEqual(generateDemoRows(160, HOJE))
  })

  it('são mapeados automaticamente para todos os campos', () => {
    const mapping = autoMapColumns(DEMO_HEADERS)
    expect(Object.values(mapping).every(v => v !== null)).toBe(true)
  })

  it('geram itens concluídos e itens em andamento', () => {
    const items = buildWorkItems(generateDemoRows(160, HOJE), autoMapColumns(DEMO_HEADERS))
    expect(items.length).toBe(160)
    expect(items.some(i => i.exitDate)).toBe(true)
    expect(items.some(i => !i.exitDate)).toBe(true)
  })

  it('mantêm o Aging WIP realista (itens em andamento com menos de 40 dias)', () => {
    const items = buildWorkItems(generateDemoRows(160, HOJE), autoMapColumns(DEMO_HEADERS))
    const abertos = items.filter(i => !i.exitDate)
    expect(abertos.length).toBeGreaterThan(0)
    for (const i of abertos) {
      const idade = (HOJE.getTime() - i.entryDate.getTime()) / 86400000
      expect(idade).toBeLessThanOrEqual(40)
    }
  })

  it('usam só dados fictícios', () => {
    const texto = JSON.stringify(generateDemoRows(160, HOJE))
    expect(texto).toContain('Projeto Demo')
  })
})
