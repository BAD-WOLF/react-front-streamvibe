// NOTA (dez/2026): com som, dois trailers juntos viram barulho: só um toca por
// vez. O banner cede a vez ao card, e os dois à janela do trailer; quando ela
// fecha ou o mouse sai do card, o banner continua de onde parou.

/** Quem tem a vez quando mais de um quer tocar: o maior. */
export const STAGE_RANK: { readonly banner: 0; readonly card: 1; readonly modal: 2 } = {banner: 0, card: 1, modal: 2};

export type StageRank = (typeof STAGE_RANK)[keyof typeof STAGE_RANK];

type Performer = { readonly id: symbol; readonly rank: StageRank };

let waiting: readonly Performer[] = [];
const listeners: Set<() => void> = new Set<() => void>();

/** Quem está com a vez; null = ninguém quer tocar. */
export function currentPerformer(): symbol | null {
    return waiting.reduce<Performer | null>(
        (best: Performer | null, next: Performer): Performer => (best === null || next.rank >= best.rank ? next : best), null
    )?.id ?? null;
}

export function subscribeTrailerStage(listener: () => void): () => void {
    listeners.add(listener);

    return (): void => {
        listeners.delete(listener);
    };
}

/** Pede a vez; a função devolvida desiste dela. */
export function requestStage(id: symbol, rank: StageRank): () => void {
    change([...waiting, {id, rank}]);

    return (): void => change(waiting.filter((performer: Performer): boolean => performer.id !== id));
}

function change(next: readonly Performer[]): void {
    waiting = next;
    listeners.forEach((listener: () => void): void => listener());
}
