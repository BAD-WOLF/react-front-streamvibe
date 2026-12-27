import type {Locale} from '@i18n/locales.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {type Dispatch, type SetStateAction, useCallback, useEffect, useState} from 'react';

const VISIBLE_MS: number = 8000;

export type ToastState = {
    /** A mensagem na tela; null sem nenhuma. */
    message: string | null;
    show: (text: string) => void;
    hide: () => void;
};

/**
 * A mensagem do componente Toast: aparece com show() e some sozinha depois
 * de 8 segundos, ou quando o idioma muda (ela está escrita no de antes). Uma
 * mensagem nova (mesmo com o texto igual) recomeça a contagem.
 *
 * NOTA (dez/2026): criado na revisão da fase 2.
 */
export function useToast(): ToastState {
    const [current, setCurrent]: [{ text: string } | null, Dispatch<SetStateAction<{ text: string } | null>>] = useState<{ text: string } | null>(null);

    const locale: Locale = useLocale();

    useEffect((): void => setCurrent(null), [locale]);

    useEffect((): (() => void) | undefined => {
        if (current === null) return undefined;
        const timeout: ReturnType<typeof setTimeout> = setTimeout((): void => setCurrent(null), VISIBLE_MS);
        return (): void => clearTimeout(timeout);
    }, [current]);

    const show: (text: string) => void = useCallback((text: string): void => setCurrent({text}), []);
    const hide: () => void = useCallback((): void => setCurrent(null), []);

    return {message: current?.text ?? null, show, hide};
}
