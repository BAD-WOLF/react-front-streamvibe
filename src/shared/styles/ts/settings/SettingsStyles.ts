// noinspection TypeScriptExplicitMemberType

// NOTA (dez/2026): o painel de configurações do owner. Mesma linguagem visual
// do painel do sistema e da administração (SystemStyles, AdminStyles):
// cartões translúcidos, o roxo dos controles, os nomes das variáveis e os
// valores em fonte monoespaçada.
export const settingsClasses = {
    page: "max-w-6xl mx-auto w-full px-4 sm:px-6 md:px-8 pt-24 pb-12 text-white space-y-6",
    header: "flex flex-col gap-2",
    title: "text-3xl md:text-4xl font-black text-[#F0F4F8] drop-shadow-xl",
    subtitle: "text-sm text-white/70",
    group: "space-y-4",
    groupTitle: "text-xl font-semibold text-[#F0F4F8]",
    groupHint: "text-sm text-white/60",
    cards: "grid grid-cols-1 gap-4 xl:grid-cols-2",
    card: "rounded-2xl border border-white/10 bg-white/5 p-5 space-y-4 min-w-0",
    cardHeader: "flex flex-wrap items-start justify-between gap-3",
    name: "font-mono text-sm font-semibold break-all",
    description: "text-sm text-white/70 leading-relaxed",
    flags: "flex flex-wrap items-center gap-2",
    flag: "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
    flagTones: {
        secret: "bg-amber-500/20 text-amber-100",
        overridden: "bg-[#5B21B6]/40 text-white",
        readOnly: "bg-white/10 text-white/70",
        warning: "bg-red-500/25 text-red-100",
    },
    label: "text-xs uppercase tracking-wide text-white/50",
    value: "font-mono text-xs leading-relaxed text-white/85 break-all whitespace-pre-wrap",
    muted: "text-white/50",
    effective: "rounded-xl border border-white/10 bg-black/20 p-3 space-y-1",
    sources: "w-full text-left text-xs",
    sourceHead: "text-[0.7rem] uppercase tracking-wide text-white/50",
    sourceHeadCell: "py-1.5 pr-3 font-medium whitespace-nowrap",
    sourceCell: "py-1.5 pr-3 border-t border-white/10 align-top",
    sourceActive: "text-emerald-200 font-semibold whitespace-nowrap",
    editor: "space-y-2",
    field: "flex flex-col gap-1 text-sm",
    input: "w-full rounded-md border border-white/20 bg-[#0E1B2E] px-3 py-2 font-mono text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#5B21B6]",
    hint: "text-xs text-white/50",
    actions: "flex flex-wrap items-center gap-3",
    button: "inline-flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[#5B21B6] to-[#9B111E] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer",
    secondaryButton: "inline-flex items-center justify-center gap-2 rounded-md border border-white/20 bg-white/10 px-4 py-2 text-sm text-white hover:bg-white/20 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer",
};
