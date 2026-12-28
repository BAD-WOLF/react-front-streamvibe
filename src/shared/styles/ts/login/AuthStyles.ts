// noinspection TypeScriptExplicitMemberType

// O visual das telas de conta (login, cadastro, verificação, troca de senha).
export const authClasses = {
    page: "min-h-screen flex items-center justify-center bg-gradient-to-br from-panel via-ink to-ink px-6 py-10 text-white",
    card: "max-w-md w-full space-y-6 bg-white/5 backdrop-blur-md p-8 rounded-xl shadow-xl border border-white/10",
    title: "text-2xl font-bold text-center",
    text: "text-sm text-white/80 text-center leading-relaxed",
    divider: "my-4 border-t border-white/10",
    link: "text-sakura underline hover:text-peach cursor-pointer",
    linkRow: "flex flex-wrap justify-between gap-2 text-sm",
    checkbox: "flex items-start gap-2 text-sm text-white/80 mb-4",
    checkboxInput: "mt-1 accent-rose",
    fieldError: "text-red-400 text-sm -mt-2 mb-4",
    primaryButton: "w-full py-3 rounded-lg font-semibold text-white bg-gradient-to-br from-rose to-wine hover:opacity-90 transition disabled:opacity-60 cursor-pointer",
    secondaryButton: "w-full py-3 rounded-lg font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 transition disabled:opacity-60 cursor-pointer",
    dangerButton: "w-full py-2 rounded-lg text-sm text-red-200 hover:text-white hover:bg-red-500/20 border border-red-400/30 transition disabled:opacity-60 cursor-pointer",
    emailInput: "w-full px-4 py-3 rounded-lg border-2 border-gray-200 bg-transparent text-white outline-none focus:border-rose",
    stack: "space-y-4",
    logo: "text-3xl font-extrabold text-white drop-shadow-lg tracking-wide animate-pulse",
    switchMode: "text-sm text-center text-white/70 mt-4",

    // entrou (AuthSuccess)
    loggedIn: "text-center py-20",
    loggedInTitle: "text-3xl font-bold text-green-500",
    loggedInText: "text-white/80 mt-4",

    // a senha mudou (RepasswordSuccess)
    passwordChanged: "text-center py-6 space-y-4",
    passwordChangedTitle: "text-2xl font-bold text-green-500",
    passwordChangedText: "text-white/80",

    // desligados: a API ainda não tem login social (SocialLoginButtons)
    socialButtons: "flex flex-col gap-3",
    socialButton: "flex items-center justify-center gap-3 px-4 py-2 rounded-md text-white shadow-md opacity-50 cursor-not-allowed",
    socialTones: {
        google: "bg-red-600",
        github: "bg-gray-800",
    },
};
