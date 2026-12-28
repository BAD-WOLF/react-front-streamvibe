import {FloorCharacters} from '@layout/FloorCharacters.tsx';
import {Footer} from '@layout/Footer.tsx';
import {Header} from '@layout/Header.tsx';
import {SideCharacters} from '@layout/SideCharacters.tsx';
import {type CharactersState, useCharacters} from '@layout/useCharacters.ts';
import {ErrorBoundary} from '@shared/components/feedback/ErrorBoundary.tsx';
import {Loader} from '@shared/components/feedback/Loader.tsx';
import {TMDB_IMAGES} from '@shared/config/runtimeConfig.ts';
import {homeClasses, homeStyles} from '@shared/styles/ts/home/HomeStyles.ts';
import {characterClasses} from '@shared/styles/ts/layout/CharacterStyles.ts';
import {type ReactElement, Suspense} from 'react';
import {preconnect} from 'react-dom';
import {type Location, Outlet, useLocation} from 'react-router-dom';

/**
 * Header + página + Footer, para todas as páginas de conteúdo (as que pedem login).
 *
 * NOTA (dez/2026): as personagens, sorteadas de novo a cada página e a cada
 * atualização. Só nas páginas que não mostram filmes (withCharacters).
 */
export function ContentLayout({withCharacters = false}: { withCharacters?: boolean }): ReactElement {
    const {pathname}: Location = useLocation();
    const characters: CharactersState = useCharacters(withCharacters);
    // a conexão com o servidor dos pôsteres abre enquanto a API ainda responde
    if (!withCharacters) preconnect(TMDB_IMAGES);

    return (
        <div className={`${homeClasses.container} ${characterClasses.scope}`} style={{background: homeStyles.background}}>
            <Header/>
            {characters.enabled && <SideCharacters key={`side-${pathname}`} images={characters.images} from="xxl"/>}
            <main>
                <ErrorBoundary place={pathname}>
                    <Suspense fallback={<div className="pt-28"><Loader/></div>}>
                        <Outlet/>
                    </Suspense>
                </ErrorBoundary>
            </main>
            {characters.enabled && <FloorCharacters key={`floor-${pathname}`} images={characters.images}/>}
            <Footer characters={characters}/>
        </div>
    );
}
