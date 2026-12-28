// noinspection TypeScriptExplicitMemberType

// A força da senha (PasswordStrengthBar): uma cor por nível do PasswordStrength,
// do mais fraco (0) ao mais forte (4).
export const passwordStrengthClasses = {
    container: "mb-4",
    track: "h-1 rounded-full bg-gray-200/20 overflow-hidden",
    bar: "h-full transition-all",
    tones: {
        0: "bg-red-500",
        1: "bg-orange-500",
        2: "bg-yellow-400",
        3: "bg-green-500",
        4: "bg-green-600",
    },
    label: "text-xs mt-1",
    labelWeak: "text-red-300",
    labelAccepted: "text-gray-400",
};
