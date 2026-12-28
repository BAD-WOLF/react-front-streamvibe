import type {Locale} from '@i18n/locales.ts';
import {absoluteUrl, localizedPath} from '@shared/api/apiConfig.ts';
import {apiRequest} from '@shared/api/httpClient.ts';
import type {ApiResult} from '@shared/types/api/envelope.ts';
import type {CharactersResponse, ClearCharactersResponse, UploadCharactersResponse} from '@shared/types/characters/index.ts';

// NOTA (dez/2026): as personagens das telas. Ver é público (elas aparecem no
// login); enviar e apagar é só do owner (🔒 ROLE_OWNER).

const ownerCharacters: string = '/owner/characters';

/** The names of the images; empty when the owner has not sent any. */
export async function listCharacters(locale: Locale): Promise<ApiResult<CharactersResponse>> {
    return apiRequest<CharactersResponse>(locale, '/characters');
}

/** The address of an image, for an <img>. */
export function characterUrl(locale: Locale, name: string): string {
    return absoluteUrl(localizedPath(locale, `/characters/${name}`));
}

/**
 * Downloads an image again and puts it over the copy of the browser, which may
 * be the broken one. It does not tell whether the image came: the <img> does.
 */
export async function refreshCharacter(url: string, signal: AbortSignal): Promise<void> {
    try {
        await fetch(url, {mode: 'no-cors', cache: 'reload', signal});
    } catch {
        // sem rede, ou a API fora do ar
    }
}

/** Unpacks a zip on the machine that runs the API (400 when it is not a zip, is too large or has no images; 409 on a read-only server). */
export async function uploadCharacters(locale: Locale, zip: File): Promise<ApiResult<UploadCharactersResponse>> {
    const body: FormData = new FormData();
    body.set('file', zip);

    return apiRequest<UploadCharactersResponse>(locale, ownerCharacters, {method: 'POST', auth: true, body});
}

/** Deletes every image. */
export async function clearCharacters(locale: Locale): Promise<ApiResult<ClearCharactersResponse>> {
    return apiRequest<ClearCharactersResponse>(locale, ownerCharacters, {method: 'DELETE', auth: true});
}
