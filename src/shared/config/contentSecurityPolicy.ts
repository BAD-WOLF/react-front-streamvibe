import type {FrontSettings} from '@shared/types/settings/index.ts';

// NOTA (dez/2026): a Content-Security-Policy que o front põe na página quando
// abre, com as origens da configuração do owner (FRONT_CSP_*) e a da API em
// uso. O build já traz uma política (vite.config.ts) com o mesmo script-src
// e o resto aberto por esquema (http:, https:): o endereço da API e as
// origens extras só são conhecidos aqui. Com as duas na página, o navegador
// aplica as duas — vale a mais restrita, ou seja, esta, a partir do momento
// em que ela entra (antes da primeira tela).

/** A origem (esquema://host[:porta]) de um endereço; null se não for um. */
export function originOf(url: string): string | null {
    try {
        return new URL(url).origin;
    } catch {
        return null;
    }
}

function originsOf(urls: string[]): string[] {
    return urls.map(originOf).filter((origin: string | null): origin is string => origin !== null);
}

/** As diretivas que dependem da configuração (com o Sentry do front entre as conexões); as outras ficam como no build. */
export function runtimePolicy(settings: FrontSettings, apiBaseUrl: string): string {
    const api: string[] = originsOf([apiBaseUrl]);
    const sources: (list: string[]) => string = (list: string[]): string => list.join(' ');

    return [
        `connect-src 'self' ${sources([...api, ...originsOf([settings.sentry_dsn ?? '']), ...settings.csp_connect_src])}`.trim(),
        `img-src 'self' data: blob: ${sources([...api, ...settings.csp_img_src])}`.trim(),
        settings.csp_frame_src.length > 0 ? `frame-src ${sources(settings.csp_frame_src)}` : "frame-src 'none'",
    ].join('; ');
}

/** Põe a política na página (uma <meta> no <head>, que vale dali em diante). */
export function installContentSecurityPolicy(policy: string): void {
    const meta: HTMLMetaElement = document.createElement('meta');
    meta.httpEquiv = 'Content-Security-Policy';
    meta.content = policy;
    document.head.appendChild(meta);
}
