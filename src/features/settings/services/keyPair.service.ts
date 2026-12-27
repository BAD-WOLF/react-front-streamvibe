import type {Locale} from '@i18n/locales.ts';
import {apiRequest} from '@shared/api/httpClient.ts';
import type {ApiResult} from '@shared/types/api/envelope.ts';
import type {GenerateKeyPairPayload, KeyPairKind, KeyPairResponse, UploadKeyPairPayload} from '@shared/types/settings/index.ts';

// NOTA (dez/2026): os pares de chaves na API (🔒 ROLE_OWNER): o do login
// (/owner/jwt-keys) e o do cofre (/owner/vault-keys), com as mesmas operações.
// Depois de trocar o do login, o access token desta aba não vale mais: a
// próxima chamada leva 401 e o httpClient pega outro sozinho.

function keysPath(kind: KeyPairKind): string {
    return `/owner/${kind}-keys`;
}

/** The state of the key pair (never the keys). */
export async function getKeyPair(locale: Locale, kind: KeyPairKind, signal?: AbortSignal): Promise<ApiResult<KeyPairResponse>> {
    return apiRequest<KeyPairResponse>(locale, keysPath(kind), {auth: true, signal});
}

/** Replaces the pair with a new one (400 for a wrong password; 409 on a read-only server; 429 after too many wrong ones). */
export async function generateKeyPair(locale: Locale, kind: KeyPairKind, payload: GenerateKeyPairPayload): Promise<ApiResult<KeyPairResponse>> {
    return apiRequest<KeyPairResponse>(locale, `${keysPath(kind)}/generate`, {method: 'POST', auth: true, body: payload});
}

/** Replaces the pair with the one of the user (400 as well when the keys do not work together). */
export async function uploadKeyPair(locale: Locale, kind: KeyPairKind, payload: UploadKeyPairPayload): Promise<ApiResult<KeyPairResponse>> {
    return apiRequest<KeyPairResponse>(locale, `${keysPath(kind)}/upload`, {method: 'POST', auth: true, body: payload});
}
