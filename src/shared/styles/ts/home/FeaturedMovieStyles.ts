// noinspection TypeScriptExplicitMemberType

export const featuredMovieClasses = {
    // o lugar na grade; o card aberto passa por cima dos vizinhos (como em MovieCardStyles)
    place: "relative z-0 h-[320px] sm:h-[400px] md:h-[450px] lg:h-[480px] [transition:z-index_0s_.3s] hover:z-10 hover:[transition:none]",
    container: "absolute top-0 h-full rounded-2xl md:rounded-3xl overflow-hidden border border-rose/40 shadow-2xl transition-[left,width] duration-300 ease-out motion-reduce:transition-none",
    poster: "absolute inset-0 w-full h-full object-cover",
    overlay: "absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col justify-end p-4 sm:p-5 md:p-6",
    title: "text-white mb-1 sm:mb-2 text-lg sm:text-xl md:text-2xl font-bold",
    description: "text-white/70 text-xs sm:text-sm leading-relaxed line-clamp-2 md:line-clamp-3"
};

export const featuredMovieAnimations = {
    hover: { scale: 1.05 },
    expanded: { scale: 1 },
    tap: { scale: 0.98 },
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    posterInitial: { opacity: 0.9 }
};

export const featuredMovieTransitions = {
    main: { duration: 0.35, delay: 0.05 }, // index * 0.05
    poster: { duration: 0.5 }
};
