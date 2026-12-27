import type {Translation} from '@i18n/translation.ts';
import {settingGroupLabel} from '@settings/utils/settingLabels.ts';
import {settingsClasses} from '@shared/styles/ts/settings/SettingsStyles.ts';
import {type Setting, SETTING_GROUPS, SettingGroup} from '@shared/types/settings/index.ts';
import {AppWindow, Boxes, type LucideIcon, Mail, MonitorSmartphone, Plug, ScrollText, ShieldCheck} from 'lucide-react';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';

const ICONS: Record<SettingGroup, LucideIcon> = {
    [SettingGroup.Application]: AppWindow,
    [SettingGroup.Security]: ShieldCheck,
    [SettingGroup.Email]: Mail,
    [SettingGroup.Integrations]: Plug,
    [SettingGroup.Logging]: ScrollText,
    [SettingGroup.Front]: MonitorSmartphone,
    [SettingGroup.Other]: Boxes,
};

/**
 * O menu dos grupos: quantas variáveis cada um tem e um ponto nos que têm
 * algo mudado no painel. `active` null = nenhum (durante uma busca).
 *
 * NOTA (dez/2026): criado com a tela nova de configurações.
 */
export function SettingNav({settings, active, onChange}: {
    settings: Setting[];
    active: SettingGroup | null;
    onChange: (group: SettingGroup) => void;
}): ReactElement {
    const {t}: Translation = useTranslation();

    return (
        <nav className={settingsClasses.nav} aria-label={t('Groups of settings')}>
            {SETTING_GROUPS.map((group: SettingGroup): ReactElement | null => {
                const inGroup: Setting[] = settings.filter((setting: Setting): boolean => setting.group === group);
                const Icon: LucideIcon = ICONS[group];
                const changed: boolean = inGroup.some((setting: Setting): boolean => setting.override !== null);

                if (inGroup.length === 0) return null;

                return (
                    <button
                        key={group}
                        type="button"
                        aria-current={group === active ? 'page' : undefined}
                        className={`${settingsClasses.navItem} ${group === active ? settingsClasses.navItemOn : settingsClasses.navItemOff}`}
                        onClick={(): void => onChange(group)}
                    >
                        <Icon className={settingsClasses.navIcon} aria-hidden="true"/>
                        <span className={settingsClasses.navLabel}>{settingGroupLabel(t, group)}</span>
                        {changed && <span className={settingsClasses.navDot} title={t('Changed here')}/>}
                        <span className={settingsClasses.navCount}>{inGroup.length}</span>
                    </button>
                );
            })}
        </nav>
    );
}
