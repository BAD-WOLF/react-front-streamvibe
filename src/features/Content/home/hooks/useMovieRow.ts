import {type Dispatch, type MouseEvent, type RefObject, type SetStateAction, useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {type Location, useLocation} from 'react-router-dom';

const DRAG_THRESHOLD: number = 5;
/** Quanto dura a abertura de um card (movieCardClasses.row), com uma folga. */
const EXPAND_TIME: number = 350;
/** Quanto esperar a rolagem suave acabar antes de devolver o encaixe ao navegador. */
const SETTLE_TIME: number = 500;

/** Onde cada linha estava, em cada página do histórico. */
const positions: Map<string, number> = new Map<string, number>();

export type MovieRow = {
    containerRef: RefObject<HTMLDivElement | null>;
    /** false enquanto a linha é arrastada ou tem um card aberto: o encaixe atrapalharia. */
    snapping: boolean;
    canGoBack: boolean;
    canGoForward: boolean;
    /** Quantas telas de cards a linha tem, e em qual delas está (a partir de 0). */
    pageCount: number;
    currentPage: number;
    /** Uma tela de cards para trás (-1) ou para a frente (1). */
    page: (direction: -1 | 1) => void;
    /** O card que abriu para tocar o trailer; null = fechou. */
    onExpanded: (card: HTMLElement | null) => void;
    onScroll: () => void;
    onMouseDown: (event: MouseEvent<HTMLDivElement>) => void;
    onMouseMove: (event: MouseEvent<HTMLDivElement>) => void;
    onDragEnd: () => void;
    onClickCapture: (event: MouseEvent<HTMLDivElement>) => void;
};

/**
 * A rolagem de uma linha de filmes. Os cards têm a largura que faz caber um
 * número inteiro deles mais meio (--cell, em categorySectionClasses.row); como toda
 * parada é no começo de um card, sobra sempre a metade do próximo na borda,
 * sinal de que há mais.
 *
 * Quem encaixa é o navegador (scroll-snap); aqui ficam os casos em que ele
 * precisa sair do caminho: arrastar com o mouse e um card aberto.
 *
 * Quem abre um filme e volta encontra a linha (`name`) onde a deixou.
 *
 * NOTA (dez/2026): saiu do CategorySection, com o encaixe e as setas. O toque
 * agora é a rolagem do próprio navegador.
 */
export function useMovieRow(name: string, count: number): MovieRow {
    // A chave muda a cada página aberta e é a mesma ao voltar para ela.
    const {key}: Location = useLocation();
    const place: string = `${key}|${name}`;
    const hasCards: boolean = count > 0;
    const containerRef: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement>(null);
    const dragRef: RefObject<{ pageX: number; scrollLeft: number } | null> = useRef<{ pageX: number; scrollLeft: number } | null>(null);
    // Os cards são links: um arraste não pode virar clique.
    const draggedRef: RefObject<boolean> = useRef<boolean>(false);
    const settleRef: RefObject<ReturnType<typeof setTimeout> | undefined> = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const followRef: RefObject<number> = useRef<number>(0);
    const [snapping, setSnapping]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(true);
    const [canGoBack, setCanGoBack]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const [canGoForward, setCanGoForward]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const [pageCount, setPageCount]: [number, Dispatch<SetStateAction<number>>] = useState<number>(0);
    const [currentPage, setCurrentPage]: [number, Dispatch<SetStateAction<number>>] = useState<number>(0);

    const onScroll: () => void = useCallback((): void => {
        const row: HTMLDivElement | null = containerRef.current;
        if (row === null) return;
        const atEnd: boolean = row.scrollLeft >= row.scrollWidth - row.clientWidth - 1;
        const pageWidth: number = cardStep(row) * cardsPerPage(row);
        const pages: number = Math.ceil(count / cardsPerPage(row));
        setCanGoBack(row.scrollLeft > 1);
        setCanGoForward(!atEnd);
        setPageCount(pages);
        // A última parada é o fim da linha, que quase nunca cai no começo de uma tela.
        setCurrentPage(atEnd ? pages - 1 : Math.min(pages - 1, Math.round(row.scrollLeft / pageWidth)));
        if (count > 0) positions.set(place, row.scrollLeft);
    }, [count, place]);

    // Uma página nova começa do começo: de um filme para outro, a linha é o mesmo elemento.
    // Vem antes do onScroll lá de baixo, que guarda a posição de novo.
    useLayoutEffect((): void => {
        if (hasCards && containerRef.current !== null) containerRef.current.scrollLeft = positions.get(place) ?? 0;
    }, [hasCards, place]);

    useEffect((): (() => void) | undefined => {
        const row: HTMLDivElement | null = containerRef.current;
        if (row === null) return undefined;
        const observer: ResizeObserver = new ResizeObserver(onScroll);
        observer.observe(row);
        onScroll();
        return (): void => observer.disconnect();
    }, [onScroll]);

    useEffect((): (() => void) => (): void => {
        clearTimeout(settleRef.current);
        cancelAnimationFrame(followRef.current);
    }, []);

    const release: () => void = (): void => {
        clearTimeout(settleRef.current);
        cancelAnimationFrame(followRef.current);
        setSnapping(false);
    };

    /** Leva até o começo do card mais próximo e devolve o encaixe ao navegador. */
    const settle: (delay: number) => void = (delay: number): void => {
        clearTimeout(settleRef.current);
        settleRef.current = setTimeout((): void => {
            const row: HTMLDivElement | null = containerRef.current;
            const step: number = row === null ? 0 : cardStep(row);
            if (row !== null && step > 0) row.scrollTo({left: Math.round(row.scrollLeft / step) * step, behavior: 'smooth'});
            settleRef.current = setTimeout((): void => setSnapping(true), SETTLE_TIME);
        }, delay);
    };

    const onExpanded: (card: HTMLElement | null) => void = (card: HTMLElement | null): void => {
        if (card === null) {
            cancelAnimationFrame(followRef.current);
            settle(EXPAND_TIME);
            return;
        }
        release();
        // Enquanto abre, a linha acompanha: o card aberto fica inteiro na tela.
        const until: number = performance.now() + EXPAND_TIME;
        const follow: () => void = (): void => {
            const row: HTMLDivElement | null = containerRef.current;
            if (row === null) return;
            row.scrollLeft += hiddenPart(row, card);
            if (performance.now() < until) followRef.current = requestAnimationFrame(follow);
        };
        followRef.current = requestAnimationFrame(follow);
    };

    return {
        containerRef, snapping, canGoBack, canGoForward, pageCount, currentPage, onScroll, onExpanded,
        page: (direction: -1 | 1): void => {
            const row: HTMLDivElement | null = containerRef.current;
            const step: number = row === null ? 0 : cardStep(row);
            if (row === null || step === 0) return;
            row.scrollBy({left: direction * cardsPerPage(row) * step, behavior: 'smooth'});
        },
        onMouseDown: (event: MouseEvent<HTMLDivElement>): void => {
            dragRef.current = {pageX: event.pageX, scrollLeft: event.currentTarget.scrollLeft};
            draggedRef.current = false;
        },
        onMouseMove: (event: MouseEvent<HTMLDivElement>): void => {
            if (dragRef.current === null) return;
            event.preventDefault();
            const walk: number = (event.pageX - dragRef.current.pageX) * 2; // mais rápido que o mouse
            if (!draggedRef.current && Math.abs(walk) <= DRAG_THRESHOLD) return;
            if (!draggedRef.current) release();
            draggedRef.current = true;
            event.currentTarget.scrollLeft = dragRef.current.scrollLeft - walk;
        },
        onDragEnd: (): void => {
            if (dragRef.current !== null && draggedRef.current) settle(0);
            dragRef.current = null;
        },
        onClickCapture: (event: MouseEvent<HTMLDivElement>): void => {
            if (!draggedRef.current) return;
            event.preventDefault();
            event.stopPropagation();
            draggedRef.current = false;
        },
    };
}

/** De um card ao próximo: a largura mais o espaço. O menor dos dois primeiros, porque um deles pode estar aberto. */
function cardStep(row: HTMLDivElement): number {
    const cards: Element[] = [...row.children].slice(0, 2);
    const width: number = Math.min(...cards.map((card: Element): number => (card as HTMLElement).offsetWidth));

    return cards.length === 0 ? 0 : width + parseFloat(getComputedStyle(row).columnGap);
}

/** Quantos cards cabem inteiros numa tela da linha. */
function cardsPerPage(row: HTMLDivElement): number {
    return Math.max(1, Math.floor(row.clientWidth / Math.max(1, cardStep(row))));
}

/** Quanto rolar para o card caber inteiro entre as pontas, livre das setas: negativo = está cortado à esquerda. */
function hiddenPart(row: HTMLDivElement, card: HTMLElement): number {
    const edge: number = parseFloat(getComputedStyle(row).paddingLeft);
    const visible: DOMRect = row.getBoundingClientRect();
    const opened: DOMRect = card.getBoundingClientRect();
    if (opened.left < visible.left + edge) return opened.left - visible.left - edge;

    return Math.max(0, opened.right - visible.right + edge);
}
