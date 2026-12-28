import {CharactersToggle} from '@layout/CharactersToggle.tsx';
import {LanguageSwitcher} from '@layout/LanguageSwitcher.tsx';
import {SideCharacters} from '@layout/SideCharacters.tsx';
import {type CharactersState, useCharacters} from '@layout/useCharacters.ts';
import {ErrorBoundary} from '@shared/components/feedback/ErrorBoundary.tsx';
import {Loader} from '@shared/components/feedback/Loader.tsx';
import {characterClasses} from '@shared/styles/ts/layout/CharacterStyles.ts';
import {feedbackClasses} from '@shared/styles/ts/shared/FeedbackStyles.ts';
import {type ReactElement, Suspense} from 'react';
import {type Location, Outlet, useLocation} from 'react-router-dom';

/**
 * As páginas sem Header nem Footer (login, troca de senha, confirmação do
 * email, 404), com as personagens nos lados e o interruptor no canto.
 *
 * NOTA (dez/2026): criado com as personagens das telas. O idioma também fica
 * no canto: sem o Header, quem ainda não entrou não tinha como trocar.
 */
export function PlainLayout({fixedLanguage = false}: {
    /** sem o seletor de idioma: a confirmação do email, cuja assinatura cobre o link inteiro, com o idioma dele */
    fixedLanguage?: boolean;
}): ReactElement {
    const {pathname}: Location = useLocation();
    const characters: CharactersState = useCharacters();

    return (
        <div className={characterClasses.scope}>
            <ErrorBoundary place={pathname}>
                <Suspense fallback={<div className={feedbackClasses.loaderPage}><Loader/></div>}>
                    <Outlet/>
                </Suspense>
            </ErrorBoundary>
            {characters.enabled && <SideCharacters key={pathname} images={characters.images} from="lg"/>}
            <div className={characterClasses.corner}>
                <CharactersToggle characters={characters}/>
                {!fixedLanguage && <LanguageSwitcher/>}
            </div>
        </div>
    );
}
