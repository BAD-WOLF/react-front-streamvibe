import {type RefObject, useEffect, useLayoutEffect, useRef} from 'react';
import {type Location, NavigationType, useLocation, useNavigationType} from 'react-router-dom';

const STORAGE_KEY: string = 'streamvibe.positions';
/** Quantas páginas do histórico ficam guardadas para depois de um F5. */
const STORED: number = 50;
/** Quanto esperar, no máximo, o conteúdo de uma página que volta. */
const RESTORE_LIMIT: number = 10_000;
/** No ponto certo e sem mudar de tamanho por este tempo, a página está pronta. */
const SETTLE_TIME: number = 2_000;
/** A pessoa mexeu na página: daí em diante quem rola é ela. */
const TAKEN_OVER: readonly string[] = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

/** Onde cada página do histórico estava, em px a partir do topo. */
const positions: Map<string, number> = readPositions();

type Visit = {
    key: string;
    /** a página, sem o idioma e sem a query */
    page: string;
    search: string;
};

/**
 * Uma página nova abre no topo. Voltar, avançar, recarregar ou trocar o idioma
 * leva ao ponto em que a página estava, assim que o conteúdo dela chega.
 * Trocar a aba ou o filtro da mesma página não a move.
 *
 * NOTA (dez/2026): quem abria um filme no meio de uma lista e voltava
 * recomeçava do topo: o navegador só tenta na hora, com a lista ainda
 * carregando.
 */
export function usePagePosition(): void {
    const {key, pathname, search}: Location = useLocation();
    const action: NavigationType = useNavigationType();
    const page: string = pathname.split('/').slice(2).join('/');
    const visitRef: RefObject<Visit | null> = useRef<Visit | null>(null);
    const restoringRef: RefObject<boolean> = useRef<boolean>(false);

    useEffect((): (() => void) => {
        const onScroll: () => void = (): void => {
            if (!restoringRef.current && visitRef.current !== null) positions.set(visitRef.current.key, window.scrollY);
        };
        window.history.scrollRestoration = 'manual';
        window.addEventListener('scroll', onScroll, {passive: true});
        window.addEventListener('pagehide', storePositions);

        return (): void => {
            window.history.scrollRestoration = 'auto';
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('pagehide', storePositions);
        };
    }, []);

    useLayoutEffect((): (() => void) | undefined => {
        const visit: Visit = {key, page, search};
        const target: number | null = positionOf(visit, visitRef.current, action);
        visitRef.current = visit;
        if (target === null) return undefined;
        jumpTo(target);
        if (target === 0) return undefined;

        restoringRef.current = true;
        let timeout: ReturnType<typeof setTimeout> | undefined = undefined;
        const finish: () => void = (): void => {
            restoringRef.current = false;
            observer.disconnect();
            clearTimeout(timeout);
            TAKEN_OVER.forEach((name: string): void => window.removeEventListener(name, finish));
        };
        // Cada pedaço do conteúdo que chega muda o tamanho da página, e com ele o ponto certo.
        const observer: ResizeObserver = new ResizeObserver((): void => {
            jumpTo(target);
            if (Math.abs(window.scrollY - target) > 1) return;
            clearTimeout(timeout);
            timeout = setTimeout(finish, SETTLE_TIME);
        });
        timeout = setTimeout(finish, RESTORE_LIMIT);
        TAKEN_OVER.forEach((name: string): void => window.addEventListener(name, finish, {passive: true}));
        observer.observe(document.body);

        return finish;
    }, [key, page, search, action]);
}

/** Onde a página deve ficar; null = onde já está. */
function positionOf(visit: Visit, last: Visit | null, action: NavigationType): number | null {
    if (action === NavigationType.Pop) return positions.get(visit.key) ?? 0;
    if (last?.page !== visit.page) return 0;

    // O mesmo endereço em outro idioma: o conteúdo é pedido de novo.
    return last.search === visit.search ? positions.get(last.key) ?? 0 : null;
}

function jumpTo(top: number): void {
    window.scrollTo({top, left: 0, behavior: 'instant'});
}

function readPositions(): Map<string, number> {
    try {
        const stored: unknown = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '[]');
        return new Map<string, number>(Array.isArray(stored) ? stored as [string, number][] : []);
    } catch {
        return new Map<string, number>(); // storage indisponível (modo privado) ou estragado
    }
}

function storePositions(): void {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...positions].slice(-STORED)));
    } catch {
        // storage indisponível: depois de um F5 a página abre no topo
    }
}
