import {revokeUserSession, revokeUserSessions} from '@admin/services/adminUsers.service.ts';
import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {isApiError} from '@shared/api/ApiError.ts';
import {ErrorMessage} from '@shared/components/feedback/ErrorMessage.tsx';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {adminClasses} from '@shared/styles/ts/admin/AdminStyles.ts';
import type {RevokeUserSessionsResponse, UserDetailsResponse, UserSession} from '@shared/types/admin/index.ts';
import type {ApiResult} from '@shared/types/api/envelope.ts';
import {formatDateTime} from '@shared/utils/format.ts';
import {describeUserAgent} from '@shared/utils/userAgent.ts';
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
    const none: ReactElement = <span className={adminClasses.muted}>—</span>;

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
                <div className={adminClasses.tableWrapper}>
                    <table className={adminClasses.table}>
                        <thead className={adminClasses.tableHead}>
                            <tr>
                                <th className={adminClasses.tableHeadCell}>{t('Browser')}</th>
                                <th className={adminClasses.tableHeadCell}>{t('IP address')}</th>
                                <th className={adminClasses.tableHeadCell}>{t('Last use')}</th>
                                <th className={adminClasses.tableHeadCell}>{t('Logged in on')}</th>
                                <th className={adminClasses.tableHeadCell}>{t('Valid until')}</th>
                                {user.can_manage && <th className={adminClasses.tableHeadCell}><span className="sr-only">{t('Actions')}</span></th>}
                            </tr>
                        </thead>
                        <tbody>
                            {user.sessions.map((session: UserSession): ReactElement => (
                                <tr key={session.id}>
                                    <td className={adminClasses.tableCell} title={session.user_agent ?? undefined}>
                                        {session.user_agent !== null ? describeUserAgent(session.user_agent) : none}
                                    </td>
                                    <td className={adminClasses.tableCell}>{session.ip ?? none}</td>
                                    <td className={adminClasses.tableCell}>{formatDateTime(session.last_used_at, locale)}</td>
                                    <td className={adminClasses.tableCell}>{formatDateTime(session.created_at, locale)}</td>
                                    <td className={adminClasses.tableCell}>{formatDateTime(session.expires_at, locale)}</td>
                                    {user.can_manage && (
                                        <td className={adminClasses.tableCell}>
                                            <button type="button" className={adminClasses.tableAction} disabled={busy} onClick={(): void => void run((): Promise<string> => endOne(session))}>
                                                {t('End it')}
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
