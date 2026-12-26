import type {Locale} from '@i18n/locales.ts';

// NOTA (nov/2026): o endereço vem do .env (VITE_BACKEND_API_DOMAIN). A barra
// final é removida para não gerar "//" nos caminhos. `{hostname}` vira o host
// em que o front foi aberto: em dev, com http://{hostname}:8000, o front
// aberto por localhost, pelo IP do WSL ou por outra máquina da rede chama a
// API no mesmo host — o mesmo "site" para o navegador, que então manda o
// cookie do refresh token (SameSite=Strict).
//
// NOTA (dez/2026): o endereço do build é só o ponto de partida. Quando o front
// abre, o runtimeConfig busca nele a configuração do front (GET
// /settings/front); se o owner gravou outro endereço (FRONT_API_URL) e ele
// responde, as chamadas passam a ir para lá (switchApiBaseUrl). Por isso o
// endereço é lido a cada chamada (currentApiBaseUrl), e não guardado.

/** `{hostname}` trocado pelo host da página, sem a barra do fim. */
export function resolveApiUrl(url: string): string {
    return url.replace('{hostname}', window.location.hostname).replace(/\/+$/, '');
}

/** O endereço da API do build (VITE_BACKEND_API_DOMAIN). */
export const BUILD_API_BASE_URL: string = resolveApiUrl(import.meta.env.VITE_BACKEND_API_DOMAIN ?? '');

let apiBaseUrl: string = BUILD_API_BASE_URL;

/** O endereço da API agora: o do build, ou o FRONT_API_URL do owner. */
export function currentApiBaseUrl(): string {
    return apiBaseUrl;
}

/** Troca o endereço da API (o runtimeConfig, antes da primeira tela). */
export function switchApiBaseUrl(url: string): void {
    apiBaseUrl = url;
}

/** Caminho de uma rota com prefixo de idioma: /{locale}/api + path. */
export function localizedPath(locale: Locale, path: string): string {
    return `/${locale}/api${path}`;
}

export function absoluteUrl(path: string): string {
    return `${apiBaseUrl}${path}`;
}

/** O Swagger da API (documentação interativa de todas as rotas). */
export function apiDocsUrl(locale: Locale): string {
    return absoluteUrl(localizedPath(locale, '/docs'));
}
