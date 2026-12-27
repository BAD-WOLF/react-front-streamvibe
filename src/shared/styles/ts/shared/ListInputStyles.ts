// noinspection TypeScriptExplicitMemberType

// NOTA (dez/2026): o campo de lista (ListInput) e as etiquetas de leitura (ItemChips).
export const listInputClasses = {
    container: "rounded-xl border border-white/15 bg-ink p-3 space-y-3 focus-within:border-sakura/60 transition",
    chips: "flex flex-wrap gap-2",
    chip: "inline-flex max-w-full items-center gap-1.5 rounded-full border border-sakura/25 bg-sakura/10 py-1 pl-3 pr-1.5 font-mono text-xs text-snow",
    chipText: "break-all",
    remove: "rounded-full p-1 text-white/50 hover:bg-rose hover:text-white transition cursor-pointer disabled:cursor-not-allowed",
    empty: "text-xs text-white/40",
    row: "flex gap-2",
    input: "min-w-0 flex-1 rounded-lg bg-white/5 px-3 py-2 font-mono text-sm text-white placeholder:text-white/30 focus:outline-none focus:bg-white/10",
    add: "inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-sm text-white hover:bg-white/20 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
    readChip: "inline-block max-w-full break-all rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-xs text-white/85",
};
