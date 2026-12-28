import type {Locale} from '@i18n/locales.ts';
import {charactersWanted, currentCharacters, ensureCharacters, rememberCharactersWanted, subscribeCharacters} from '@layout/characters.ts';
import {characterUrl} from '@shared/api/characters.service.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {type Dispatch, type SetStateAction, useEffect, useState, useSyncExternalStore} from 'react';
import {type Location, useLocation} from 'react-router-dom';

export type CharactersState = {
    /** O endereço de cada imagem; vazio = a página não as mostra, ou o owner não enviou nenhuma: nem o interruptor aparece. */
    images: readonly string[];
    enabled: boolean;
    toggle: () => void;
};

/**
 * As personagens que a API tem e o interruptor delas, lembrado neste
 * navegador. Numa página que não as mostra (`shown` = false), a lista nem é
 * pedida.
 */
export function useCharacters(shown: boolean = true): CharactersState {
    const locale: Locale = useLocale();
    const {pathname}: Location = useLocation();
    const names: readonly string[] = useSyncExternalStore(subscribeCharacters, currentCharacters);
    const [wanted, setWanted]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(charactersWanted);

    // a cada página, para pedir de novo a lista que não veio
    useEffect((): void => {
        if (shown) ensureCharacters(locale);
    }, [shown, locale, pathname]);

    return {
        images: shown ? names.map((name: string): string => characterUrl(locale, name)) : [],
        enabled: shown && names.length > 0 && wanted,
        toggle: (): void => {
            rememberCharactersWanted(!wanted);
            setWanted(!wanted);
        },
    };
}
