import {CharacterImage} from '@layout/CharacterImage.tsx';
import {randomBelow} from '@layout/characters.ts';
import {type DrawnCharacters, useDrawnCharacters} from '@layout/useDrawnCharacters.ts';
import {characterClasses} from '@shared/styles/ts/layout/CharacterStyles.ts';
import {type ReactElement, useState} from 'react';

/**
 * Uma personagem de cada lado da página, numa altura sorteada. Quem usa dá
 * uma `key` por página: numa página nova (ou ao recarregar), o sorteio é outro.
 *
 * NOTA (dez/2026): criado com as personagens das telas. É só enfeite: o
 * leitor de tela pula.
 */
export function SideCharacters({images, from}: { images: readonly string[]; from: keyof typeof characterClasses.sideFrom }): ReactElement {
    const {drawn, replace}: DrawnCharacters = useDrawnCharacters(images, 2);
    /** A distância de cada uma até o topo, em % da altura da janela. */
    const [tops]: readonly [number[], unknown] = useState<number[]>((): number[] => [15 + randomBelow(56), 15 + randomBelow(56)]);

    return (
        <>
            {drawn.map((image: string, place: number): ReactElement => (
                <CharacterImage
                    key={place}
                    src={image}
                    className={`${characterClasses.image} ${characterClasses.side} ${characterClasses.sideFrom[from]} ${place === 0 ? characterClasses.left : characterClasses.right}`}
                    style={{top: `${String(tops[place])}%`}}
                    onLost={(): void => replace(place)}
                />
            ))}
        </>
    );
}
