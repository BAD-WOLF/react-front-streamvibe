import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {sessionsTableClasses} from '@shared/styles/ts/shared/SessionsTableStyles.ts';
import type {UserSession} from '@shared/types/auth/index.ts';
import {formatDateTime} from '@shared/utils/format.ts';
import {describeUserAgent} from '@shared/utils/userAgent.ts';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';

type SessionsTableProps = {
    sessions: readonly UserSession[];
    /** A deste navegador: vem marcada e sem o botão, porque encerrá-la é sair. */
    current?: number | null;
    busy: boolean;
    /** null: só mostra. */
    onEnd: ((session: UserSession) => void) | null;
};

/**
 * Cada navegador em que uma conta está aberta: a tabela do detalhe da conta
 * (administração) e a de "Minha conta".
 *
 * NOTA (dez/2026): saiu do UserSessions da administração quando a própria pessoa
 * passou a ver as sessões dela.
 */
export function SessionsTable({sessions, current = null, busy, onEnd}: SessionsTableProps): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const none: ReactElement = <span className={sessionsTableClasses.muted}>—</span>;

    return (
        <div className={sessionsTableClasses.wrapper}>
            <table className={sessionsTableClasses.table}>
                <thead className={sessionsTableClasses.head}>
                    <tr>
                        <th className={sessionsTableClasses.headCell}>{t('Browser')}</th>
                        <th className={sessionsTableClasses.headCell}>{t('IP address')}</th>
                        <th className={sessionsTableClasses.headCell}>{t('Last use')}</th>
                        <th className={sessionsTableClasses.headCell}>{t('Logged in on')}</th>
                        <th className={sessionsTableClasses.headCell}>{t('Valid until')}</th>
                        {onEnd !== null && <th className={sessionsTableClasses.headCell}><span className="sr-only">{t('Actions')}</span></th>}
                    </tr>
                </thead>
                <tbody>
                    {sessions.map((session: UserSession): ReactElement => (
                        <tr key={session.id}>
                            <td className={sessionsTableClasses.cell} title={session.user_agent ?? undefined}>
                                {session.user_agent !== null ? describeUserAgent(session.user_agent) : none}
                            </td>
                            <td className={sessionsTableClasses.cell}>{session.ip ?? none}</td>
                            <td className={sessionsTableClasses.cell}>{formatDateTime(session.last_used_at, locale)}</td>
                            <td className={sessionsTableClasses.cell}>{formatDateTime(session.created_at, locale)}</td>
                            <td className={sessionsTableClasses.cell}>{formatDateTime(session.expires_at, locale)}</td>
                            {onEnd !== null && (
                                <td className={sessionsTableClasses.cell}>
                                    {session.id === current ? (
                                        <span className={sessionsTableClasses.current}>{t('This browser')}</span>
                                    ) : (
                                        <button type="button" className={sessionsTableClasses.action} disabled={busy} onClick={(): void => onEnd(session)}>
                                            {t('End it')}
                                        </button>
                                    )}
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
