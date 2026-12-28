import {downloadPage} from '@app/pages.ts';
import {routes} from '@app/routes.tsx';
import {isValidElement} from 'react';
import {matchRoutes, type RouteMatch} from 'react-router-dom';

/** As rotas (a página e as molduras dela) de um endereço. */
function matchesOf(pathname: string): RouteMatch[] {
    // os tipos do react-router não contam com o exactOptionalPropertyTypes do projeto
    return (matchRoutes(routes as Parameters<typeof matchRoutes>[0], pathname) ?? []) as RouteMatch[];
}

/** Baixa os arquivos da página de um endereço (/pt_BR/movies/550) sem abri-la. */
export async function downloadPageOf(pathname: string): Promise<void> {
    await Promise.all(matchesOf(pathname).map(async ({route}: RouteMatch): Promise<void> => {
        if (isValidElement(route.element)) await downloadPage(route.element.type);
    }));
}

/** O mouse, o dedo ou o foco num link já baixa a página dele: no clique, ela está pronta. */
export function downloadPagesOnHover(): void {
    const onPoint: (event: Event) => void = (event: Event): void => {
        const link: HTMLAnchorElement | null = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
        if (link?.origin === window.location.origin) void downloadPageOf(link.pathname);
    };
    document.addEventListener('pointerover', onPoint, {passive: true});
    document.addEventListener('focusin', onPoint);
}
