/**
 * Os erros que ninguém esperava (um componente que quebrou, uma promessa que
 * falhou sozinha) vão para o Sentry do owner (FRONT_SENTRY_DSN, no painel de
 * configurações). Sem o endereço dele, não vão para lugar nenhum, e o Sentry
 * nem é baixado.
 *
 * Um erro que a API responde não passa por aqui: a tela o mostra, e quem o
 * registra é ela.
 *
 * NOTA (dez/2026): criado com a tela de erro.
 */
export type ErrorReport = {
    error: unknown;
    /** Os componentes em que o erro aconteceu; null fora do React. */
    componentStack: string | null;
};

/** Quantos erros esperam o Sentry chegar: um que se repete não enche a memória. */
const MAX_WAITING: number = 10;

let send: ((report: ErrorReport) => void) | null = null;
let waiting: ErrorReport[] = [];

export function reportError(error: unknown, componentStack: string | null = null): void {
    if (send !== null) send({error, componentStack});
    else if (waiting.length < MAX_WAITING) waiting.push({error, componentStack});
}

const onError: (event: ErrorEvent) => void = (event: ErrorEvent): void => reportError(event.error ?? event.message);
const onRejection: (event: PromiseRejectionEvent) => void = (event: PromiseRejectionEvent): void => reportError(event.reason);

/** Guarda desde já os erros de fora do React, até o startErrorReports dizer para onde vão. */
export function holdErrorReports(): void {
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
}

/** Baixa o Sentry e manda os erros guardados; daí em diante, ele mesmo escuta os de fora do React. */
export async function startErrorReports(dsn: string | null): Promise<void> {
    if (dsn !== null) {
        try {
            send = (await import('@shared/errors/sentry.ts')).startSentry(dsn);
        } catch {
            // sem rede, ou um bloqueador de anúncios: a página segue sem os relatórios
        }
    }
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onRejection);

    waiting.forEach((report: ErrorReport): void => send?.(report));
    waiting = [];
    send ??= (): void => undefined;
}
