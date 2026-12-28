import {auditActionLabel} from '@admin/utils/auditLabels.ts';
import type {Translation} from '@i18n/translation.ts';
import {adminClasses} from '@shared/styles/ts/admin/AdminStyles.ts';
import {AUDIT_ACTIONS, type AuditAction, type AuditLogFilters, isAuditAction} from '@shared/types/admin/index.ts';
import {type ChangeEvent, type Dispatch, type FormEvent, type ReactElement, type SetStateAction, useState} from 'react';
import {useTranslation} from 'react-i18next';

const ALL: string = 'all';

/** Um id que cabe na URL (o resto é busca pelo email). */
const ACCOUNT_ID: RegExp = /^[1-9]\d{0,8}$/;

/**
 * Os filtros do log de auditoria: a conta (ao enviar), pelo id ou por um trecho do
 * email, e a ação (na hora, junto com a conta que já estiver digitada). Uma conta
 * entra pelo que foi feito nela e pelo que ela fez. Quem usa remonta o componente
 * quando a URL muda (key).
 *
 * NOTA (nov/2026): criado com a administração de contas.
 *
 * NOTA (dez/2026): trocar a ação apagava a conta que ainda não tinha sido enviada.
 */
export function AuditLogFilterForm({filters, onChange}: { filters: AuditLogFilters; onChange: (filters: AuditLogFilters) => void }): ReactElement {
    const {t}: Translation = useTranslation();
    const [account, setAccount]: [string, Dispatch<SetStateAction<string>>] = useState<string>(filters.user_id !== undefined ? String(filters.user_id) : filters.search ?? '');

    const apply: (changed?: AuditLogFilters) => void = (changed: AuditLogFilters = {}): void => {
        const wanted: string = account.trim();
        const isId: boolean = ACCOUNT_ID.test(wanted);
        onChange({...filters, user_id: isId ? Number(wanted) : undefined, search: !isId && wanted !== '' ? wanted : undefined, ...changed});
    };
    const submit: (event: FormEvent<HTMLFormElement>) => void = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        apply();
    };
    const changeAction: (event: ChangeEvent<HTMLSelectElement>) => void = (event: ChangeEvent<HTMLSelectElement>): void => {
        const value: string = event.target.value;
        apply({action: isAuditAction(value) ? value : undefined});
    };

    return (
        <form className={adminClasses.filtersShort} onSubmit={submit} role="search">
            <label className={adminClasses.field}>
                <span className={adminClasses.label}>{t('Email or id')}</span>
                <input
                    className={adminClasses.input}
                    type="search"
                    value={account}
                    maxLength={180}
                    placeholder={t('Of the affected account, or of who did it')}
                    onChange={(event: ChangeEvent<HTMLInputElement>): void => setAccount(event.target.value)}
                />
            </label>
            <label className={adminClasses.field}>
                <span className={adminClasses.label}>{t('Action')}</span>
                <select className={adminClasses.input} value={filters.action ?? ALL} onChange={changeAction}>
                    <option value={ALL}>{t('All actions')}</option>
                    {AUDIT_ACTIONS.map((action: AuditAction): ReactElement => <option key={action} value={action}>{auditActionLabel(t, action)}</option>)}
                </select>
            </label>
            <button type="submit" className={adminClasses.button}>{t('Apply')}</button>
        </form>
    );
}
