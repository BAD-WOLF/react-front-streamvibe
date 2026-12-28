// noinspection TypeScriptExplicitMemberType

export const headerClasses = {
    container: "fixed top-0 left-0 right-0 z-50 px-4 md:px-6 py-3 md:py-4",
    innerContainer: "max-w-7xl mx-auto",
    mainFlex: "flex items-center justify-between gap-2",

    // Logo
    // NOTA (dez/2026): numa tela estreita quem encolhe é ele; antes o avatar, que abre
    // o menu, saía pela direita.
    logoContainer: "flex min-w-0 items-center gap-2",
    logoLink: "block min-w-0",
    logoImage: "h-8 md:h-10 w-auto max-w-full object-contain object-left",

    // Desktop Navigation
    desktopNav: "hidden lg:flex items-center gap-6 xl:gap-8",
    navLink: "text-gray-300 transition-colors duration-300 hover:text-white text-sm xl:text-base",
    navLinkActive: "text-white font-semibold",

    // Search & Avatar Container
    searchAvatarContainer: "flex shrink-0 items-center gap-2 md:gap-4 justify-end",
    // NOTA (dez/2026): com a busca do celular aberta, ela fica com o lugar do logo e do
    // idioma; antes ficava por baixo da lupa e do idioma.
    searchAvatarContainerSearching: "flex min-w-0 flex-1 items-center gap-2 md:gap-4 justify-end",

    // Desktop Search
    desktopSearchContainer: "relative hidden md:block",
    searchIcon: "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400",
    desktopSearchInput: "pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-full text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-sakura/60 w-40 lg:w-48 xl:w-64",

    // Mobile Search
    mobileSearchContainer: "min-w-0 flex-1 md:hidden",
    mobileSearchInput: "w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-full text-sm text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-sakura/60 backdrop-blur-xl",

    // Mobile Search Button
    mobileSearchButton: "md:hidden p-2 text-gray-300 hover:text-white relative z-10",
    mobileSearchIcon: "w-5 h-5",

    // Language
    languageWhileSearching: "hidden md:block",
    languageSelect: "rounded-full border border-white/20 bg-white/10 px-2 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-sakura/60 cursor-pointer",
    languageOption: "bg-raised text-white",

    // Avatar & Menu
    avatarMenuContainer: "relative z-10",
    avatar: "w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-br from-rose to-wine flex items-center justify-center cursor-pointer flex-shrink-0",
    avatarText: "text-white text-sm md:text-base",

    // Dropdown Menu
    // NOTA (dez/2026): rola quando não cabe (o celular deitado); os últimos itens, como
    // "Sair", ficavam fora da tela.
    dropdownMenu: "absolute right-0 mt-2 w-56 max-h-[calc(100dvh-5rem)] overflow-x-hidden overflow-y-auto overscroll-contain bg-raised/95 backdrop-blur-xl border border-rose/40 rounded-2xl shadow-2xl",
    dropdownContent: "py-2",
    dropdownItem: "block w-full text-left px-5 py-3 text-gray-300 hover:text-white hover:bg-rose/20 transition-all duration-300 cursor-pointer",
    dropdownHeader: "px-5 py-3 border-b border-white/10 text-xs text-white/60 break-all",
    dropdownSeparator: "my-1 border-t border-white/10"
};

export const headerAnimations = {
    scrolled: {
        backgroundColor: 'rgba(11, 9, 13, 0.85)',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3)'
    },
    notScrolled: {
        backgroundColor: 'rgba(0, 0, 0, 0)',
        backdropFilter: 'blur(0px)',
        boxShadow: '0 0 0 0 rgba(0, 0, 0, 0)'
    },
    logoHidden: {
        opacity: 0,
        width: 0
    },
    logoVisible: {
        opacity: 1,
        width: 'auto'
    },
    dropdownShadow: '0 0 30px rgba(194, 56, 106, 0.4), 0 20px 25px -5px rgba(0, 0, 0, 0.5)'
};

export const headerTransitions = {
    headerTransition: {duration: 0.5},
    logoTransition: {duration: 0.3},
    dropdownTransition: {duration: 0.3, ease: "easeOut" as const},
    hoverTransition: {duration: 0.3},
    avatarTransition: {duration: 0.8}
};
