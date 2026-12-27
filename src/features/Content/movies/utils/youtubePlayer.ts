// NOTA (dez/2026): a conversa com o player do YouTube, por postMessage. O script
// oficial (iframe_api) não entra: a CSP só aceita script do próprio site. As
// mensagens são as mesmas que ele troca com o iframe (enablejsapi=1), com o
// mesmo `channel` e a mesma conferência de origem.

/** Identifica a conversa; o player devolve nas respostas. */
const CONVERSATION: { readonly id: string; readonly channel: string } = {id: 'trailer', channel: 'widget'};

/** Os playerState que interessam aqui. */
export const PLAYING: number = 1;
export const BUFFERING: number = 3;

export type PlayerCommand = 'playVideo' | 'pauseVideo' | 'mute' | 'unMute';

export type PlayerMessage = {
    event: string;
    /** o playerState, quando a mensagem traz um */
    state: number | null;
};

const EVENTS: readonly string[] = ['onStateChange', 'onError', 'onAutoplayBlocked'];

/** Começa a conversa. O player só responde depois de abrir: repita até a primeira resposta. */
export function greetPlayer(frame: HTMLIFrameElement): void {
    post(frame, {event: 'listening'});
}

/** Pede os avisos de estado, erro e som bloqueado. Só com o player pronto (onReady). */
export function subscribeToPlayer(frame: HTMLIFrameElement): void {
    for (const name of EVENTS) post(frame, {event: 'command', func: 'addEventListener', args: [name]});
}

export function sendToPlayer(frame: HTMLIFrameElement, command: PlayerCommand): void {
    post(frame, {event: 'command', func: command, args: []});
}

/** A mensagem, se veio mesmo deste player; null para qualquer outra. */
export function readPlayerMessage(message: MessageEvent<unknown>, frame: HTMLIFrameElement): PlayerMessage | null {
    if (message.source !== frame.contentWindow || message.origin !== originOf(frame) || typeof message.data !== 'string') return null;
    const data: Record<string, unknown> = asObject(parse(message.data));
    const event: unknown = data['event'];
    if (typeof event !== 'string') return null;
    const info: unknown = data['info'];
    const state: unknown = event === 'onStateChange' ? info : asObject(info)['playerState'];

    return {event, state: typeof state === 'number' ? state : null};
}

function post(frame: HTMLIFrameElement, message: Record<string, unknown>): void {
    frame.contentWindow?.postMessage(JSON.stringify({...message, ...CONVERSATION}), originOf(frame));
}

function originOf(frame: HTMLIFrameElement): string {
    return new URL(frame.src).origin;
}

function parse(text: string): unknown {
    try {
        return JSON.parse(text);
    } catch {
        return null;
    }
}

/** O valor como objeto; vazio, se não for um. */
function asObject(value: unknown): Record<string, unknown> {
    return typeof value === 'object' && value !== null ? {...value} : {};
}
