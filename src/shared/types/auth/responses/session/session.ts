/**
 * Uma sessão aberta: um navegador em que a pessoa entrou. É a mesma no detalhe da
 * conta (administração) e em "Minha conta".
 *
 * NOTA (dez/2026): saiu dos tipos da administração quando a própria pessoa passou a
 * ver as sessões dela (GET /me/sessions).
 */
export type UserSession = {
    id: number;
    created_at: string;
    /** A última renovação (a cada 15 minutos de uso, no máximo) ou o login. */
    last_used_at: string;
    expires_at: string;
    /** O IP e o navegador do último uso; null quando não vieram. */
    ip: string | null;
    user_agent: string | null;
};
