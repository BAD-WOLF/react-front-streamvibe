import {drawCharacters} from '@layout/characters.ts';
import {type Dispatch, type SetStateAction, useState} from 'react';

export type DrawnCharacters = {
    /** O endereço da imagem de cada lugar. */
    drawn: readonly string[];
    /** Troca a de um lugar por outra que não esteja na tela. */
    replace: (place: number) => void;
};

/**
 * As personagens sorteadas para os lugares de uma página.
 *
 * NOTA (dez/2026): criado para pôr outra no lugar de uma que não vem.
 */
export function useDrawnCharacters(images: readonly string[], amount: number): DrawnCharacters {
    const [drawn, setDrawn]: [readonly string[], Dispatch<SetStateAction<readonly string[]>>] =
        useState<readonly string[]>((): string[] => drawCharacters(images, amount));

    const replace: (place: number) => void = (place: number): void => {
        const other: string | undefined = drawCharacters(images.filter((image: string): boolean => !drawn.includes(image)), 1)[0];
        if (other === undefined) return;
        // dois lugares ao mesmo tempo podem sortear a mesma: o segundo fica como está e tenta de novo
        setDrawn((current: readonly string[]): readonly string[] => (current.includes(other)
            ? current
            : current.map((image: string, index: number): string => (index === place ? other : image))));
    };

    return {drawn, replace};
}
