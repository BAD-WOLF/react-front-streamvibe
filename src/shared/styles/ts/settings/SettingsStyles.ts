// noinspection TypeScriptExplicitMemberType

// NOTA (dez/2026): o painel de configurações do owner. Um assunto por vez (o
// menu à esquerda; no celular, uma fileira que rola), uma linha por
// configuração, e só a que está aberta mostra o campo e as fontes.
export const settingsClasses = {
    page: "max-w-6xl mx-auto w-full px-4 sm:px-6 md:px-8 pt-24 pb-12 text-white space-y-6",
    title: "text-3xl md:text-4xl font-black text-snow",
    subtitle: "mt-1 max-w-2xl text-sm text-white/60 leading-relaxed",

    toolbar: "flex flex-col gap-3 sm:flex-row sm:items-center",
    search: "relative flex-1",
    searchIcon: "absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40",
    searchInput: "w-full rounded-full border border-white/10 bg-panel py-2.5 pl-11 pr-4 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-sakura/60 transition",
    filter: "inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-sm transition cursor-pointer whitespace-nowrap",
    filterOn: "border-rose bg-rose/25 text-white",
    filterOff: "border-white/10 bg-panel text-white/60 hover:text-white",

    layout: "grid grid-cols-1 gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start",
    nav: "flex gap-2 overflow-x-auto scrollbar-hide lg:sticky lg:top-24 lg:flex-col lg:gap-1 lg:rounded-2xl lg:border lg:border-white/5 lg:bg-panel lg:p-2",
    navItem: "group flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition cursor-pointer lg:w-full",
    navItemOn: "bg-rose/25 text-white",
    navItemOff: "bg-panel text-white/60 hover:bg-white/5 hover:text-white lg:bg-transparent",
    navIcon: "h-4 w-4 shrink-0 text-sakura",
    navLabel: "flex-1 whitespace-nowrap lg:whitespace-normal leading-tight",
    navCount: "text-xs tabular-nums text-white/35",
    navDot: "h-2 w-2 shrink-0 rounded-full bg-peach",

    group: "space-y-4 min-w-0",
    groupTitle: "text-xl font-bold text-snow",
    groupHint: "mt-1 text-sm text-white/55 leading-relaxed",
    list: "overflow-hidden rounded-2xl border border-white/5 bg-panel divide-y divide-white/5",

    card: "space-y-5 rounded-2xl border border-white/5 bg-panel p-4 sm:p-5",
    cardTitle: "font-semibold text-snow",
    facts: "grid grid-cols-1 gap-4 sm:grid-cols-3",

    rowHeader: "flex w-full items-center gap-4 px-4 py-4 text-left transition hover:bg-white/[0.03] cursor-pointer sm:px-5 focus:outline-none focus-visible:bg-white/5",
    rowText: "min-w-0 flex-1",
    rowTitle: "flex flex-wrap items-center gap-x-2.5 gap-y-1 font-semibold text-snow",
    name: "mt-0.5 block font-mono text-xs text-white/35 break-all",
    preview: "hidden max-w-[16rem] truncate text-right font-mono text-xs text-white/60 md:block",
    chevron: "h-4 w-4 shrink-0 text-white/40 transition-transform",
    chevronOpen: "rotate-180",
    rowBody: "space-y-5 bg-ink/50 px-4 pb-5 pt-4 sm:px-5",
    description: "text-sm text-white/70 leading-relaxed",

    flag: "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.7rem] font-semibold whitespace-nowrap",
    flagTones: {
        secret: "bg-peach/15 text-peach",
        overridden: "bg-rose/30 text-white",
        readOnly: "bg-white/10 text-white/60",
        warning: "bg-red-500/25 text-red-100",
    },

    label: "text-xs font-semibold text-white/50",
    value: "font-mono text-xs leading-relaxed text-white/85 break-all whitespace-pre-wrap",
    values: "flex flex-wrap gap-1.5",
    muted: "text-white/45",
    effective: "space-y-1.5",

    details: "group/sources",
    summary: "inline-flex items-center gap-1.5 text-xs font-semibold text-white/50 hover:text-white transition cursor-pointer select-none list-none",
    summaryIcon: "h-3.5 w-3.5 transition-transform group-open/sources:rotate-90",
    sources: "mt-3 w-full text-left text-xs",
    sourceHead: "text-white/40",
    sourceHeadCell: "py-1.5 pr-3 font-medium whitespace-nowrap",
    sourceCell: "py-2 pr-3 border-t border-white/5 align-top",
    sourceActive: "text-emerald-300 font-semibold whitespace-nowrap",

    editor: "space-y-3",
    input: "w-full rounded-xl border border-white/15 bg-ink px-4 py-2.5 font-mono text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-sakura/60 transition",
    hint: "text-xs text-white/45 leading-relaxed",
    // um campo de formulário: o nome em cima e a explicação embaixo
    fieldLabel: "block mb-1.5 text-xs font-semibold text-white/50",
    fieldHint: "mt-1.5 text-xs text-white/45 leading-relaxed",
    switchRow: "flex items-center gap-3 text-sm",
    switchTrack: "relative h-7 w-12 shrink-0 rounded-full transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sakura",
    switchOn: "bg-rose",
    switchOff: "bg-white/15",
    switchThumb: "absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform",
    switchThumbOn: "translate-x-5",
    options: "flex flex-wrap gap-2",
    option: "rounded-full border px-3.5 py-1.5 font-mono text-xs transition cursor-pointer",
    optionOn: "border-rose bg-rose text-white",
    optionOff: "border-white/15 text-white/60 hover:border-white/40 hover:text-white",
    file: "block w-full rounded-xl border border-white/15 bg-ink p-2 text-sm text-white/70 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-sm file:text-white hover:file:bg-white/20",
    actions: "flex flex-wrap items-center gap-3 pt-1",
    button: "inline-flex items-center justify-center gap-2 rounded-full bg-rose px-5 py-2 text-sm font-semibold text-white hover:brightness-110 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",
    secondaryButton: "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm text-white/70 hover:bg-white/10 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",
};
