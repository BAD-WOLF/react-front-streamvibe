import type {Locale} from '@i18n/locales.ts';
import {listCharacters} from '@shared/api/characters.service.ts';

// NOTA (dez/2026): as personagens das telas: quais existem, o sorteio delas e
// a escolha de vê-las ou não. As imagens não ficam no projeto: o owner as envia
// num zip pelo painel, e a API as guarda na máquina dela.

const STORAGE_KEY: string = 'streamvibe.characters';
/** Quanto esperar para pedir de novo a lista que não veio (a API ainda subindo). */
const LIST_RETRY_MS: number = 10_000;

let names: readonly string[] = [];
let asked: boolean = false;
let listRetry: number | undefined = undefined;
const listeners: Set<() => void> = new Set<() => void>();

/** Os nomes das imagens que a API tem; vazio até a resposta chegar. */
export function currentCharacters(): readonly string[] {
    return names;
}

export function subscribeCharacters(listener: () => void): () => void {
    listeners.add(listener);

    return (): void => {
        listeners.delete(listener);
    };
}

/** Pede a lista à API, uma vez por abertura do site; se ela não veio, de novo na próxima página ou daqui a pouco. */
export function ensureCharacters(locale: Locale): void {
    if (asked) return;
    asked = true;
    void reloadCharacters(locale).then((arrived: boolean): void => {
        asked = arrived;
        window.clearTimeout(listRetry);
        if (!arrived) listRetry = window.setTimeout((): void => ensureCharacters(locale), LIST_RETRY_MS);
    });
}

/** Pede a lista de novo (depois de um envio); false se ela não veio. Sem API, ficam as que havia: é só enfeite. */
export async function reloadCharacters(locale: Locale): Promise<boolean> {
    try {
        names = (await listCharacters(locale)).data.characters;
    } catch {
        return false;
    }
    listeners.forEach((listener: () => void): void => listener());

    return true;
}

/** `amount` itens diferentes, em ordem aleatória (menos, se não houver tantos). */
export function drawCharacters(from: readonly string[], amount: number): string[] {
    const left: string[] = [...from];
    const drawn: string[] = [];
    while (drawn.length < amount && left.length > 0) {
        drawn.push(...left.splice(randomBelow(left.length), 1));
    }
    return drawn;
}

/** Um inteiro de 0 até `limit` - 1. */
export function randomBelow(limit: number): number {
    return Math.floor(Math.random() * limit);
}

/** Ligadas, a não ser que a pessoa as tenha desligado neste navegador. */
export function charactersWanted(): boolean {
    try {
        return localStorage.getItem(STORAGE_KEY) !== 'off';
    } catch {
        return true;
    }
}

export function rememberCharactersWanted(wanted: boolean): void {
    try {
        localStorage.setItem(STORAGE_KEY, wanted ? 'on' : 'off');
    } catch {
        // storage indisponível (modo privado): só não lembra a escolha
    }
}
