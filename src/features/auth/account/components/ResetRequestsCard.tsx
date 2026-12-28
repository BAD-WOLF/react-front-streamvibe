import {getUserResetRequests} from '@auth/repassword/services/repassword.service.ts';
import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {ErrorMessage} from '@shared/components/feedback/ErrorMessage.tsx';
import {Loader} from '@shared/components/feedback/Loader.tsx';
import {type AsyncState, useAsync} from '@shared/hooks/useAsync.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {accountClasses} from '@shared/styles/ts/account/AccountStyles.ts';
import type {ResetRequestSummary, UserResetRequestsResponse} from '@shared/types/auth/index.ts';
import {formatDateTime} from '@shared/utils/format.ts';
import {RotateCw} from 'lucide-react';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';

/**
 * Os pedidos de troca de senha da conta que ainda valem
 * (GET /reset-password/requests/{userId}, 🔒).
 *
 * NOTA (nov/2026): o id da conta (`accountId`) vem do GET /me; null enquanto ele não
 * responde.
 *
 * NOTA (dez/2026): mostra direto os da própria pessoa. Antes pedia o id de uma conta e
 * um clique, até para quem só pode ver a sua; os das outras contas estão no detalhe de
 * cada uma, na administração.
 */
export default function ResetRequestsCard({accountId}: { accountId: number | null }): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const requests: AsyncState<UserResetRequestsResponse> = useAsync<UserResetRequestsResponse>(
        async (signal: AbortSignal): Promise<UserResetRequestsResponse> => (await getUserResetRequests(locale, accountId ?? 0, signal)).data,
        accountId === null ? null : `${locale}:${accountId}`,
    );

    return (
        <section className={accountClasses.card}>
            <div className={accountClasses.cardHeader}>
                <div>
                    <h2 className={accountClasses.cardTitle}>{t('Active password reset requests')}</h2>
                    <p className={accountClasses.cardText}>{t('The links to change your password that still work. If you did not ask for one, someone typed your email: without the link, nothing changes.')}</p>
                </div>
                <button type="button" className={accountClasses.secondaryButton} disabled={accountId === null || requests.loading} onClick={requests.reload}>
                    <RotateCw className="w-4 h-4" aria-hidden="true"/> {t('Refresh now')}
                </button>
            </div>

            {requests.error !== null && <ErrorMessage error={requests.error} onRetry={requests.reload}/>}
            {requests.data === null && requests.loading && <Loader/>}
            {requests.data !== null && requests.data.active_requests.length === 0 && <p className={accountClasses.cardText}>{t('No active request.')}</p>}
            {requests.data !== null && requests.data.active_requests.length > 0 && (
                <table className={accountClasses.table}>
                    <thead className={accountClasses.tableHead}>
                        <tr>
                            <th>{t('Requested at')}</th>
                            <th>{t('Expires at')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {requests.data.active_requests.map((request: ResetRequestSummary): ReactElement => (
                            <tr key={request.id}>
                                <td className={accountClasses.tableCell}>{formatDateTime(request.created_at, locale)}</td>
                                <td className={accountClasses.tableCell}>{formatDateTime(request.expires_at, locale)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </section>
    );
}
