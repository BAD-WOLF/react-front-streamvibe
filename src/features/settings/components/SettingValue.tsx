import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {settingChoiceLabel} from '@settings/utils/settingLabels.ts';
import {isListType, splitList} from '@settings/utils/settingLists.ts';
import {isOn} from '@settings/utils/settingSwitch.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {listInputClasses} from '@shared/styles/ts/shared/ListInputStyles.ts';
import {settingsClasses} from '@shared/styles/ts/settings/SettingsStyles.ts';
import {SettingType} from '@shared/types/settings/index.ts';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';

/**
 * Um valor como a API o mandou: o texto; o nome da opção escolhida; uma
 * etiqueta por item, nas listas; "vazio"; num segredo, a impressão digital (e,
 * num DSN, o endereço sem a senha); value e fingerprint null = a fonte não pôde
 * ser lida (o cofre sem a chave, um override que não abre).
 *
 * NOTA (dez/2026): criado com as configurações do owner; as etiquetas vieram
 * com a tela nova.
 */
export function SettingValue({name, type, value, fingerprint}: {
    name: string;
    type: SettingType;
    value: string | null;
    fingerprint: string | null;
}): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const print: ReactElement | null = fingerprint !== null
        ? <span className={settingsClasses.muted}> · {t('fingerprint {{fingerprint}}', {fingerprint})}</span>
        : null;

    if (value === '') return <span className={settingsClasses.muted}>{t('(empty)')}</span>;
    if (value !== null && type === SettingType.Boolean) return <span>{isOn(value) ? t('On (true)') : t('Off (false)')}</span>;
    if (value !== null && type === SettingType.Choice) return <span className={settingsClasses.value}>{settingChoiceLabel(t, locale, name, value)}</span>;
    if (value !== null && isListType(type)) {
        return (
            <span className={settingsClasses.values}>
                {splitList(value).map((item: string): ReactElement => <span key={item} className={listInputClasses.readChip}>{item}</span>)}
            </span>
        );
    }
    if (value !== null) return <span className={settingsClasses.value}>{value}{print}</span>;
    if (fingerprint !== null) return <span className={settingsClasses.value}><span className={settingsClasses.muted}>{t('Hidden')}</span>{print}</span>;

    return <span className={settingsClasses.muted}>{t('Unreadable')}</span>;
}
