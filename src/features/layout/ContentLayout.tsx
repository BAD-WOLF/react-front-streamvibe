import type {Locale} from '@i18n/locales.ts';
import {FloorCharacters} from '@layout/FloorCharacters.tsx';
import {Footer} from '@layout/Footer.tsx';
import {Header} from '@layout/Header.tsx';
import {SideCharacters} from '@layout/SideCharacters.tsx';
import {type CharactersState, useCharacters} from '@layout/useCharacters.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {paths} from '@shared/routing/paths.ts';
import {homeClasses, homeStyles} from '@shared/styles/ts/home/HomeStyles.ts';
import {characterClasses} from '@shared/styles/ts/layout/CharacterStyles.ts';
import type {ReactElement} from 'react';
import {type Location, Outlet, useLocation} from 'react-router-dom';

/**
 * Header + página + Footer, para todas as páginas de conteúdo (as que pedem login).
 *
 * NOTA (dez/2026): as personagens, em todas menos na home, sorteadas de novo
 * a cada página e a cada atualização.
 */
export function ContentLayout(): ReactElement {
    const locale: Locale = useLocale();
    const {pathname}: Location = useLocation();
    const characters: CharactersState = useCharacters();
    const shown: boolean = characters.enabled && pathname !== paths.home(locale);

    return (
        <div className={`${homeClasses.container} ${characterClasses.scope}`} style={{background: homeStyles.background}}>
            <Header/>
            {shown && <SideCharacters key={`side-${pathname}`} images={characters.images} from="xxl"/>}
            <main>
                <Outlet/>
            </main>
            {shown && <FloorCharacters key={`floor-${pathname}`} images={characters.images}/>}
            <Footer characters={characters}/>
        </div>
    );
}
