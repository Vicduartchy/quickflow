import { useApp } from '../lib/context'
import { IconArrowLeft } from './Icons'

export default function Navbar() {
  const { t, lang, toggleLang, resetAll, step } = useApp()
  return (
    <nav className="bg-[#092140] text-white px-6 py-3 flex items-center justify-between shadow">
      <button onClick={resetAll} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
        {/* Logo QuickFlow — versão escura com filtro CSS para branco (mantém transparência) */}
        <img src="/quickflow/quickflow-logo-dark.png" alt="QuickFlow" className="h-10 object-contain" style={{ filter: 'brightness(0) invert(1)' }} />
        {/* Separador */}
        <span className="text-white/30 text-lg font-thin select-none">|</span>
        {/* Logo Vic Duarte */}
        <img src="/quickflow/logo-white.png" alt="Vic Duarte" className="h-8 object-contain" />
      </button>
      <div className="flex items-center gap-4">
        {step !== 'upload' && (
          <span className="text-[#D99789] text-sm">
            {step === 'mapping' && `② ${t.steps.mapping}`}
            {step === 'policy' && `③ ${t.steps.policy}`}
            {step === 'dashboard' && `④ ${t.steps.dashboard}`}
          </span>
        )}
        {step !== 'upload' && (
          <button
            onClick={resetAll}
            className="text-sm font-medium bg-[#BF452A] hover:bg-[#a33a22] text-white px-4 py-1.5 rounded-full transition-colors flex items-center gap-1.5"
          >
            <IconArrowLeft size={14} /> Nova análise
          </button>
        )}
        <button onClick={toggleLang} className="text-sm text-[#D99789] hover:text-white border border-[#D99789] hover:border-white px-3 py-1 rounded transition-colors">
          {lang === 'pt-BR' ? 'EN' : 'PT'}
        </button>
      </div>
    </nav>
  )
}
