import type {Locale} from '@i18n/locales.ts';
import {absoluteUrl, localizedPath} from '@shared/api/apiConfig.ts';
import {clearAccessToken, readAccessToken, storeAccessToken} from '@shared/auth/accessToken.ts';
import {announce, hasSessionHint, rememberSession, SessionSignal} from '@shared/auth/crossTab.ts';
import type {RefreshTokenResponse} from '@shared/types/auth/index.ts';

// NOTA (nov/2026): a renovação e o logout da sessão, que agora vive num
// cookie HttpOnly da API (o refresh token). As duas chamadas vão com
// credentials: 'include', para o navegador mandar o cookie e aceitar o novo,
// e sem o header Authorization: o logout com um JWT vencido no header seria
// recusado (401) antes de acontecer.
//
// O refresh token é de uso único: cada renovação troca o cookie. A Web Locks
// API faz uma aba esperar a outra, e a segunda já sai com o cookie novo.
//
// NOTA (dez/2026): essa trava só existe em https e em localhost. Com o front
// aberto pelo IP do WSL (http), as abas renovam juntas: quem resolve é a API,
// que aceita o token anterior por 60 s e dá o mesmo token novo a todas.

const SESSION_LOCK: string = 'streamvibe-session';

/** Quanto esperar para tentar de novo uma renovação recusada (o cookie de outra aba pode estar chegando). */
const RETRY_DELAY_MS: number = 500;

/** Como terminou a volta da sessão ao abrir a página. */
export enum SessionRestore {
    /** Há sessão. */
    Active = 'active',
    /** Não há: é preciso entrar. */
    None = 'none',
    /** A API não respondeu: não dá para saber ainda. */
    Unreachable = 'unreachable',
}

type Renewal = {
    /** O access token novo; null quando a renovação não deu certo. */
    token: string | null;
    restore: SessionRestore;
};

const UNREACHABLE: Renewal = {token: null, restore: SessionRestore.Unreachable};
const NO_SESSION: Renewal = {token: null, restore: SessionRestore.None};

let refreshing: Promise<Renewal> | null = null;

// Muda a cada login e logout desta aba: uma renovação que começou antes não
// pode reabrir uma sessão encerrada no meio dela.
let generation: number = 0;

/**
 * Roda `task` com a trava da sessão (uma aba por vez); sem a Web Locks API,
 * roda direto. A trava fica presa até a promessa de `task` terminar. O
 * TypeScript tipa o retorno do request() como Promise<any>: o valor é o de
 * `task`, por isso o `as T`.
 */
async function withSessionLock<T>(task: () => Promise<T>): Promise<T> {
    if (!('locks' in navigator)) return task();
    const result: unknown = await navigator.locks.request(SESSION_LOCK, task);
    return result as T;
}

function wait(ms: number): Promise<void> {
    return new Promise<void>((resolve: () => void): void => void setTimeout(resolve, ms));
}

async function requestRefresh(locale: Locale, isRetry: boolean = false): Promise<Renewal> {
    const startedAt: number = generation;
    let response: Response;
    try {
        // NOTA (dez/2026): keepalive: a renovação termina mesmo se a aba fechar ou
        // der F5 no meio, e o navegador guarda o cookie novo.
        response = await fetch(absoluteUrl(localizedPath(locale, '/token/refresh')), {
            method: 'POST',
            credentials: 'include',
            headers: {Accept: 'application/json'},
            keepalive: true,
        });
    } catch {
        return UNREACHABLE; // sem rede: a sessão continua, e a chamada que pediu a renovação falha com erro de rede
    }

    if (startedAt !== generation) return NO_SESSION; // login ou logout durante a renovação: vale o que veio depois

    // 401: sem cookie, cookie vencido, já trocado ou revogado (o logout e a
    // troca de senha revogam). Outro erro (API fora do ar) não encerra a sessão.
    if (response.status === 401) {
        if (!isRetry && hasSessionHint()) {
            await wait(RETRY_DELAY_MS);
            return startedAt === generation ? requestRefresh(locale, true) : NO_SESSION;
        }
        clearAccessToken();
        rememberSession(false);
        return NO_SESSION;
    }
    if (!response.ok) return response.status >= 500 || response.status === 429 ? UNREACHABLE : NO_SESSION;

    let body: RefreshTokenResponse;
    try {
        body = await response.json() as RefreshTokenResponse;
    } catch {
        return UNREACHABLE; // a resposta chegou pela metade
    }
    if (startedAt !== generation) return NO_SESSION;
    storeAccessToken(body.token);
    rememberSession(true);
    return {token: body.token, restore: SessionRestore.Active};
}

/** Uma renovação por vez: as chamadas que chegam durante uma esperam a mesma. */
function renew(locale: Locale): Promise<Renewal> {
    refreshing ??= withSessionLock((): Promise<Renewal> => requestRefresh(locale)).finally((): void => {
        refreshing = null;
    });
    return refreshing;
}

/**
 * Pede outro access token ao refresh token do cookie; null quando a sessão
 * acabou (ou a API não respondeu).
 */
export async function refreshAccessToken(locale: Locale): Promise<string | null> {
    return (await renew(locale)).token;
}

/**
 * Ao abrir a página: recupera a sessão pelo cookie. Sem a marca de sessão
 * (crossTab.ts), nem chama a API.
 */
export async function restoreSession(locale: Locale): Promise<SessionRestore> {
    if (readAccessToken() !== null) return SessionRestore.Active;
    if (!hasSessionHint()) return SessionRestore.None;
    return (await renew(locale)).restore;
}

/** Depois do login: o access token fica nesta aba, e as outras pedem o delas. */
export function startSession(accessToken: string): void {
    generation++;
    storeAccessToken(accessToken);
    rememberSession(true);
    announce(SessionSignal.Login);
}

/**
 * Logout: esta aba e as outras esquecem o access token na hora, e a API apaga
 * o refresh token e o cookie. Com a trava da sessão, um logout nunca cruza
 * com a renovação de outra aba (que deixaria um cookie novo para trás).
 */
export async function endSession(locale: Locale): Promise<void> {
    generation++;
    clearAccessToken();
    rememberSession(false);
    announce(SessionSignal.Logout);

    await withSessionLock(async (): Promise<void> => {
        try {
            // keepalive: o pedido continua mesmo se a aba fechar ou mudar de
            // página logo depois do clique em "sair".
            await fetch(absoluteUrl(localizedPath(locale, '/logout')), {
                method: 'POST',
                credentials: 'include',
                headers: {Accept: 'application/json'},
                keepalive: true,
            });
        } catch {
            // sem rede: o cookie só deixa de valer quando vencer, ou no próximo login (que o troca)
        }
    });
}

/** Outra aba saiu: esta esquece o access token (o cookie já foi apagado por ela). */
export function forgetSession(): void {
    generation++;
    clearAccessToken();
}
