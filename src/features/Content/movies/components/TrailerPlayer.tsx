import {useTrailerSound} from '@content/movies/hooks/useTrailerSound.ts';
import {currentTrailerSound, hasInteracted, type TrailerSound, trailerSoundBlocked} from '@content/movies/utils/trailerSound.ts';
import {previewUrl} from '@content/movies/utils/youtube.ts';
import {
    BUFFERING, greetPlayer, type PlayerCommand, type PlayerMessage, PLAYING, readPlayerMessage, sendToPlayer, subscribeToPlayer
} from '@content/movies/utils/youtubePlayer.ts';
import type {MovieVideo} from '@shared/types/movie/index.ts';
import {type Dispatch, type ReactElement, type RefObject, type SetStateAction, useEffect, useRef, useState} from 'react';

/** Quanto esperar o vídeo começar antes de cada nova tentativa. */
const RETRY_DELAYS: readonly number[] = [1500, 3000, 4000];
const GREETING_INTERVAL: number = 250;
/** Um player que não responde: mostra assim mesmo, em vez de deixar só o som. */
const SILENCE_LIMIT: number = 5000;

type TrailerCallbacks = {
    /** true quando o vídeo aparece, false quando some */
    onShowing: (showing: boolean) => void;
    /** não toca: o dono não deixa incorporar, saiu do ar... */
    onFailed: () => void;
};

type TrailerPlayerProps = TrailerCallbacks & {
    video: MovieVideo;
    /** false: pausa (fora da tela, ou outro trailer com a vez) */
    playing: boolean;
    className: string;
};

/**
 * O trailer que toca sozinho, sem controles: o do banner e o dos cards. Só
 * aparece quando o vídeo está mesmo rodando; até lá se vê a imagem atrás dele.
 *
 * NOTA (dez/2026): começa com som (utils/trailerSound.ts). Um comando mandado
 * antes de o player ficar pronto se perde, e a pausa era um deles: quem saía do
 * banner nessa hora deixava o trailer tocando. Agora, se é para parar e o player
 * não está pronto (ou nunca respondeu), o iframe sai da página.
 */
export function TrailerPlayer({playing, ...trailer}: TrailerPlayerProps): ReactElement | null {
    const [ready, setReady]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);

    return playing || ready ? <TrailerFrame {...trailer} playing={playing} ready={ready} onReady={setReady}/> : null;
}

function TrailerFrame({video, playing, ready, className, onReady, onShowing, onFailed}: TrailerPlayerProps & {
    ready: boolean;
    onReady: (ready: boolean) => void;
}): ReactElement {
    const {sound}: { sound: TrailerSound } = useTrailerSound();
    const frameRef: RefObject<HTMLIFrameElement | null> = useRef<HTMLIFrameElement>(null);
    // O endereço não muda com o som: trocá-lo recarregaria o vídeo.
    const [src]: [string, unknown] = useState<string>((): string => previewUrl(video, currentTrailerSound() === 'on'));
    const [loaded, setLoaded]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const [heard, setHeard]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const [state, setState]: [number | null, Dispatch<SetStateAction<number | null>>] = useState<number | null>(null);
    const [shown, setShown]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const [retries, setRetries]: [number, Dispatch<SetStateAction<number>>] = useState<number>(0);
    const showing: boolean = shown && playing;

    const callbacksRef: RefObject<TrailerCallbacks> = useRef<TrailerCallbacks>({onShowing, onFailed});
    useEffect((): void => {
        callbacksRef.current = {onShowing, onFailed};
    });

    useEffect((): (() => void) => {
        const onMessage: (event: MessageEvent<unknown>) => void = (event: MessageEvent<unknown>): void => {
            const message: PlayerMessage | null = frameRef.current === null ? null : readPlayerMessage(event, frameRef.current);
            if (message === null) return;
            setHeard(true);
            if (message.event === 'onReady') onReady(true);
            if (message.event === 'onError') callbacksRef.current.onFailed();
            if (message.event === 'onAutoplayBlocked' && currentTrailerSound() === 'on') playWithoutSound(frameRef);
            if (message.state === null) return;
            setState(message.state);
            if (message.state !== BUFFERING) setShown(message.state === PLAYING);
            if (message.state === PLAYING) setRetries(0);
        };
        window.addEventListener('message', onMessage);

        return (): void => {
            window.removeEventListener('message', onMessage);
            onReady(false);
        };
    }, [onReady]);

    const greeting: boolean = loaded && !heard;
    useEffect((): (() => void) | undefined => {
        if (!greeting) return undefined;
        const interval: ReturnType<typeof setInterval> = setInterval((): void => {
            if (frameRef.current !== null) greetPlayer(frameRef.current);
        }, GREETING_INTERVAL);

        return (): void => clearInterval(interval);
    }, [greeting]);

    // Na ordem: os avisos, o som e só então tocar.
    useEffect((): void => {
        if (ready && frameRef.current !== null) subscribeToPlayer(frameRef.current);
    }, [ready]);

    // Ao que não responde também se manda: pode ser que ele ouça.
    const reachable: boolean = ready || shown;
    useEffect((): void => {
        if (reachable) send(frameRef, sound === 'on' ? 'unMute' : 'mute');
    }, [reachable, sound]);

    useEffect((): void => {
        if (ready) send(frameRef, playing ? 'playVideo' : 'pauseVideo');
    }, [ready, playing]);

    useEffect((): (() => void) | undefined => {
        if (!showing) return undefined;
        callbacksRef.current.onShowing(true);

        return (): void => callbacksRef.current.onShowing(false);
    }, [showing]);

    // Era para estar tocando e não está: tenta de novo e, no fim, desiste.
    const stuck: boolean = ready && playing && state !== null && state !== PLAYING && state !== BUFFERING;
    useEffect((): (() => void) | undefined => {
        if (!stuck) return undefined;
        const timeout: ReturnType<typeof setTimeout> = setTimeout((): void => {
            if (retries === RETRY_DELAYS.length - 1) {
                callbacksRef.current.onFailed();
                return;
            }
            if (currentTrailerSound() === 'on' && !hasInteracted()) playWithoutSound(frameRef);
            else send(frameRef, 'playVideo');
            setRetries(retries + 1);
        }, RETRY_DELAYS[retries]);

        return (): void => clearTimeout(timeout);
    }, [stuck, retries]);

    const unanswered: boolean = loaded && state === null;
    useEffect((): (() => void) | undefined => {
        if (!unanswered) return undefined;
        const timeout: ReturnType<typeof setTimeout> = setTimeout((): void => {
            setShown(true);
            if (currentTrailerSound() === 'on' && !hasInteracted()) playWithoutSound(frameRef);
        }, SILENCE_LIMIT);

        return (): void => clearTimeout(timeout);
    }, [unanswered]);

    return (
        <iframe
            ref={frameRef}
            className={className}
            style={{opacity: showing ? 1 : 0}}
            src={src}
            title={video.name}
            allow="autoplay; encrypted-media"
            tabIndex={-1}
            onLoad={(): void => setLoaded(true)}
        />
    );
}

function send(frameRef: RefObject<HTMLIFrameElement | null>, command: PlayerCommand): void {
    if (frameRef.current !== null) sendToPlayer(frameRef.current, command);
}

/** O navegador recusou o som: toca mudo, que ele costuma deixar. */
function playWithoutSound(frameRef: RefObject<HTMLIFrameElement | null>): void {
    trailerSoundBlocked();
    send(frameRef, 'mute');
    send(frameRef, 'playVideo');
}
