import {refreshCharacter} from '@shared/api/characters.service.ts';
import {type CSSProperties, type Dispatch, type ReactElement, type SetStateAction, useEffect, useState} from 'react';

/** Quanto esperar antes de cada nova tentativa; da última em diante, sempre ela. */
const WAITS_MS: readonly number[] = [0, 0, 1_000, 3_000, 8_000, 30_000];

/**
 * Uma personagem, que não desiste de aparecer. Se a imagem não abre, ela é
 * baixada de novo na hora, por cima da cópia do navegador (a cópia pode ser a
 * estragada). Se nem assim, outra personagem vem para o lugar dela (`onLost`),
 * e assim por diante, com mais calma a cada vez: com a API fora do ar, elas
 * aparecem sozinhas quando ela volta.
 *
 * NOTA (dez/2026): ela era pedida de novo sem mais e, por fim, escondida. Só
 * que o pedido caía na cópia estragada, que o navegador guarda por um ano.
 */
export function CharacterImage({src, className, style, onLost}: {
    src: string;
    className: string;
    style?: CSSProperties | undefined;
    /** Pede outra personagem para este lugar. */
    onLost: () => void;
}): ReactElement | null {
    const [failures, setFailures]: [number, Dispatch<SetStateAction<number>>] = useState<number>(0);
    const [waiting, setWaiting]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);

    useEffect((): (() => void) | undefined => {
        if (!waiting) return undefined;

        const controller: AbortController = new AbortController();
        const retry: () => Promise<void> = async (): Promise<void> => {
            await refreshCharacter(src, controller.signal);
            if (!controller.signal.aborted) setWaiting(false);
        };
        const timer: number = window.setTimeout((): void => void retry(), WAITS_MS[Math.min(failures, WAITS_MS.length) - 1]);

        return (): void => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [waiting, failures, src]);

    const handleError: () => void = (): void => {
        if (failures > 0) onLost();
        setFailures(failures + 1);
        setWaiting(true);
    };

    if (waiting) return null;

    return <img key={failures} src={src} alt="" draggable={false} className={className} style={style} onError={handleError}/>;
}
