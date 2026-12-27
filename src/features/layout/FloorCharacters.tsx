import {CharacterImage} from '@layout/CharacterImage.tsx';
import {drawCharacters, randomBelow} from '@layout/characters.ts';
import {characterClasses, floorAligns} from '@shared/styles/ts/layout/CharacterStyles.ts';
import {type ReactElement, useState} from 'react';

type Place = {
    image: string;
    align: string;
};

function drawPlaces(images: readonly string[]): Place[] {
    return drawCharacters(images, 3).map((image: string): Place => ({image, align: floorAligns[randomBelow(floorAligns.length)] ?? ''}));
}

/**
 * As personagens em cima do rodapé (três; duas no celular), cada uma num
 * ponto sorteado do seu pedaço da largura. Quem usa dá uma `key` por página.
 *
 * NOTA (dez/2026): criado com as personagens das telas. É só enfeite: o
 * leitor de tela pula.
 */
export function FloorCharacters({images}: { images: readonly string[] }): ReactElement {
    const [places]: readonly [Place[], unknown] = useState<Place[]>((): Place[] => drawPlaces(images));

    return (
        <div className={characterClasses.floor} aria-hidden="true">
            {places.map((place: Place, index: number): ReactElement => (
                <div key={place.image} className={`${characterClasses.floorPlace} ${place.align} ${index === 2 ? characterClasses.floorPlaceExtra : ''}`}>
                    <CharacterImage src={place.image} className={`${characterClasses.image} ${characterClasses.floorImage}`}/>
                </div>
            ))}
        </div>
    );
}
