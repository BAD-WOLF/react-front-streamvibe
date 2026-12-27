import {useSyncExternalStore} from 'react';

function subscribe(listener: () => void): () => void {
    document.addEventListener('visibilitychange', listener);

    return (): void => document.removeEventListener('visibilitychange', listener);
}

/** false com a aba escondida (outra aba na frente, janela minimizada). */
export function usePageVisible(): boolean {
    return useSyncExternalStore(subscribe, (): boolean => !document.hidden);
}
