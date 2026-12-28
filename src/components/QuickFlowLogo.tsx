// Marca do QuickFlow: post-it com colunas de Kanban e seta de fluxo, mais o nome em Bricolage.
export default function QuickFlowLogo({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <img src="/quickflow/quickflow-simbolo.svg" alt="" width={size} height={size} style={{ width: size, height: size }} />
      <span className="font-extrabold tracking-tight leading-none" style={{ fontSize: size * 0.72 }} aria-label="QuickFlow">
        <span className="text-[#092140]">Quick</span><span className="text-[#BF452A]">Flow</span>
      </span>
    </span>
  )
}
