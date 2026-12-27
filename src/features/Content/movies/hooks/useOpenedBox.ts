import {type Dispatch, type RefObject, type SetStateAction, useLayoutEffect, useState} from 'react';

/** Onde o card aberto fica, em px, a partir do lugar dele na grade. */
export type OpenedBox = {
    left: number;
    width: number;
};

const TRAILER_RATIO: number = 16 / 9;

/**
 * Numa grade, o card que abre para tocar o trailer passa por cima dos
 * vizinhos: a mesma altura em 16:9, sem mexer nos outros nem sair da grade.
 * null = fechado, do tamanho do lugar dele.
 *
 * NOTA (dez/2026): criado com os trailers nas listas, na busca e na página da
 * pessoa. Nas linhas da home o card empurra os vizinhos (useMovieRow).
 */
export function useOpenedBox(placeRef: RefObject<HTMLElement | null>, open: boolean): OpenedBox | null {
    const [box, setBox]: [OpenedBox | null, Dispatch<SetStateAction<OpenedBox | null>>] = useState<OpenedBox | null>(null);

    useLayoutEffect((): (() => void) | undefined => {
        if (!open || placeRef.current === null) return undefined;
        setBox(openedBox(placeRef.current));

        return (): void => setBox(null);
    }, [open, placeRef]);

    return box;
}

/** Centrado no lugar do card ou, perto das pontas, encostado na ponta da grade. */
function openedBox(place: HTMLElement): OpenedBox {
    const own: DOMRect = place.getBoundingClientRect();
    const grid: DOMRect = (place.parentElement ?? place).getBoundingClientRect();
    const width: number = Math.min(own.height * TRAILER_RATIO, grid.width);
    const centered: number = own.left + (own.width - width) / 2;

    return {left: Math.max(grid.left, Math.min(centered, grid.right - width)) - own.left, width};
}
