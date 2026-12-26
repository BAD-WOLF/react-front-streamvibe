// NOTA (dez/2026): o corpo de gravar um override.

// body of POST /{locale}/api/owner/settings/{name}
export type UpdateSettingPayload = {
    /** Sempre texto, como num .env ("true", "info", "https://..."); "" limpa, quando a configuração aceita. */
    value: string;
};
