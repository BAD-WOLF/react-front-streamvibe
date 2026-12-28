import react from '@vitejs/plugin-react';
import path from 'path';
import {type ConfigEnv, defineConfig, type HtmlTagDescriptor, loadEnv, type Plugin, type UserConfig, type ViteDevServer} from 'vite';
import tailwindcss from "@tailwindcss/vite";
import yaml from '@modyfi/vite-plugin-yaml';
import {fileURLToPath} from "url";

const __filename:string = fileURLToPath(import.meta.url);
const __dirname: string = path.dirname(__filename);

/**
 * NOTA (nov/2026): Content-Security-Policy do build de produção, numa <meta>
 * no começo do index.html. Diz ao navegador de onde a página pode carregar
 * cada coisa; um script injetado (XSS) não roda nem manda dados para outro
 * servidor. style-src aceita 'unsafe-inline' por causa dos estilos que as
 * bibliotecas de animação escrevem nos elementos. Só no build: o servidor de
 * dev do Vite injeta scripts inline (o recarregamento a quente) que a
 * política barraria. frame-ancestors não vale numa <meta>: ele vai como
 * header, no serve.json.
 *
 * NOTA (dez/2026): as origens de fora (a API, as imagens do TMDB, as
 * miniaturas e o player do YouTube, o logo) saíram daqui: são configuração do
 * owner (FRONT_API_URL e FRONT_CSP_*, no painel), que o front busca quando
 * abre e põe numa segunda política, só com connect-src, img-src e frame-src
 * (src/shared/config/contentSecurityPolicy.ts). O navegador aplica as duas, e
 * vale a mais restrita: esta fica com o script-src fechado e o resto aberto
 * por esquema (http:, https:) — o que a segunda fecha antes da primeira tela.
 */
function contentSecurityPolicy(): Plugin {
    const policy: string = [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "connect-src 'self' http: https:",
        "img-src 'self' data: blob: http: https:",
        "font-src 'self' data:",
        "media-src 'self' blob:",
        "frame-src http: https:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
    ].join('; ');

    return {
        name: 'streamvibe-content-security-policy',
        apply: 'build',
        transformIndexHtml: (): HtmlTagDescriptor[] => [{
            tag: 'meta',
            attrs: {'http-equiv': 'Content-Security-Policy', content: policy},
            injectTo: 'head-prepend',
        }],
    };
}

type FrontSettingsBody = {
    data?: { allowed_hosts?: unknown };
};

const ALLOWED_HOSTS_POLL_MS: number = 30_000;

/**
 * NOTA (dez/2026): os hosts que o servidor de dev aceita (server.allowedHosts)
 * não ficam escritos aqui: vêm da API (FRONT_ALLOWED_HOSTS, que o owner troca
 * no painel), lidos quando o servidor sobe. Sem a API, vale o
 * STREAMVIBE_ALLOWED_HOSTS do .env do modo (.env.development: *). "*" vira
 * true (qualquer host). A API é procurada em STREAMVIBE_BACKEND_URL — no
 * container de dev, http://host.docker.internal:8000 (compose.override.yaml)
 * —, ou no VITE_BACKEND_API_DOMAIN com {hostname} = localhost.
 */
async function allowedHostsFromApi(backendUrl: string): Promise<string[] | null> {
    try {
        const response: Response = await fetch(`${backendUrl}/en/api/settings/front`, {signal: AbortSignal.timeout(3000)});
        if (!response.ok) return null;
        const body: FrontSettingsBody = await response.json() as FrontSettingsBody;
        const hosts: unknown = body.data?.allowed_hosts;
        return Array.isArray(hosts) && hosts.every((host: unknown): boolean => typeof host === 'string') ? hosts as string[] : null;
    } catch {
        return null;
    }
}

/**
 * A lista no formato do Vite. Sempre uma cópia: o Vite acrescenta à lista que
 * recebe o host do --host, e a do allowedHostsWatcher tem de ficar como veio
 * da API (comparada com a mesma lista, ela "mudaria" a cada 30 s).
 */
function toAllowedHosts(hosts: readonly string[]): string[] | true {
    return hosts.includes('*') ? true : [...hosts];
}

function hostList(value: string | undefined): string[] {
    return (value ?? '').split(',').map((host: string): string => host.trim()).filter((host: string): boolean => host !== '');
}

/**
 * Confere a cada 30 s se o FRONT_ALLOWED_HOSTS mudou na API; mudou, o
 * servidor de dev reinicia sozinho com a lista nova (o Vite só lê
 * allowedHosts quando sobe).
 */
function allowedHostsWatcher(backendUrl: string, current: readonly string[]): Plugin {
    return {
        name: 'streamvibe-allowed-hosts',
        apply: 'serve',
        configureServer: (server: ViteDevServer): void => {
            const timer: ReturnType<typeof setInterval> = setInterval((): void => {
                void allowedHostsFromApi(backendUrl).then(async (hosts: string[] | null): Promise<void> => {
                    if (hosts === null || hosts.join(',') === current.join(',')) return;
                    clearInterval(timer);
                    server.config.logger.info(`FRONT_ALLOWED_HOSTS changed (${hosts.join(', ')}): restarting the dev server`, {timestamp: true});
                    await server.restart();
                });
            }, ALLOWED_HOSTS_POLL_MS);
            server.httpServer?.once('close', (): void => clearInterval(timer));
        },
    };
}

// NOTA (dez/2026): a configuração virou async — os hosts do servidor de dev
// vêm da API (allowedHostsFromApi) antes de ele subir; preview.allowedHosts
// (o `vite preview` do build) usa a mesma lista.
export default defineConfig(async ({mode, command}: ConfigEnv): Promise<UserConfig> => {
    const env: Record<string, string> = loadEnv(mode, __dirname, ['VITE_', 'STREAMVIBE_']);
    const backendUrl: string = (env['STREAMVIBE_BACKEND_URL'] ?? (env['VITE_BACKEND_API_DOMAIN'] ?? '').replace('{hostname}', 'localhost'))
        .replace(/\/+$/, '');
    const fromApi: string[] | null = command === 'serve' && backendUrl !== '' ? await allowedHostsFromApi(backendUrl) : null;
    const hosts: string[] = fromApi ?? hostList(env['STREAMVIBE_ALLOWED_HOSTS']);

    return {
        server: {
            allowedHosts: toAllowedHosts(hosts),
            // NOTA (dez/2026): as páginas são preparadas quando o servidor sobe, e
            // não quando a primeira pessoa abre cada uma.
            warmup: {clientFiles: ['./src/main.tsx', './src/features/layout/ContentLayout.tsx', './src/features/**/pages/*.tsx', './translations/*.json']},
        },
        preview: {
            allowedHosts: toAllowedHosts(hosts),
        },
        plugins: [
            yaml(),
            react(),
            tailwindcss(),
            contentSecurityPolicy(),
            ...(backendUrl !== '' ? [allowedHostsWatcher(backendUrl, hosts)] : []),
        ],
        resolve: {
            alias: {
                '@admin': path.resolve(__dirname, 'src/features/admin'),
                '@app': path.resolve(__dirname, 'src/app'),
                '@i18n': path.resolve(__dirname, 'src/i18n'),
                '@auth': path.resolve(__dirname, 'src/features/auth'),
                '@content': path.resolve(__dirname, 'src/features/Content'),
                '@layout': path.resolve(__dirname, 'src/features/layout'),
                '@settings': path.resolve(__dirname, 'src/features/settings'),
                '@shared': path.resolve(__dirname, 'src/shared'),
                '@system': path.resolve(__dirname, 'src/features/system'),
            },
        },

        esbuild: {
            target: 'es2022', // ou 'esnext'
        },

        build: {
            target: 'es2022', // garante compatibilidade com top-level await
            rollupOptions: {
                output: {
                    // NOTA (nov/2026): as bibliotecas em pedaços separados (o pacote
                    // único passou de 500 kB) e que o navegador guarda entre deploys.
                    manualChunks: (id: string): string | undefined => {
                        if (!id.includes('node_modules')) return undefined;
                        // o Sentry vai com o src/shared/errors/sentry.ts, que só é baixado quando está ligado
                        if (/[\\/]@sentry[\\/]/.test(id)) return undefined;
                        if (/react-icons|lucide-react/.test(id)) return 'icons';
                        if (/[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/.test(id)) return 'motion';
                        if (/i18next/.test(id)) return 'i18n';
                        return 'vendor';
                    },
                },
            },
        },
    };
});
