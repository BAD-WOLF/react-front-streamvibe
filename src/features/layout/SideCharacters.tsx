import {CharacterImage} from '@layout/CharacterImage.tsx';
import {drawCharacters, randomBelow} from '@layout/characters.ts';
import {characterClasses} from '@shared/styles/ts/layout/CharacterStyles.ts';
import {type ReactElement, useState} from 'react';

type Place = {
    image: string;
    /** Distância do topo, em % da altura da janela. */
    top: number;
};

function drawPlaces(images: readonly string[]): Place[] {
    return drawCharacters(images, 2).map((image: string): Place => ({image, top: 15 + randomBelow(56)}));
}

/**
 * Uma personagem de cada lado da página, numa altura sorteada. Quem usa dá
 * uma `key` por página: numa página nova (ou ao recarregar), o sorteio é outro.
 *
 * NOTA (dez/2026): criado com as personagens das telas. É só enfeite: o
 * leitor de tela pula.
 */
export function SideCharacters({images, from}: { images: readonly string[]; from: keyof typeof characterClasses.sideFrom }): ReactElement {
    const [places]: readonly [Place[], unknown] = useState<Place[]>((): Place[] => drawPlaces(images));

    return (
        <>
            {places.map((place: Place, index: number): ReactElement => (
                <CharacterImage
                    key={place.image}
                    src={place.image}
                    className={`${characterClasses.image} ${characterClasses.side} ${characterClasses.sideFrom[from]} ${index === 0 ? characterClasses.left : characterClasses.right}`}
                    style={{top: `${String(place.top)}%`}}
                />
            ))}
        </>
    );
}
