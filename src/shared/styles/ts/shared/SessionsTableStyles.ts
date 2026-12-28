// noinspection TypeScriptExplicitMemberType

// NOTA (dez/2026): criado com a tabela das sessões, que é a mesma na
// administração e em "Minha conta".
//
// O "relative" segura dentro da área que rola o título escondido (sr-only) da última
// coluna; sem ele, no celular, a página inteira rolava de lado.
export const sessionsTableClasses = {
    wrapper: "relative overflow-x-auto",
    table: "w-full min-w-[720px] text-left text-sm",
    head: "text-xs uppercase tracking-wide text-white/50",
    headCell: "py-2 pr-4 font-medium",
    cell: "py-3 pr-4 border-t border-white/10 align-top",
    action: "text-sakura underline underline-offset-4 hover:text-white transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer",
    current: "inline-flex items-center rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-100 whitespace-nowrap",
    muted: "text-white/50",
};
