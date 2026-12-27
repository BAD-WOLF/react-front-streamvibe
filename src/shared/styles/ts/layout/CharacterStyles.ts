// noinspection TypeScriptExplicitMemberType

// NOTA (dez/2026): as personagens das telas. Elas não recebem clique.
// O "isolate" prende o -z-10 das laterais: atrás do conteúdo, na frente do fundo.
export const characterClasses = {
    scope: "relative isolate",
    image: "pointer-events-none select-none object-contain drop-shadow-[0_8px_18px_rgba(194,56,106,0.25)]",

    // Nas laterais, só onde sobra margem dos lados do conteúdo: atrás dele nas
    // páginas largas (xxl); as estreitas, como o login (lg), têm fundo próprio.
    side: "fixed h-44 w-40",
    sideFrom: {
        lg: "hidden lg:block",
        xxl: "hidden -z-10 2xl:block",
    },
    left: "left-2",
    right: "right-2",

    // No fim da página, em cima do rodapé: em qualquer largura.
    floor: "mx-auto flex h-36 max-w-7xl items-end overflow-hidden px-4 md:h-44 md:px-6",
    floorPlace: "flex h-full flex-1 items-end",
    floorPlaceExtra: "hidden sm:flex",
    floorImage: "h-32 w-28 object-bottom md:h-40 md:w-36",

    corner: "fixed bottom-4 right-4 z-10 flex items-center gap-4",
    toggle: "group inline-flex items-center gap-2.5 text-xs text-white/60 hover:text-white transition cursor-pointer",
    toggleTrack: "relative h-5 w-9 rounded-full transition group-focus-visible:ring-2 group-focus-visible:ring-sakura",
    toggleOn: "bg-rose",
    toggleOff: "bg-white/20",
    toggleThumb: "absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform",
    toggleThumbOn: "translate-x-4",
    footerToggle: "mt-3 flex justify-center",
};

export const floorAligns: readonly string[] = ["justify-start", "justify-center", "justify-end"];
