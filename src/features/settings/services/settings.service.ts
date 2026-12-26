import type {Locale} from '@i18n/locales.ts';
import {apiRequest} from '@shared/api/httpClient.ts';
import type {ApiResult} from '@shared/types/api/envelope.ts';
import type {SettingResponse, SettingsResponse, UpdateSettingPayload} from '@shared/types/settings/index.ts';

// NOTA (dez/2026): as configurações do owner na API (/{locale}/api/owner/settings,
// 🔒 ROLE_OWNER). Um override vale da próxima requisição em diante; quem confere
// o valor (o formato, e se ele trancaria o painel) é a API.

const settings: string = '/owner/settings';

/** Every setting of the panel, with the override and the sources of the environment. */
export async function listSettings(locale: Locale, signal?: AbortSignal): Promise<ApiResult<SettingsResponse>> {
    return apiRequest<SettingsResponse>(locale, settings, {auth: true, signal});
}

/** Saves an override (400 for a value that does not fit; 409 when it is the same; 422 for a read-only setting). */
export async function updateSetting(locale: Locale, name: string, payload: UpdateSettingPayload): Promise<ApiResult<SettingResponse>> {
    return apiRequest<SettingResponse>(locale, `${settings}/${encodeURIComponent(name)}`, {method: 'POST', auth: true, body: payload});
}

/** Removes the override: the environment counts again (409 when there is none). */
export async function resetSetting(locale: Locale, name: string): Promise<ApiResult<SettingResponse>> {
    return apiRequest<SettingResponse>(locale, `${settings}/${encodeURIComponent(name)}`, {method: 'DELETE', auth: true});
}
