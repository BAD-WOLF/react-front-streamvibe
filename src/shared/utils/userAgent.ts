// NOTA (dez/2026): o User-Agent é o que o navegador diz de si, e quase todos
// dizem ser vários ao mesmo tempo ("Mozilla... Chrome... Safari... Edg"): o
// primeiro que bater na lista é o mais específico. Quem se apresenta como
// Chrome (Brave, Vivaldi) aparece como Chrome.

const BROWSERS: readonly (readonly [RegExp, string])[] = [
    [/Edg(?:e|A|iOS)?\//, 'Edge'],
    [/OPR\/|Opera/, 'Opera'],
    [/SamsungBrowser\//, 'Samsung Internet'],
    [/Firefox\/|FxiOS\//, 'Firefox'],
    [/Chrome\/|CriOS\//, 'Chrome'],
    [/Safari\//, 'Safari'],
];

const SYSTEMS: readonly (readonly [RegExp, string])[] = [
    [/iPhone/, 'iPhone'],
    [/iPad/, 'iPad'],
    [/Android/, 'Android'],
    [/Windows/, 'Windows'],
    [/Macintosh|Mac OS X/, 'macOS'],
    [/CrOS/, 'ChromeOS'],
    [/Linux/, 'Linux'],
];

const MAX_UNKNOWN_LENGTH: number = 60;

function nameIn(list: readonly (readonly [RegExp, string])[], userAgent: string): string | null {
    return list.find(([pattern]: readonly [RegExp, string]): boolean => pattern.test(userAgent))?.[1] ?? null;
}

/** "Chrome · Windows"; o começo do próprio User-Agent quando não é um navegador conhecido. */
export function describeUserAgent(userAgent: string): string {
    const names: string[] = [nameIn(BROWSERS, userAgent), nameIn(SYSTEMS, userAgent)].filter((name: string | null): name is string => name !== null);
    if (names.length > 0) return names.join(' · ');
    return userAgent.length > MAX_UNKNOWN_LENGTH ? `${userAgent.slice(0, MAX_UNKNOWN_LENGTH)}…` : userAgent;
}
