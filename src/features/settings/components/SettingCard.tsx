import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {SettingEditor} from '@settings/components/SettingEditor.tsx';
import {SettingSources} from '@settings/components/SettingSources.tsx';
import {SettingValue} from '@settings/components/SettingValue.tsx';
import {settingDescription, sourceOriginLabel} from '@settings/utils/settingLabels.ts';
import {Notice} from '@shared/components/feedback/Notice.tsx';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {settingsClasses} from '@shared/styles/ts/settings/SettingsStyles.ts';
import type {Setting, SettingSource} from '@shared/types/settings/index.ts';
import {formatDateTime} from '@shared/utils/format.ts';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';

/**
 * Uma configuração: o que ela faz, o valor que vale agora (e de onde ele
 * vem), as fontes do ambiente e — quando o owner pode sobrescrevê-la — o
 * campo do override.
 *
 * NOTA (dez/2026): criado com as configurações do owner.
 */
export function SettingCard({setting, onChanged}: { setting: Setting; onChanged: (message: string) => void }): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const override: Setting['override'] = setting.override;
    const active: SettingSource | undefined = setting.sources.find((source: SettingSource): boolean => source.active);
    const description: string = settingDescription(t, setting.name);

    const effect: () => ReactElement = (): ReactElement => {
        if (override !== null && override.readable) {
            const who: string = override.updated_by ?? t('the console (server)');
            const date: string = formatDateTime(override.updated_at, locale) ?? override.updated_at;

            return (
                <>
                    <SettingValue value={override.value} fingerprint={override.fingerprint}/>
                    <p className={settingsClasses.hint}>{t('Saved in this panel on {{date}} by {{who}}.', {date, who})}</p>
                </>
            );
        }
        if (active !== undefined) {
            return (
                <>
                    <SettingValue value={active.value} fingerprint={active.fingerprint}/>
                    <p className={settingsClasses.hint}>{t('From: {{origin}}', {origin: sourceOriginLabel(t, active.origin)})}</p>
                </>
            );
        }
        return <span className={settingsClasses.muted}>{t('Not defined in the environment.')}</span>;
    };

    return (
        <article className={settingsClasses.card}>
            <div className={settingsClasses.cardHeader}>
                <h3 className={settingsClasses.name}>{setting.name}</h3>
                <div className={settingsClasses.flags}>
                    {setting.secret && <span className={`${settingsClasses.flag} ${settingsClasses.flagTones.secret}`}>{t('Secret')}</span>}
                    {!setting.overridable && <span className={`${settingsClasses.flag} ${settingsClasses.flagTones.readOnly}`}>{t('Only on the server')}</span>}
                    {override !== null && (override.readable
                        ? <span className={`${settingsClasses.flag} ${settingsClasses.flagTones.overridden}`}>{t('Overridden in this panel')}</span>
                        : <span className={`${settingsClasses.flag} ${settingsClasses.flagTones.warning}`}>{t('Override no longer opens')}</span>)}
                </div>
            </div>
            {description !== '' && <p className={settingsClasses.description}>{description}</p>}

            <div className={settingsClasses.effective}>
                <span className={`${settingsClasses.label} block`}>{t('In effect')}</span>
                {effect()}
            </div>

            {override !== null && !override.readable && (
                <Notice tone="warning">
                    {t('The value saved in this panel no longer opens (the APP_SECRET changed), so the environment counts. Save it again or remove it.')}
                </Notice>
            )}

            <div className="space-y-1">
                <span className={`${settingsClasses.label} block`}>{t('Sources of the environment')}</span>
                <SettingSources sources={setting.sources}/>
            </div>

            {setting.overridable
                ? <SettingEditor key={`${setting.name}|${override?.updated_at ?? ''}`} setting={setting} onChanged={onChanged}/>
                : <p className={settingsClasses.hint}>{t('Changed only on the server: the .env files, the vault or the variables of the server.')}</p>}
        </article>
    );
}
