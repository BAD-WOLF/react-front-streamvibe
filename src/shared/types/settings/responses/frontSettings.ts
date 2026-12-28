// NOTA (dez/2026): a configuração do front (GET /{locale}/api/settings/front,
// pública), um campo por variável FRONT_* da API.
export type FrontSettings = {
    /** FRONT_API_URL: o endereço da API; null = o do build. Pode ter {hostname}. */
    api_url: string | null;
    /** FRONT_ALLOWED_HOSTS: os hosts do servidor de dev do Vite (["*"] = qualquer um). */
    allowed_hosts: string[];
    /** FRONT_CSP_*: as origens que a CSP libera além da própria API. */
    csp_connect_src: string[];
    csp_img_src: string[];
    csp_frame_src: string[];
    /** FRONT_SENTRY_DSN: para onde vão os erros do navegador; null = para lugar nenhum. Uma API de antes de dez/2026 não o manda. */
    sentry_dsn?: string | null;
};
