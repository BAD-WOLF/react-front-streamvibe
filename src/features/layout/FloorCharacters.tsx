import {CharacterImage} from '@layout/CharacterImage.tsx';
import {randomBelow} from '@layout/characters.ts';
import {type DrawnCharacters, useDrawnCharacters} from '@layout/useDrawnCharacters.ts';
import {characterClasses, floorAligns} from '@shared/styles/ts/layout/CharacterStyles.ts';
import {type ReactElement, useState} from 'react';

const PLACES: number = 3;

/**
 * As personagens em cima do rodapé (três; duas no celular), cada uma num
 * ponto sorteado do seu pedaço da largura. Quem usa dá uma `key` por página.
 *
 * NOTA (dez/2026): criado com as personagens das telas. É só enfeite: o
 * leitor de tela pula.
 */
export function FloorCharacters({images}: { images: readonly string[] }): ReactElement {
    const {drawn, replace}: DrawnCharacters = useDrawnCharacters(images, PLACES);
    const [aligns]: readonly [string[], unknown] = useState<string[]>((): string[] =>
        Array.from({length: PLACES}, (): string => floorAligns[randomBelow(floorAligns.length)] ?? ''));

    return (
        <div className={characterClasses.floor} aria-hidden="true">
            {drawn.map((image: string, place: number): ReactElement => (
                <div key={place} className={`${characterClasses.floorPlace} ${aligns[place] ?? ''} ${place === 2 ? characterClasses.floorPlaceExtra : ''}`}>
                    <CharacterImage src={image} className={`${characterClasses.image} ${characterClasses.floorImage}`} onLost={(): void => replace(place)}/>
                </div>
            ))}
        </div>
    );
}
