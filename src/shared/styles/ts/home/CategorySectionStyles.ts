// noinspection TypeScriptExplicitMemberType

export const categorySectionClasses = {
    section: "py-0 section-container",
    header: "flex flex-wrap items-end justify-between gap-3 px-4 md:px-6 lg:px-8 xl:px-12 2xl:px-16 mb-2",
    title: "text-snow",
    headerActions: "flex items-center gap-3 pb-2",
    seeAll: "text-sm text-sakura hover:text-peach underline-offset-4 hover:underline",
    // --cards: quantos cards inteiros cabem; --edge: o espaço nas duas pontas;
    // --card: a largura que faz sobrar meio card na borda
    row: "group/row relative [container-type:inline-size] [--cards:2] sm:[--cards:3] lg:[--cards:4] 2xl:[--cards:5] min-[2400px]:[--cards:6] [--gap:1rem] md:[--gap:1.5rem] lg:[--gap:2rem] xl:[--gap:2.5rem] [--edge:clamp(1rem,4vw,4rem)] [--card:calc((100cqw_-_var(--edge)_-_var(--cards)_*_var(--gap))_/_(var(--cards)_+_0.5))]",
    scrollContainer: "flex cursor-grab active:cursor-grabbing select-none overflow-x-auto overflow-y-hidden scrollbar-hide",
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
    title: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const }
};
