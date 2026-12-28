import type {Translation} from '@i18n/translation.ts';
import {SettingValue} from '@settings/components/SettingValue.tsx';
import {sourceOriginLabel} from '@settings/utils/settingLabels.ts';
import {settingsClasses} from '@shared/styles/ts/settings/SettingsStyles.ts';
import type {SettingSource, SettingType} from '@shared/types/settings/index.ts';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';

/**
 * As fontes do ambiente de uma configuração, da que vale mais para a que
 * vale menos, com a que o ambiente usa marcada — a que volta a valer quando
 * o override sai.
 *
 * NOTA (dez/2026): criado com as configurações do owner.
 */
export function SettingSources({name, type, sources}: { name: string; type: SettingType; sources: SettingSource[] }): ReactElement {
    const {t}: Translation = useTranslation();

    if (sources.length === 0) return <p className={settingsClasses.muted}>{t('Not defined in the environment.')}</p>;

    return (
        <table className={settingsClasses.sources}>
            <thead className={settingsClasses.sourceHead}>
                <tr>
                    <th className={settingsClasses.sourceHeadCell}>{t('Source')}</th>
                    <th className={settingsClasses.sourceHeadCell}>{t('Value')}</th>
                    <th className={settingsClasses.sourceHeadCell}><span className="sr-only">{t('In use')}</span></th>
                </tr>
            </thead>
            <tbody>
                {sources.map((source: SettingSource): ReactElement => (
                    <tr key={source.origin}>
                        <td className={`${settingsClasses.sourceCell} whitespace-nowrap`}>{sourceOriginLabel(t, source.origin)}</td>
                        <td className={settingsClasses.sourceCell}><SettingValue name={name} type={type} value={source.value} fingerprint={source.fingerprint}/></td>
                        <td className={`${settingsClasses.sourceCell} ${settingsClasses.sourceActive}`}>{source.active ? t('In use') : ''}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
