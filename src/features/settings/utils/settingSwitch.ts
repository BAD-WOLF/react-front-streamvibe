const TRUE_TEXTS: readonly string[] = ['1', 'true', 'on', 'yes'];

/** Os textos que o Symfony lê como "ligado" num .env (1, true, on, yes). */
export function isOn(value: string): boolean {
    return TRUE_TEXTS.includes(value.trim().toLowerCase());
}
