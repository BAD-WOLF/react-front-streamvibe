import {type Breadcrumb, captureException, type ErrorEvent, init} from '@sentry/browser';
import type {ErrorReport} from '@shared/errors/errorReports.ts';
import {hideSecrets} from '@shared/errors/hideSecrets.ts';

/**
 * O que o Sentry faz por padrão e aqui não faz: copiar o que foi escrito no
 * console, e avisar de cada visita (BrowserSession), com ou sem erro.
 */
const LEFT_OUT: readonly string[] = ['Console', 'BrowserSession'];

/**
 * Liga o Sentry e devolve como mandar um erro a ele.
 *
 * NOTA (dez/2026): só os erros, sem nada sobre a pessoa. Desde a versão 11, o
 * Sentry coleta por padrão cookies, cabeçalhos, corpos e parâmetros: tudo isso
 * fica desligado, e o que sobra passa pelo hideSecrets.
 *
 * Num arquivo próprio: quem não tem o FRONT_SENTRY_DSN não o baixa.
 */
export function startSentry(dsn: string): (report: ErrorReport) => void {
    init({
        dsn,
        environment: import.meta.env.MODE,
        dataCollection: {
            userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false, stackFrameVariables: false,
        },
        integrations: withoutTheLeftOut,
        beforeBreadcrumb: (breadcrumb: Breadcrumb): Breadcrumb => withoutSecrets(breadcrumb),
        beforeSend: (event: ErrorEvent): ErrorEvent => withoutSecrets(event),
    });

    return ({error, componentStack}: ErrorReport): void => {
        captureException(error, componentStack === null ? undefined : {contexts: {react: {componentStack}}});
    };
}

function withoutTheLeftOut<T extends { name: string }>(integrations: T[]): T[] {
    return integrations.filter(({name}: T): boolean => !LEFT_OUT.includes(name));
}

/** Uma cópia com cada texto de dentro passado pelo hideSecrets. */
function withoutSecrets<T>(sent: T): T {
    return JSON.parse(JSON.stringify(sent, (_key: string, value: unknown): unknown => (typeof value === 'string' ? hideSecrets(value) : value))) as T;
}
