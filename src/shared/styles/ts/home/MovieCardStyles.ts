// noinspection TypeScriptExplicitMemberType

export const movieCardClasses = {
    container: "flex-shrink-0 rounded-lg md:rounded-xl lg:rounded-2xl overflow-hidden border border-wine/40 cursor-pointer movie-card-responsive",
    row: "relative transition-[width] duration-300 ease-out motion-reduce:transition-none",
    // nas grades: o lugar não muda quando o card abre (inPlace), e quem está com
    // o mouse fica por cima dos vizinhos até acabar de fechar
    place: "relative z-0 aspect-[2/3] [transition:z-index_0s_.3s] hover:z-10 hover:[transition:none]",
    inPlace: "absolute top-0 h-full transition-[left,width] duration-300 ease-out motion-reduce:transition-none",
    link: "block w-full h-full focus:outline-none focus-visible:ring-4 focus-visible:ring-sakura",
    backgroundOverlay: "absolute inset-0",
    poster: "absolute inset-0 w-full h-full object-cover",
    content: "relative h-full flex items-center justify-center px-2 md:px-4 lg:px-6",
    title: "text-white/80 text-center",
    caption: "absolute inset-x-0 bottom-0 p-2 md:p-3 bg-gradient-to-t from-black/90 via-black/60 to-transparent",
    captionTitle: "text-white font-semibold leading-tight line-clamp-2",
    captionMeta: "mt-0.5 text-xs text-white/70 line-clamp-1",
    rating: "absolute top-2 left-2 rounded-full bg-black/70 px-2 py-0.5 text-xs font-semibold text-white border border-white/20",
    // por cima da imagem; sem pointer-events, o clique no trailer é do link
    previewFrame: "absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-500",
    soundButton: "absolute top-2 right-2 w-9 h-9 rounded-full border border-white/60 bg-black/50 flex items-center justify-center text-white hover:bg-black/70 hover:border-white transition cursor-pointer",
    hoverOverlay: "absolute inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center px-2 md:px-4 lg:px-6",
    hoverText: "text-white text-center"
};

/** Que parte da tela um pôster ocupa, para o navegador escolher o tamanho do arquivo; "auto" = a medida exata, onde ele sabe fazer isso. */
export const POSTER_SIZES: string = 'auto, (min-width: 64rem) 20vw, 40vw';

export const movieCardStyles = {
    // na linha: 2:3 fechado; aberto, a mesma altura em 16:9
    width: 'var(--card)',
    height: 'calc(var(--card) * 1.5)',
    expandedWidth: 'min(calc(var(--card) * 8 / 3), calc(100cqw - var(--edge)))',
    // na grade, fechado: do tamanho do lugar dele
    closedBox: {left: 0, width: '100%'},
    background: 'var(--color-raised)',
    boxShadow: '0 0 20px rgba(194, 56, 106, 0.5)',
    margin: '0',
    padding: '0',
    backgroundOverlay: 'linear-gradient(135deg, rgba(194, 56, 106, 0.4) 0%, rgba(122, 30, 74, 0.2) 100%)',
    titleFontSize: 'clamp(0.875rem, 1.5vw, 1.25rem)',
    hoverTextFontSize: 'clamp(0.875rem, 1.5vw, 1.25rem)'
};

// NOTA (dez/2026): sem o filter: blur() da entrada, que o navegador refazia a
// cada quadro em cada card, e com menos espera: numa linha, o último card
// aparecia mais de um segundo depois de o filme chegar.
export const movieCardAnimations = {
    hover: { scale: 1.1, rotate: -1 },
    expanded: { scale: 1, rotate: 0 },
    tap: { scale: 0.95 },
    initial: { opacity: 0, y: 24, scale: 0.96 },
    animate: {
        opacity: 1,
        y: 0,
        scale: 1
    },
    notInView: {
        opacity: 0,
        y: 24,
        scale: 0.96
    }
};

export const movieCardTransitions = {
    main: {
        duration: 0.35,
        delay: 0.03, // index * 0.03
        ease: [0.22, 1, 0.36, 1] as const // Cubic bezier suave
    },
    hover: { duration: 0.3 }
};
