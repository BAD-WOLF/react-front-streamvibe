import {getUsersOverview} from '@admin/services/adminUsers.service.ts';
import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import type {Role} from '@shared/auth/roles.ts';
import {ErrorMessage} from '@shared/components/feedback/ErrorMessage.tsx';
import {Loader} from '@shared/components/feedback/Loader.tsx';
import {RoleBadge} from '@shared/components/RoleBadge.tsx';
import {type AsyncState, useAsync} from '@shared/hooks/useAsync.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {paths} from '@shared/routing/paths.ts';
import {adminClasses} from '@shared/styles/ts/admin/AdminStyles.ts';
import type {UsersOverviewResponse} from '@shared/types/admin/index.ts';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router-dom';

/** Um número do resumo; com `to`, ele leva à lista filtrada. */
function Stat({label, value, hint, to}: { label: string; value: number; hint?: string; to?: string }): ReactElement {
    const content: ReactElement = (
        <>
            <span className={adminClasses.statValue}>{value}</span>
            <span className={adminClasses.statLabel}>{label}</span>
            {hint !== undefined && <span className={adminClasses.statHint}>{hint}</span>}
        </>
    );

    return to !== undefined
        ? <Link className={`${adminClasses.stat} ${adminClasses.statLink}`} to={to}>{content}</Link>
        : <div className={adminClasses.stat}>{content}</div>;
}

/**
 * O resumo das contas (GET /admin/users/overview): quantas há, em que estado
 * e com que papel, as novas, as que entraram há pouco e as sessões abertas.
 *
 * NOTA (dez/2026): criado na revisão da fase 2.
 */
export function UsersOverview(): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const overview: AsyncState<UsersOverviewResponse> = useAsync<UsersOverviewResponse>(
        async (signal: AbortSignal): Promise<UsersOverviewResponse> => (await getUsersOverview(locale, signal)).data,
        locale,
    );

    if (overview.error !== null) return <ErrorMessage error={overview.error} onRetry={overview.reload}/>;
    if (overview.data === null) return <section className={adminClasses.card}><Loader/></section>;

    const {total, verified, blocked, active_sessions, created, logged_in, roles}: UsersOverviewResponse = overview.data;

    return (
        <section className={adminClasses.card} aria-label={t('Summary of the accounts')}>
            <div className={adminClasses.stats}>
                <Stat label={t('Total of accounts')} value={total} to={paths.adminUsers(locale)}/>
                <Stat label={t('With the email confirmed')} value={verified} to={paths.adminUsers(locale, {verified: true})}/>
                <Stat label={t('Without confirming the email')} value={total - verified} to={paths.adminUsers(locale, {verified: false})}/>
                <Stat label={t('Locked out by an admin')} value={blocked} to={paths.adminUsers(locale, {blocked: true})}/>
                <Stat label={t('Created in 7 days')} value={created.last_7_days} hint={t('{{count}} in 30 days', {count: created.last_30_days})}/>
                <Stat label={t('Logged in within 7 days')} value={logged_in.last_7_days} hint={t('{{count}} in 30 days', {count: logged_in.last_30_days})}/>
                <Stat label={t('Open sessions')} value={active_sessions}/>
            </div>
            <div className={adminClasses.roleTotals}>
                {roles.map(({role, total: accounts}: { role: Role; total: number }): ReactElement => (
                    <Link key={role} className={adminClasses.roleTotal} to={paths.adminUsers(locale, {role})}><RoleBadge role={role}/> {accounts}</Link>
                ))}
            </div>
        </section>
    );
}
