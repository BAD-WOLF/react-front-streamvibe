// Os campos (InputFieldGroup) e os botões dos formulários de conta.
//
// NOTA (dez/2026): saíram as classes da primeira tela de login, que ninguém usava mais.

// NOTA (nov/2026): saiu o console.log(hasError), e o erro passou a pintar o anel de foco.
export const inputContainer = (focused: boolean, hasError: boolean): string =>
    `relative mb-6 transition-all rounded-lg ${focused ? (hasError ? "ring-4 ring-red-400/60" : "ring-4 ring-rose") : ""}`;

export const inputClasses = (hasError: boolean): string =>
    `w-full px-10 py-3 rounded-lg border-2 text-base outline-none transition-colors focus:border-rose ${hasError ? "border-red-500" : "border-gray-200"}`;

export const inputError = "text-red-400 text-sm mt-1";

const iconBase = "absolute top-1/2 transform -translate-y-1/2 text-gray-400 text-lg";
export const inputIcon: string = `${iconBase} left-3`;
export const showPasswordButton: string = `${iconBase} right-3 cursor-pointer`;

const buttonBase =
    `w-full py-4 text-base font-semibold rounded-lg cursor-pointer mt-2 shadow-[0_8px_24px_rgba(0,0,0,0.15)] transition-transform`;
export const loginButton: string = `${buttonBase} bg-gradient-to-br from-rose to-wine text-white disabled:opacity-60`;
export const resetButton = (isLoading: boolean): string =>
    `${buttonBase} bg-green-600 text-white rounded ${isLoading ? "opacity-50 cursor-not-allowed" : "hover:opacity-90"}`;
