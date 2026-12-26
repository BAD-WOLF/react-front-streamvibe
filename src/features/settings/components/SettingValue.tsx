import type {Translation} from '@i18n/translation.ts';
import {settingsClasses} from '@shared/styles/ts/settings/SettingsStyles.ts';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';

/**
 * Um valor como a API o mandou: o texto; "vazio"; num segredo, a impressão
 * digital (e, num DSN, o endereço sem a senha); value e fingerprint null =
 * a fonte não pôde ser lida (o cofre sem a chave, um override que não abre).
 *
 * NOTA (dez/2026): criado com as configurações do owner.
 */
export function SettingValue({value, fingerprint}: { value: string | null; fingerprint: string | null }): ReactElement {
    const {t}: Translation = useTranslation();
    const print: ReactElement | null = fingerprint !== null
        ? <span className={settingsClasses.muted}> · {t('fingerprint {{fingerprint}}', {fingerprint})}</span>
        : null;

    if (value === '') return <span className={settingsClasses.muted}>{t('(empty)')}</span>;
    if (value !== null) return <span className={settingsClasses.value}>{value}{print}</span>;
    if (fingerprint !== null) return <span className={settingsClasses.value}><span className={settingsClasses.muted}>{t('Hidden')}</span>{print}</span>;

    return <span className={settingsClasses.muted}>{t('Unreadable')}</span>;
}
