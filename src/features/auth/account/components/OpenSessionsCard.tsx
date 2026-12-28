import {getOwnSessions, revokeOtherSessions, revokeOwnSession} from '@auth/account/services/account.service.ts';
import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {isApiError} from '@shared/api/ApiError.ts';
import {ErrorMessage} from '@shared/components/feedback/ErrorMessage.tsx';
import {Loader} from '@shared/components/feedback/Loader.tsx';
import {Toast} from '@shared/components/feedback/Toast.tsx';
import {SessionsTable} from '@shared/components/SessionsTable.tsx';
import {type AsyncState, useAsync} from '@shared/hooks/useAsync.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {type ToastState, useToast} from '@shared/hooks/useToast.ts';
import {accountClasses} from '@shared/styles/ts/account/AccountStyles.ts';
import type {OwnSessionsResponse, RevokeOtherSessionsResponse} from '@shared/types/account/index.ts';
import type {ApiResult} from '@shared/types/api/envelope.ts';
import type {UserSession} from '@shared/types/auth/index.ts';
import {LogOut} from 'lucide-react';
import {type Dispatch, type ReactElement, type SetStateAction, useState} from 'react';
import {useTranslation} from 'react-i18next';

/**
 * Onde a conta está aberta (GET /me/sessions): cada navegador em que a pessoa
 * entrou, com este marcado. Ela encerra um deles, ou todos os outros de uma vez;
 * vale na hora.
 *
 * NOTA (dez/2026): criado na segunda revisão da fase 2: só um admin via isso, e quem
 * esquecia a conta aberta num computador que não é seu só tinha a troca de senha.
 */
export default function OpenSessionsCard(): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const toast: ToastState = useToast();
    const open: AsyncState<OwnSessionsResponse> = useAsync<OwnSessionsResponse>(
        async (signal: AbortSignal): Promise<OwnSessionsResponse> => (await getOwnSessions(locale, signal)).data,
        locale,
    );
    const [busy, setBusy]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const [error, setError]: [unknown, Dispatch<SetStateAction<unknown>>] = useState<unknown>(null);
    const current: number | null = open.data?.current ?? null;
    const hasOthers: boolean = open.data?.sessions.some((session: UserSession): boolean => session.id !== current) ?? false;

    const run: (action: () => Promise<string>) => Promise<void> = async (action: () => Promise<string>): Promise<void> => {
        setBusy(true);
        setError(null);
        try {
            toast.show(await action());
            open.reload();
        } catch (caught: unknown) {
            if (isApiError(caught) && caught.status === 404) {
                toast.show(t('It was over already.'));
                open.reload();
            } else setError(caught);
        } finally {
            setBusy(false);
        }
    };

    const endOne: (session: UserSession) => Promise<string> = async (session: UserSession): Promise<string> => {
        await revokeOwnSession(locale, session.id);
        return t('The session is over.');
    };

    const endOthers: () => Promise<string> = async (): Promise<string> => {
        const {data}: ApiResult<RevokeOtherSessionsResponse> = await revokeOtherSessions(locale);
        return t('Sessions ended: {{count}}.', {count: data.revoked_sessions});
    };

    return (
        <section className={accountClasses.card}>
            <div className={accountClasses.cardHeader}>
                <div>
                    <h2 className={accountClasses.cardTitle}>{t('Open sessions')}</h2>
                    <p className={accountClasses.cardText}>{t('Each browser where your account is logged in. If you do not recognize one, end it and change your password.')}</p>
                </div>
                {hasOthers && (
                    <button type="button" className={accountClasses.secondaryButton} disabled={busy} onClick={(): void => void run(endOthers)}>
                        <LogOut className="w-4 h-4"/> {t('Leave the other browsers')}
                    </button>
                )}
            </div>

            {error !== null && <ErrorMessage error={error}/>}
            {open.error !== null && <ErrorMessage error={open.error} onRetry={open.reload}/>}
            {open.data === null && open.loading && <Loader/>}
            {open.data !== null && open.data.sessions.length === 0 && <p className={accountClasses.cardText}>{t('No open session.')}</p>}
            {open.data !== null && open.data.sessions.length > 0 && (
                <SessionsTable
                    sessions={open.data.sessions}
                    current={current}
                    busy={busy}
                    onEnd={(session: UserSession): void => void run((): Promise<string> => endOne(session))}
                />
            )}
            <Toast toast={toast}/>
        </section>
    );
}
