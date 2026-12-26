import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {SettingCard} from '@settings/components/SettingCard.tsx';
import {listSettings} from '@settings/services/settings.service.ts';
import {settingGroupHint, settingGroupLabel} from '@settings/utils/settingLabels.ts';
import {ErrorMessage} from '@shared/components/feedback/ErrorMessage.tsx';
import {Loader} from '@shared/components/feedback/Loader.tsx';
import {Notice} from '@shared/components/feedback/Notice.tsx';
import {type AsyncState, useAsync} from '@shared/hooks/useAsync.ts';
import {useDocumentTitle} from '@shared/hooks/useDocumentTitle.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {settingsClasses} from '@shared/styles/ts/settings/SettingsStyles.ts';
import {type Setting, SETTING_GROUPS, type SettingGroup, type SettingsResponse} from '@shared/types/settings/index.ts';
import {type Dispatch, type ReactElement, type SetStateAction, useState} from 'react';
import {useTranslation} from 'react-i18next';

/**
 * As configurações da aplicação (ROLE_OWNER): cada variável de ambiente da
 * API por grupo, com o valor que vale, as fontes dele e — nas que o owner
 * pode mudar — o override. Depois de gravar ou remover, a lista é lida de
 * novo, e a mensagem aparece em cima.
 *
 * NOTA (dez/2026): criado com as configurações do owner.
 */
export default function OwnerSettings(): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const [message, setMessage]: [string | null, Dispatch<SetStateAction<string | null>>] = useState<string | null>(null);
    const settings: AsyncState<SettingsResponse> = useAsync<SettingsResponse>(
        async (signal: AbortSignal): Promise<SettingsResponse> => (await listSettings(locale, signal)).data,
        locale,
    );
    useDocumentTitle(t('Settings'));

    const changed: (text: string) => void = (text: string): void => {
        setMessage(text);
        settings.reload();
    };

    return (
        <div className={settingsClasses.page}>
            <div className={settingsClasses.header}>
                <h1 className={settingsClasses.title}>{t('Settings')}</h1>
                <p className={settingsClasses.subtitle}>{t('The environment variables of the API: where each value comes from, and the ones you can change here.')}</p>
            </div>

            <Notice tone="info">
                {t('A value saved here wins over the variables of the server, the .env files and the vault, from the next request on. Secrets never come back: a fingerprint tells whether two sources have the same value.')}
            </Notice>
            {message !== null && <Notice tone="success">{message}</Notice>}
            {settings.loading && settings.data === null && <Loader/>}
            {settings.error !== null && <ErrorMessage error={settings.error} onRetry={settings.reload}/>}

            {settings.data !== null && SETTING_GROUPS.map((group: SettingGroup): ReactElement | null => {
                const inGroup: Setting[] = settings.data?.settings.filter((setting: Setting): boolean => setting.group === group) ?? [];
                const hint: string | null = settingGroupHint(t, group);

                if (inGroup.length === 0) return null;

                return (
                    <section key={group} className={settingsClasses.group}>
                        <h2 className={settingsClasses.groupTitle}>{settingGroupLabel(t, group)}</h2>
                        {hint !== null && <p className={settingsClasses.groupHint}>{hint}</p>}
                        <div className={settingsClasses.cards}>
                            {inGroup.map((setting: Setting): ReactElement => <SettingCard key={setting.name} setting={setting} onChanged={changed}/>)}
                        </div>
                    </section>
                );
            })}
        </div>
    );
}
