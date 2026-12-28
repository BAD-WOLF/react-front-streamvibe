import {isLocale, type Locale, preferredLocale} from '@i18n/locales.ts';
import {BUILD_API_BASE_URL, currentApiBaseUrl, resolveApiUrl, switchApiBaseUrl} from '@shared/api/apiConfig.ts';
import {apiRequest} from '@shared/api/httpClient.ts';
import {installContentSecurityPolicy, runtimePolicy} from '@shared/config/contentSecurityPolicy.ts';
import type {FrontSettings} from '@shared/types/settings/index.ts';

// NOTA (dez/2026): a configuração do front não fica presa no build nem no
// servidor do front: o owner a troca no painel de configurações (FRONT_*, na
// API), e o front a busca toda vez que abre, antes da primeira tela.
//
// 1. GET /{locale}/api/settings/front no endereço do build (pública, sem
//    JWT nem cookie);
// 2. com um FRONT_API_URL diferente, as chamadas passam a ir para ele — se o
//    /health dele responder; senão, ficam no do build (um endereço errado no
//    painel não derruba o front, e o painel avisa: unansweredApiUrl);
// 3. no build de produção, a CSP com as origens da configuração
//    (contentSecurityPolicy.ts). Em dev o Vite injeta scripts que a CSP
//    barraria, como no build.
//
// Sem resposta da API (ou depois de SETTINGS_TIMEOUT_MS), o front abre com o
// endereço do build e, no lugar das origens do owner, as de FALLBACK_SETTINGS
// (os padrões do .env da API): a CSP nunca fica aberta como a do build.

const SETTINGS_TIMEOUT_MS: number = 5000;

const HEALTH_TIMEOUT_MS: number = 3000;

/** De onde vêm os pôsteres e as fotos (os endereços completos chegam da API). */
export const TMDB_IMAGES: string = 'https://image.tmdb.org';

/**
 * As origens da CSP quando a configuração não chega: as mesmas do .env da API
 * (FRONT_CSP_*), para a página nunca ficar com a política aberta do build.
 */
const FALLBACK_SETTINGS: FrontSettings = {
    api_url: null,
    allowed_hosts: [],
    csp_connect_src: [],
    csp_img_src: [TMDB_IMAGES, 'https://i.ytimg.com', 'https://files.catbox.moe'],
    csp_frame_src: ['https://www.youtube.com', 'https://www.youtube-nocookie.com'],
};

let usingFallback: boolean = false;

let silentApiUrl: string | null = null;

let errorsDsn: string | null = null;

/** true quando a API não mandou a configuração do front, e valem os padrões daqui. */
export function isUsingFallbackSettings(): boolean {
    return usingFallback;
}

/** O FRONT_API_URL do owner que não respondeu quando a página abriu (as chamadas ficaram no endereço do build); null = nenhum. */
export function unansweredApiUrl(): string | null {
    return silentApiUrl;
}

/** Para onde o front manda os erros dele (FRONT_SENTRY_DSN); null = para lugar nenhum. */
export function sentryDsn(): string | null {
    return errorsDsn;
}

function initialLocale(): Locale {
    const candidate: string | undefined = window.location.pathname.split('/')[1];
    return isLocale(candidate) ? candidate : preferredLocale();
}

async function frontSettings(): Promise<FrontSettings | null> {
    try {
        return (await apiRequest<FrontSettings>(initialLocale(), '/settings/front', {signal: AbortSignal.timeout(SETTINGS_TIMEOUT_MS)})).data;
    } catch {
        return null;
    }
}

/** O /health de um endereço da API responde 200? */
async function isReachable(apiBaseUrl: string): Promise<boolean> {
    try {
        const response: Response = await fetch(`${apiBaseUrl}/health`, {
            credentials: 'omit',
            signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS),
        });
        return response.ok;
    } catch {
        return false;
    }
}

/** Aplica a configuração do front. Nunca falha: sem ela, vale o endereço do build e FALLBACK_SETTINGS. */
export async function loadRuntimeConfig(): Promise<void> {
    const fromApi: FrontSettings | null = await frontSettings();
    const settings: FrontSettings = fromApi ?? FALLBACK_SETTINGS;
    usingFallback = fromApi === null;
    errorsDsn = settings.sentry_dsn ?? null;

    if (settings.api_url !== null) {
        const candidate: string = resolveApiUrl(settings.api_url);
        if (candidate !== BUILD_API_BASE_URL) {
            if (await isReachable(candidate)) switchApiBaseUrl(candidate);
            else silentApiUrl = candidate;
        }
    }

    if (import.meta.env.PROD) installContentSecurityPolicy(runtimePolicy(settings, currentApiBaseUrl()));
}
