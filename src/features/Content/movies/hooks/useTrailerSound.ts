import {
    currentTrailerSound, subscribeTrailerSound, toggleTrailerSound, type TrailerSound
} from '@content/movies/utils/trailerSound.ts';
import {useSyncExternalStore} from 'react';

export type TrailerSoundState = {
    sound: TrailerSound;
    toggle: () => void;
};

/** O som dos trailers e o interruptor dele. */
export function useTrailerSound(): TrailerSoundState {
    return {sound: useSyncExternalStore(subscribeTrailerSound, currentTrailerSound), toggle: toggleTrailerSound};
}
