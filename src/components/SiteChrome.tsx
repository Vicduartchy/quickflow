import { useState } from 'react'
import { useApp } from '../lib/context'
import { IconArrowLeft } from './Icons'
import QuickFlowLogo from './QuickFlowLogo'

const SITE = 'https://vicduarte.com.br'

// Cabeçalho idêntico ao do site vicduarte.com.br; o QuickFlow é uma subpágina de "Experimentações com IA".
export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const itens = [
    { href: `${SITE}/#inicio`, label: 'Início' },
    { href: `${SITE}/#quadro`, label: 'O quadro' },
    { href: `${SITE}/experimentacoes/`, label: 'Experimentações com IA', on: true },
    { href: `${SITE}/livro/`, label: 'Livro' },
    { href: `${SITE}/publicacoes/`, label: 'Publicações' },
    { href: `${SITE}/alunos/`, label: 'Alunos' },
  ]
  return (
    <>
      <a className="skip" href="#conteudo">Pular para o conteúdo</a>
      <header className={'site' + (open ? ' open-menu' : '')}>
        <div className="in">
          <a className="lg" href={`${SITE}/`}><img src="/quickflow/vic-duarte-logo.svg" alt="Vic Duarte" /></a>
          <nav className={open ? 'open' : undefined} aria-label="Principal">
            {itens.map(i => <a key={i.href} href={i.href} className={i.on ? 'on' : undefined}>{i.label}</a>)}
            <a className="cta" href={`${SITE}/contato/`}>Contato <span>→</span></a>
          </nav>
          <button className="burger" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} onClick={() => setOpen(o => !o)}>
            {open ? 'Fechar' : 'Menu'}
          </button>
        </div>
      </header>
    </>
  )
}

// Faixa da ferramenta: trilha de navegação, nova análise e idioma
export function ToolBar() {
  const { lang, toggleLang, resetAll, step } = useApp()
  return (
    <div className="qf-bar print:hidden">
      <div className="in">
        <div className="flex items-center gap-3 flex-wrap">
          <p className="mono">
            <a href={`${SITE}/experimentacoes/`}>Experimentações com IA</a> <span aria-hidden="true">/</span>
          </p>
          <QuickFlowLogo size={30} />
        </div>
        <div className="flex items-center gap-3">
          {step !== 'upload' && (
            <button
              onClick={resetAll}
              className="text-sm font-bold bg-[#BF452A] hover:bg-[#a33a22] text-white px-4 py-1.5 transition-colors flex items-center gap-1.5"
            >
              <IconArrowLeft size={14} /> {lang === 'en-US' ? 'New analysis' : 'Nova análise'}
            </button>
          )}
          <button onClick={toggleLang} className="text-sm font-bold text-[#092140] border border-[#092140] hover:bg-[#092140] hover:text-white px-3 py-1 transition-colors" aria-label={lang === 'pt-BR' ? 'Switch to English' : 'Mudar para português'}>
            {lang === 'pt-BR' ? 'EN' : 'PT'}
          </button>
        </div>
      </div>
    </div>
  )
}

export function SiteFooter() {
  return (
    <footer className="foot print:hidden">
      <div className="cx">
        <div className="fg">
          <div><img src="/quickflow/vic-duarte-logo-escuro.svg" alt="Vic Duarte" /><p>Agile Coach Sênior · Professora</p></div>
          <nav aria-label="Rodapé">
            <div><b>O site</b><a href={`${SITE}/#quadro`}>O quadro</a><a href={`${SITE}/experimentacoes/`}>Experimentações com IA</a><a href={`${SITE}/alunos/`}>Alunos</a><a href={`${SITE}/#trajetoria`}>Trajetória</a></div>
            <div><b>Livro</b><a href={`${SITE}/livro/`}>Sobre o livro</a><a href={`${SITE}/livro/#ler`}>Baixar grátis</a><a href="https://amzn.to/3W5WlDn" target="_blank" rel="noopener noreferrer">Comprar na Amazon</a></div>
            <div><b>QuickFlow</b><a href="https://github.com/Vicduartchy/quickflow" target="_blank" rel="noopener noreferrer">Código no GitHub ↗</a><a href="https://github.com/Vicduartchy/quickflow/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">Licença MIT ↗</a><a href={`${SITE}/contato/`}>Contato</a></div>
          </nav>
        </div>
        <div className="fb"><span>Vic Duarte · QuickFlow é open source e gratuito</span><a href="https://www.linkedin.com/in/vic-duarte/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></div>
      </div>
    </footer>
  )
}
