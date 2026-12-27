import {getMovieVideos} from '@content/movies/services/movie.service.ts';
import {pickTrailer} from '@content/movies/utils/youtube.ts';
import type {Locale} from '@i18n/locales.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import type {MovieVideo} from '@shared/types/movie/index.ts';
import {type Dispatch, type SetStateAction, useEffect, useState} from 'react';

/** O mouse só de passagem não abre nada (nem chama a API). */
const HOVER_DELAY: number = 500;

/** O que a API já respondeu nesta visita, por idioma e filme. */
const known: Map<string, Promise<MovieVideo | null>> = new Map<string, Promise<MovieVideo | null>>();

/** O trailer no idioma da tela; null = não há (aqui não vale o em inglês). */
async function trailerIn(locale: Locale, movieId: number): Promise<MovieVideo | null> {
    const key: string = keyOf(locale, movieId);
    const answered: Promise<MovieVideo | null> | undefined = known.get(key);
    if (answered !== undefined) return answered;

    const asked: Promise<MovieVideo | null> = getMovieVideos(locale, movieId, true)
        .then((result: Awaited<ReturnType<typeof getMovieVideos>>): MovieVideo | null => pickTrailer(result.data));
    known.set(key, asked);
    // Uma falha não fica guardada: o próximo hover tenta de novo.
    asked.catch((): boolean => known.delete(key));

    return asked;
}

export type CardPreview = {
    /** null = o card fica como é */
    trailer: MovieVideo | null;
    /** O trailer não toca (o dono não deixa, saiu do ar): fecha o card e não tenta mais nesta visita. */
    discard: () => void;
};

/**
 * O trailer que o card deve tocar enquanto `active`. Antes de abrir o card,
 * confere se há um no idioma da tela.
 *
 * NOTA (dez/2026): criado com a prévia dos cards da home.
 */
export function useCardPreview(movieId: number | undefined, active: boolean): CardPreview {
    const locale: Locale = useLocale();
    const [trailer, setTrailer]: [MovieVideo | null, Dispatch<SetStateAction<MovieVideo | null>>] = useState<MovieVideo | null>(null);

    useEffect((): (() => void) | undefined => {
        if (!active || movieId === undefined) return undefined;
        let left: boolean = false;
        const timeout: ReturnType<typeof setTimeout> = setTimeout((): void => {
            trailerIn(locale, movieId).then(
                (found: MovieVideo | null): void => {
                    if (!left) setTrailer(found);
                },
                // Sem trailer o card continua como era.
                (): void => undefined
            );
        }, HOVER_DELAY);

        return (): void => {
            left = true;
            clearTimeout(timeout);
            setTrailer(null);
        };
    }, [active, movieId, locale]);

    return {
        trailer,
        discard: (): void => {
            if (movieId !== undefined) known.set(keyOf(locale, movieId), Promise.resolve(null));
            setTrailer(null);
        },
    };
}

function keyOf(locale: Locale, movieId: number): string {
    return `${locale}|${movieId}`;
}
