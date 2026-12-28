import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {SettingEditor} from '@settings/components/SettingEditor.tsx';
import {SettingSources} from '@settings/components/SettingSources.tsx';
import {SettingValue} from '@settings/components/SettingValue.tsx';
import {settingChoiceLabel, settingDescription, settingTitle, sourceOriginLabel} from '@settings/utils/settingLabels.ts';
import {isListType, splitList} from '@settings/utils/settingLists.ts';
import {isOn} from '@settings/utils/settingSwitch.ts';
import {currentApiBaseUrl, resolveApiUrl} from '@shared/api/apiConfig.ts';
import {Notice} from '@shared/components/feedback/Notice.tsx';
import {unansweredApiUrl} from '@shared/config/runtimeConfig.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {settingsClasses} from '@shared/styles/ts/settings/SettingsStyles.ts';
import {type Setting, type SettingSource, SettingType} from '@shared/types/settings/index.ts';
import {formatDateTime} from '@shared/utils/format.ts';
import {ChevronDown, ChevronRight, KeyRound, Lock} from 'lucide-react';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';

/**
 * Uma configuração em uma linha: o nome dela, os avisos e o valor que vale.
 * Aberta, mostra o que ela faz, o campo para mudar (quando o owner pode) e,
 * recolhidas, as fontes do ambiente.
 *
 * NOTA (dez/2026): era o SettingCard, com tudo aberto ao mesmo tempo para as
 * 18 variáveis; virou uma linha que abre.
 */
export function SettingRow({setting, open, onToggle, onChanged}: {
    setting: Setting;
    open: boolean;
    onToggle: () => void;
    onChanged: (message: string) => void;
}): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const override: Setting['override'] = setting.override;
    const active: SettingSource | undefined = setting.sources.find((source: SettingSource): boolean => source.active);
    const description: string = settingDescription(t, setting.name);
    const title: string = settingTitle(t, setting.name);
    const bodyId: string = `setting-body-${setting.name}`;
    const silent: string | null = unansweredApiUrl();
    /** O endereço da API gravado aqui não respondeu: o front continua no do build. */
    const unanswered: boolean = setting.name === 'FRONT_API_URL' && silent !== null
        && override?.readable === true && override.value !== null && resolveApiUrl(override.value) === silent;

    /** O valor que vale, resumido em uma linha. */
    const preview: () => string = (): string => {
        const current: { value: string | null } | undefined = override?.readable === true ? override : active;

        if (current === undefined) return t('(not defined)');
        if (current.value === null) return t('Hidden');
        if (current.value === '') return t('(empty)');
        if (setting.type === SettingType.Boolean) return isOn(current.value) ? t('On (true)') : t('Off (false)');
        if (setting.type === SettingType.Choice) return settingChoiceLabel(t, locale, setting.name, current.value);
        if (!isListType(setting.type)) return current.value;
        const items: string[] = splitList(current.value);

        return items.length === 1 ? (items[0] ?? '') : t('{{amount}} in the list', {amount: items.length});
    };

    const effect: () => ReactElement = (): ReactElement => {
        if (override !== null && override.readable) {
            const who: string = override.updated_by ?? t('the console (server)');
            const date: string = formatDateTime(override.updated_at, locale) ?? override.updated_at;

            return (
                <>
                    <SettingValue name={setting.name} type={setting.type} value={override.value} fingerprint={override.fingerprint}/>
                    <p className={settingsClasses.hint}>{t('Saved in this panel on {{date}} by {{who}}.', {date, who})}</p>
                </>
            );
        }
        if (active !== undefined) {
            return (
                <>
                    <SettingValue name={setting.name} type={setting.type} value={active.value} fingerprint={active.fingerprint}/>
                    <p className={settingsClasses.hint}>{t('From: {{origin}}', {origin: sourceOriginLabel(t, active.origin)})}</p>
                </>
            );
        }
        return <span className={settingsClasses.muted}>{t('Not defined in the environment.')}</span>;
    };

    return (
        <li>
            <button type="button" className={settingsClasses.rowHeader} aria-expanded={open} aria-controls={bodyId} onClick={onToggle}>
                <span className={settingsClasses.rowText}>
                    <span className={settingsClasses.rowTitle}>
                        {title}
                        {setting.secret && (
                            <span className={`${settingsClasses.flag} ${settingsClasses.flagTones.secret}`}>
                                <KeyRound className="w-3 h-3" aria-hidden="true"/> {t('Secret')}
                            </span>
                        )}
                        {!setting.overridable && (
                            <span className={`${settingsClasses.flag} ${settingsClasses.flagTones.readOnly}`}>
                                <Lock className="w-3 h-3" aria-hidden="true"/> {t('Only on the server')}
                            </span>
                        )}
                        {override !== null && (override.readable
                            ? <span className={`${settingsClasses.flag} ${settingsClasses.flagTones.overridden}`}>{t('Changed here')}</span>
                            : <span className={`${settingsClasses.flag} ${settingsClasses.flagTones.warning}`}>{t('Override no longer opens')}</span>)}
                        {unanswered && <span className={`${settingsClasses.flag} ${settingsClasses.flagTones.warning}`}>{t('No answer from this address')}</span>}
                    </span>
                    {title !== setting.name && <span className={settingsClasses.name}>{setting.name}</span>}
                </span>
                <span className={settingsClasses.preview}>{preview()}</span>
                <ChevronDown className={`${settingsClasses.chevron} ${open ? settingsClasses.chevronOpen : ''}`} aria-hidden="true"/>
            </button>

            {open && (
                <div id={bodyId} className={settingsClasses.rowBody}>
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

                    {unanswered && (
                        <Notice tone="warning">
                            {t('{{address}} did not answer when this page opened, so the front stays on {{current}}.', {address: silent, current: currentApiBaseUrl()})}
                        </Notice>
                    )}

                    {setting.overridable
                        ? <SettingEditor key={`${setting.name}|${override?.updated_at ?? ''}`} setting={setting} onChanged={onChanged}/>
                        : <p className={settingsClasses.hint}>{t('Changed only on the server: the .env files, the vault or the variables of the server.')}</p>}

                    <details className={settingsClasses.details}>
                        <summary className={settingsClasses.summary}>
                            <ChevronRight className={settingsClasses.summaryIcon} aria-hidden="true"/> {t('Sources of the environment')}
                        </summary>
                        <SettingSources name={setting.name} type={setting.type} sources={setting.sources}/>
                    </details>
                </div>
            )}
        </li>
    );
}
