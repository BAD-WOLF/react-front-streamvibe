import {CharactersToggle} from '@layout/CharactersToggle.tsx';
import {SideCharacters} from '@layout/SideCharacters.tsx';
import {type CharactersState, useCharacters} from '@layout/useCharacters.ts';
import {characterClasses} from '@shared/styles/ts/layout/CharacterStyles.ts';
import type {ReactElement} from 'react';
import {type Location, Outlet, useLocation} from 'react-router-dom';

/**
 * As páginas sem Header nem Footer (login, troca de senha, confirmação do
 * email, 404), com as personagens nos lados e o interruptor no canto.
 *
 * NOTA (dez/2026): criado com as personagens das telas.
 */
export function PlainLayout(): ReactElement {
    const {pathname}: Location = useLocation();
    const characters: CharactersState = useCharacters();

    return (
        <div className={characterClasses.scope}>
            <Outlet/>
            {characters.enabled && <SideCharacters key={pathname} images={characters.images} from="lg"/>}
            <div className={characterClasses.corner}>
                <CharactersToggle characters={characters}/>
            </div>
        </div>
    );
}
