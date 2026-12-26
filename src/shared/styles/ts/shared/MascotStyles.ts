// noinspection TypeScriptExplicitMemberType

// NOTA (dez/2026): a Vivi, a personagem do StreamVibe (src/shared/components/
// mascot). As cores dela seguem a paleta do tailwind.css; as animações param
// para quem pede menos movimento no sistema.
export const mascotClasses = {
    root: "pointer-events-none select-none shrink-0 drop-shadow-[0_8px_18px_rgba(194,56,106,0.25)]",
    floating: "animate-mascot-float motion-reduce:animate-none",
    eyes: "animate-mascot-blink motion-reduce:animate-none [transform-box:fill-box] origin-center",
    sizes: {
        sm: "w-14 h-14",
        md: "w-20 h-20 md:w-24 md:h-24",
        lg: "w-36 h-36",
        xl: "w-52 h-52",
    },
    header: "flex items-center gap-4 min-w-0",
};

export const mascotColors = {
    skin: '#ffe4d6',
    skinShade: '#f3bfae',
    line: '#3a1f30',
    hair: '#d9628d',
    hairShade: '#a83a68',
    hairLight: '#f7a3c0',
    eye: '#7a1e4a',
    hoodie: '#3b3145',
    hoodieShade: '#282031',
    shirt: '#f8f1f5',
    peach: '#ffc29e',
    rose: '#c2386a',
    white: '#ffffff',
    glass: '#ffd9c2',
};
