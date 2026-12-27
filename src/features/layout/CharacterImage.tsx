import {type CSSProperties, type Dispatch, type ReactElement, type SetStateAction, useEffect, useState} from 'react';

/** Quanto esperar antes de cada nova tentativa. */
const RETRIES_MS: readonly number[] = [1_000, 3_000, 8_000];

/**
 * Uma personagem. Se a imagem não chega (a API reiniciando, a rede que
 * falhou), ela é pedida de novo; se não vier mesmo, some, em vez de deixar na
 * tela o desenho de imagem quebrada.
 *
 * NOTA (dez/2026): antes, uma falha de um instante deixava a imagem quebrada
 * até recarregar a página.
 */
export function CharacterImage({src, className, style}: { src: string; className: string; style?: CSSProperties | undefined }): ReactElement | null {
    const [attempt, setAttempt]: [number, Dispatch<SetStateAction<number>>] = useState<number>(0);
    const [failed, setFailed]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const wait: number | undefined = RETRIES_MS[attempt];

    useEffect((): (() => void) | undefined => {
        if (!failed || wait === undefined) return undefined;

        const timer: number = window.setTimeout((): void => {
            setAttempt((value: number): number => value + 1);
            setFailed(false);
        }, wait);

        return (): void => window.clearTimeout(timer);
    }, [failed, wait]);

    if (failed) return null;

    return <img key={attempt} src={src} alt="" draggable={false} className={className} style={style} onError={(): void => setFailed(true)}/>;
}
