// NOTA (dez/2026): o som dos trailers da home, um só para o banner e os cards:
// quem desliga num não leva susto no outro. Começa ligado a cada abertura.
//
// O navegador só deixa um vídeo começar com som depois que a pessoa clica ou
// aperta uma tecla na página, ou se ela liberou o som deste site. Enquanto ele
// não deixa ("waiting"), o trailer toca mudo; o som entra no primeiro clique.

export type TrailerSound = 'on' | 'off' | 'waiting';

/** Enter e espaço num botão viram clique, e o clique resolve; Esc não conta como interação. */
const IGNORED_KEYS: readonly string[] = ['Enter', ' ', 'Escape'];

let sound: TrailerSound = 'on';
const listeners: Set<() => void> = new Set<() => void>();

export function currentTrailerSound(): TrailerSound {
    return sound;
}

export function subscribeTrailerSound(listener: () => void): () => void {
    listeners.add(listener);

    return (): void => {
        listeners.delete(listener);
    };
}

export function toggleTrailerSound(): void {
    change(sound === 'on' ? 'off' : 'on');
}

/** O navegador recusou um trailer com som. */
export function trailerSoundBlocked(): void {
    if (sound !== 'on') return;
    // Recusou mesmo depois de um clique: só a pessoa liga, no botão.
    change(hasInteracted() ? 'off' : 'waiting');
}

/** A pessoa já clicou ou digitou nesta página. */
export function hasInteracted(): boolean {
    return 'userActivation' in navigator && navigator.userActivation.hasBeenActive;
}

function change(next: TrailerSound): void {
    sound = next;
    const listen: 'addEventListener' | 'removeEventListener' = next === 'waiting' ? 'addEventListener' : 'removeEventListener';
    window[listen]('click', onFirstInteraction);
    window[listen]('keydown', onFirstInteraction);
    listeners.forEach((listener: () => void): void => listener());
}

function onFirstInteraction(event: Event): void {
    if (event instanceof KeyboardEvent && IGNORED_KEYS.includes(event.key)) return;
    change('on');
}
