// noinspection TypeScriptExplicitMemberType

export const categorySectionClasses = {
    section: "py-0 section-container",
    header: "flex flex-wrap items-end justify-between gap-3 px-4 md:px-6 lg:px-8 xl:px-12 2xl:px-16 mb-2",
    title: "text-snow",
    headerActions: "flex items-center gap-3 pb-2",
    seeAll: "text-sm text-sakura hover:text-peach underline-offset-4 hover:underline",
    // --cards: quantos lugares inteiros cabem; --edge: o espaço nas duas pontas;
    // --peek: quanto do lugar seguinte aparece, o bastante para se ver meio
    // pôster (no Top 10, o número inteiro mais meio pôster: 0.4 + 0.3);
    // --cell: a largura de um lugar; --card: a do pôster dentro dele
    row: "group/row relative [container-type:inline-size] [--gap:1rem] md:[--gap:1.5rem] lg:[--gap:2rem] xl:[--gap:2.5rem] [--edge:clamp(1rem,4vw,4rem)] [--cell:calc((100cqw_-_var(--edge)_-_var(--cards)_*_var(--gap))_/_(var(--cards)_+_var(--peek)))]",
    plainRow: "[--peek:0.5] [--cards:2] sm:[--cards:3] lg:[--cards:4] 2xl:[--cards:5] min-[150rem]:[--cards:6] [--card:var(--cell)]",
    rankedRow: "[--peek:0.7] [--cards:1] sm:[--cards:2] 2xl:[--cards:3] min-[150rem]:[--cards:4] [--card:calc(var(--cell)_*_0.6)]",
    scrollContainer: "flex cursor-grab active:cursor-grabbing select-none overflow-x-auto overflow-y-hidden scrollbar-hide [&>*]:snap-start",
    ranked: "flex flex-shrink-0 items-end",
    // o card fica por cima da borda do número
    rank: "flex-shrink-0 w-[calc(var(--cell)_-_var(--card)_+_1.25rem)] h-[calc(var(--card)_*_1.5)] -mr-5 fill-ink stroke-rose font-black",
    skeleton: "flex-shrink-0 rounded-lg md:rounded-xl lg:rounded-2xl border border-white/5 bg-raised animate-pulse motion-reduce:animate-none",
    pages: "absolute right-[var(--edge)] top-2 z-10 hidden gap-0.5 opacity-0 transition-opacity group-hover/row:opacity-100 pointer-fine:flex",
    page: "h-0.5 w-3 bg-white/25",
    currentPage: "h-0.5 w-3 bg-white/80",
    arrow: "absolute inset-y-6 z-20 hidden w-10 xl:w-12 items-center justify-center bg-black/60 text-white opacity-0 transition hover:bg-black/80 focus-visible:opacity-100 group-hover/row:opacity-100 cursor-pointer pointer-fine:flex",
    arrowBack: "left-0 rounded-r-lg",
    arrowForward: "right-0 rounded-l-lg",
    loadMore: "flex-shrink-0 self-center rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm text-white hover:bg-white/20 transition cursor-pointer disabled:opacity-50",
    message: "px-4 md:px-6 lg:px-8 xl:px-12 2xl:px-16"
};

export const categorySectionStyles = {
    titleFontSize: 'clamp(1.75rem, 3.5vw, 3rem)',
    titleLetterSpacing: '0.05em',
    titleFilter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3))',
    scrollPaddingBottom: '1.5rem',
    scrollPaddingTop: '1.5rem'
};

export const categorySectionAnimations = {
    titleInitial: { opacity: 0, x: -30 },
    titleAnimate: { opacity: 1, x: 0 }
};

export const categorySectionTransitions = {
    title: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const }
};
