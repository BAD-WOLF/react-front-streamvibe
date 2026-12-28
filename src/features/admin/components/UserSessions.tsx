import {revokeUserSession, revokeUserSessions} from '@admin/services/adminUsers.service.ts';
import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {isApiError} from '@shared/api/ApiError.ts';
import {ErrorMessage} from '@shared/components/feedback/ErrorMessage.tsx';
import {SessionsTable} from '@shared/components/SessionsTable.tsx';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {adminClasses} from '@shared/styles/ts/admin/AdminStyles.ts';
import type {RevokeUserSessionsResponse, UserDetailsResponse} from '@shared/types/admin/index.ts';
import type {ApiResult} from '@shared/types/api/envelope.ts';
import type {UserSession} from '@shared/types/auth/index.ts';
import {LogOut} from 'lucide-react';
import {type Dispatch, type ReactElement, type SetStateAction, useState} from 'react';
import {useTranslation} from 'react-i18next';

/**
 * As sessões abertas de uma conta: cada navegador em que a pessoa entrou, de
 * onde e quando. Quem administra a conta encerra uma ou todas; vale na hora.
 *
 * Depois de encerrar, `onChanged` recebe a mensagem (quem usa recarrega o
 * detalhe). Se a sessão acabou antes do clique (404), dá no mesmo.
 *
 * NOTA (dez/2026): criado na revisão da fase 2; antes o detalhe só tinha a
 * contagem.
 */
export function UserSessions({user, onChanged}: { user: UserDetailsResponse; onChanged: (message: string) => void }): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const [busy, setBusy]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const [error, setError]: [unknown, Dispatch<SetStateAction<unknown>>] = useState<unknown>(null);

    const run: (action: () => Promise<string>) => Promise<void> = async (action: () => Promise<string>): Promise<void> => {
        setBusy(true);
        setError(null);
        try {
            onChanged(await action());
        } catch (caught: unknown) {
            if (isApiError(caught) && caught.status === 404) onChanged(t('It was over already.'));
            else setError(caught);
        } finally {
            setBusy(false);
        }
    };

    const endOne: (session: UserSession) => Promise<string> = async (session: UserSession): Promise<string> => {
        await revokeUserSession(locale, user.id, session.id);
        return t('The session is over.');
    };

    const endAll: () => Promise<string> = async (): Promise<string> => {
        const {data}: ApiResult<RevokeUserSessionsResponse> = await revokeUserSessions(locale, user.id);
        return t('Sessions ended: {{count}}.', {count: data.revoked_sessions});
    };

    return (
        <section className={adminClasses.card}>
            <div className={adminClasses.header}>
                <div>
                    <h2 className={adminClasses.cardTitle}>{t('Open sessions')}</h2>
                    <p className={adminClasses.cardText}>{t('Each browser where the account is logged in. Ending a session logs that browser out at once.')}</p>
                </div>
                {user.can_manage && user.sessions !== null && user.sessions.length > 0 && (
                    <button type="button" className={adminClasses.secondaryButton} disabled={busy} onClick={(): void => void run(endAll)}>
                        <LogOut className="w-4 h-4"/> {t('End all sessions')}
                    </button>
                )}
            </div>

            {error !== null && <ErrorMessage error={error}/>}

            {user.sessions === null && <p className={adminClasses.cardText}>{t('Only who can manage this account sees its sessions.')}</p>}
            {user.sessions !== null && user.sessions.length === 0 && <p className={adminClasses.cardText}>{t('No open session.')}</p>}
            {user.sessions !== null && user.sessions.length > 0 && (
                <SessionsTable
                    sessions={user.sessions}
                    busy={busy}
                    onEnd={user.can_manage ? (session: UserSession): void => void run((): Promise<string> => endOne(session)) : null}
                />
            )}
        </section>
    );
}
