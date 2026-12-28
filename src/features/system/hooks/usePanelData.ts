import {type AsyncState, type AsyncTask, useAsync} from '@shared/hooks/useAsync.ts';
import {type Dispatch, type RefObject, type SetStateAction, useEffect, useRef, useState} from 'react';

/** O que o painel passa para cada aba. */
export type PanelTabProps = {
    /** A atualização automática está ligada. */
    auto: boolean;
    /** Muda a cada "Atualizar agora". */
    tick: number;
};

export type PanelRefresh = {
    /** De quanto em quanto tempo ler de novo, com a atualização automática; null = só à mão. */
    intervalMs: number | null;
    /** A aba mede o que mudou entre duas leituras (o uso de CPU, a rede): a segunda vem logo depois da primeira. */
    measures?: boolean | undefined;
};

export type Reading<T> = {
    data: T;
    readAt: Date;
};

export type PanelData<T> = {
    /** A última leitura que deu certo; continua na tela se a seguinte falhar. */
    data: T | null;
    readAt: Date | null;
    /** A leitura antes dela. */
    previous: Reading<T> | null;
    /** O erro da última tentativa; null = deu certo. */
    error: unknown;
    loading: boolean;
    reload: () => void;
};

/** O que voltou de uma tentativa: os dados ou o erro. `key` diz do que ela era. */
type Attempt<T> = {
    key: string;
    reading: Reading<T> | null;
    error: unknown;
};

type History<T> = {
    key: string;
    current: Reading<T>;
    previous: Reading<T> | null;
};

/** Tempo entre a primeira e a segunda leitura das abas que medem. */
const MEASURE_MS: number = 1_500;

/**
 * Os dados de uma aba do painel do sistema: o useAsync de sempre, lido de
 * novo a cada `intervalMs` (com a atualização automática ligada e a aba do
 * navegador visível) e a cada "Atualizar agora". Ao ler de novo, os dados
 * anteriores ficam na tela até a resposta chegar.
 *
 * NOTA (nov/2026): criado com o painel do sistema (ROLE_DEV).
 *
 * NOTA (dez/2026): guarda a leitura anterior, para medir o uso de CPU, e
 * uma leitura que falha não apaga mais a última que deu certo (a aba
 * piscava entre o erro e a espera a cada 5 s com a API fora do ar). E a
 * atualização automática espera a leitura que ainda não chegou: antes a
 * cancelava, e com a API lenta (mais de 5 s) a aba nunca saía da espera.
 */
export function usePanelData<T>(task: AsyncTask<T>, key: string, {intervalMs, measures = false}: PanelRefresh, {auto, tick}: PanelTabProps): PanelData<T> {
    const {data: attempt, loading, reload}: AsyncState<Attempt<T>> = useAsync<Attempt<T>>(
        async (signal: AbortSignal): Promise<Attempt<T>> => {
            try {
                return {key, reading: {data: await task(signal), readAt: new Date()}, error: null};
            } catch (error: unknown) {
                return {key, reading: null, error};
            }
        },
        key,
    );
    const [history, setHistory]: [History<T> | null, Dispatch<SetStateAction<History<T> | null>>] = useState<History<T> | null>(null);
    const mountedTick: RefObject<number> = useRef<number>(tick);
    const loadingRef: RefObject<boolean> = useRef<boolean>(loading);
    const readings: History<T> | null = history !== null && history.key === key ? history : null;
    const needsSecondReading: boolean = measures && readings !== null && readings.previous === null;

    useEffect((): void => {
        if (attempt === null || attempt.reading === null) return;

        const {key: readKey, reading}: Attempt<T> & { reading: Reading<T> } = {...attempt, reading: attempt.reading};
        setHistory((last: History<T> | null): History<T> => ({
            key: readKey,
            current: reading,
            previous: last !== null && last.key === readKey ? last.current : null,
        }));
    }, [attempt]);

    useEffect((): void => {
        loadingRef.current = loading;
    }, [loading]);

    useEffect((): void => {
        if (tick !== mountedTick.current) reload();
    }, [tick, reload]);

    useEffect((): (() => void) | undefined => {
        if (!needsSecondReading) return undefined;

        const timer: number = window.setTimeout(reload, MEASURE_MS);

        return (): void => window.clearTimeout(timer);
    }, [needsSecondReading, reload]);

    useEffect((): (() => void) | undefined => {
        if (!auto || intervalMs === null) return undefined;

        const timer: number = window.setInterval((): void => {
            if (document.visibilityState === 'visible' && !loadingRef.current) reload();
        }, intervalMs);

        return (): void => window.clearInterval(timer);
    }, [auto, intervalMs, reload]);

    return {
        data: readings?.current.data ?? null,
        readAt: readings?.current.readAt ?? null,
        previous: readings?.previous ?? null,
        error: attempt?.error ?? null,
        loading,
        reload,
    };
}
