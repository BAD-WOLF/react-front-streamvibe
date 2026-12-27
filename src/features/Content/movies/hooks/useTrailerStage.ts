import {
    currentPerformer, requestStage, type StageRank, subscribeTrailerStage
} from '@content/movies/utils/trailerStage.ts';
import {usePageVisible} from '@shared/hooks/usePageVisible.ts';
import {useEffect, useState, useSyncExternalStore} from 'react';

/**
 * Pede a vez de tocar enquanto `wanted`; true quando é dele. Com a aba
 * escondida ninguém tem a vez: nada toca sem a pessoa ver.
 */
export function useTrailerStage(wanted: boolean, rank: StageRank): boolean {
    const [id]: [symbol, unknown] = useState<symbol>((): symbol => Symbol('trailer'));
    const visible: boolean = usePageVisible();
    const chosen: boolean = useSyncExternalStore(subscribeTrailerStage, (): boolean => currentPerformer() === id);
    const asking: boolean = wanted && visible;

    useEffect((): (() => void) | undefined => (asking ? requestStage(id, rank) : undefined), [asking, id, rank]);

    return asking && chosen;
}
