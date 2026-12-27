import type {Locale} from '@i18n/locales.ts';
import {apiRequest} from '@shared/api/httpClient.ts';
import type {ApiResult} from '@shared/types/api/envelope.ts';
import type {GenerateJwtKeyPairPayload, JwtKeyPairResponse, UploadJwtKeyPairPayload} from '@shared/types/settings/index.ts';

// NOTA (dez/2026): o par de chaves do JWT na API (/{locale}/api/owner/jwt-keys,
// 🔒 ROLE_OWNER). Depois de uma troca, o access token desta aba não vale mais:
// a próxima chamada leva 401 e o httpClient pega outro sozinho.

const jwtKeys: string = '/owner/jwt-keys';

/** The state of the key pair (never the keys). */
export async function getJwtKeyPair(locale: Locale, signal?: AbortSignal): Promise<ApiResult<JwtKeyPairResponse>> {
    return apiRequest<JwtKeyPairResponse>(locale, jwtKeys, {auth: true, signal});
}

/** Replaces the pair with a new one (400 for a wrong password; 409 on a read-only server; 429 after too many wrong ones). */
export async function generateJwtKeyPair(locale: Locale, payload: GenerateJwtKeyPairPayload): Promise<ApiResult<JwtKeyPairResponse>> {
    return apiRequest<JwtKeyPairResponse>(locale, `${jwtKeys}/generate`, {method: 'POST', auth: true, body: payload});
}

/** Replaces the pair with the one of the user (400 as well when the keys do not work together). */
export async function uploadJwtKeyPair(locale: Locale, payload: UploadJwtKeyPairPayload): Promise<ApiResult<JwtKeyPairResponse>> {
    return apiRequest<JwtKeyPairResponse>(locale, `${jwtKeys}/upload`, {method: 'POST', auth: true, body: payload});
}
