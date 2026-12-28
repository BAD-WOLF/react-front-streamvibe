import type {Locale} from '@i18n/locales.ts';
import {apiRequest} from '@shared/api/httpClient.ts';
import type {CurrentUserResponse, OwnSessionsResponse, RevokeOtherSessionsResponse, RevokeOwnSessionResponse} from '@shared/types/account/index.ts';
import type {ApiResult} from '@shared/types/api/envelope.ts';

/**
 * The account of the logged-in user (GET /{locale}/api/me 🔒), read from the
 * database on every call.
 *
 * NOTA (nov/2026): a rota nova da API. Antes, o front só sabia o id da conta
 * se o cadastro tivesse sido feito naquele navegador.
 */
export async function getCurrentUser(locale: Locale, signal?: AbortSignal): Promise<ApiResult<CurrentUserResponse>> {
    return apiRequest<CurrentUserResponse>(locale, '/me', {auth: true, signal});
}

/** The browsers where the account is open, and which one is this (GET /{locale}/api/me/sessions 🔒). */
export async function getOwnSessions(locale: Locale, signal?: AbortSignal): Promise<ApiResult<OwnSessionsResponse>> {
    return apiRequest<OwnSessionsResponse>(locale, '/me/sessions', {auth: true, signal});
}

/** Logs one of them out, at once (404 when it ended already). */
export async function revokeOwnSession(locale: Locale, sessionId: number): Promise<ApiResult<RevokeOwnSessionResponse>> {
    return apiRequest<RevokeOwnSessionResponse>(locale, `/me/sessions/${sessionId}`, {method: 'DELETE', auth: true});
}

/** Logs every other browser out, at once. */
export async function revokeOtherSessions(locale: Locale): Promise<ApiResult<RevokeOtherSessionsResponse>> {
    return apiRequest<RevokeOtherSessionsResponse>(locale, '/me/sessions', {method: 'DELETE', auth: true});
}
