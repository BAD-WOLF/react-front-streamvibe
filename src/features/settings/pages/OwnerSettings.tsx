import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {CharactersCard} from '@settings/components/CharactersCard.tsx';
import {KeyPairCard} from '@settings/components/KeyPairCard.tsx';
import {SettingNav} from '@settings/components/SettingNav.tsx';
import {SettingRow} from '@settings/components/SettingRow.tsx';
import {listSettings} from '@settings/services/settings.service.ts';
import {settingDescription, settingGroupHint, settingGroupLabel, settingTitle} from '@settings/utils/settingLabels.ts';
import {EmptyState} from '@shared/components/feedback/EmptyState.tsx';
import {ErrorMessage} from '@shared/components/feedback/ErrorMessage.tsx';
import {Loader} from '@shared/components/feedback/Loader.tsx';
import {Toast} from '@shared/components/feedback/Toast.tsx';
import {type AsyncState, useAsync} from '@shared/hooks/useAsync.ts';
import {useDocumentTitle} from '@shared/hooks/useDocumentTitle.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {type ToastState, useToast} from '@shared/hooks/useToast.ts';
import {paths} from '@shared/routing/paths.ts';
import {settingsClasses} from '@shared/styles/ts/settings/SettingsStyles.ts';
import {isSettingGroup, type Setting, SettingGroup, type SettingsResponse} from '@shared/types/settings/index.ts';
import {Search, SlidersHorizontal} from 'lucide-react';
import {type ChangeEvent, type Dispatch, type ReactElement, type SetStateAction, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {type NavigateFunction, type SetURLSearchParams, useNavigate, useSearchParams} from 'react-router-dom';

/**
 * As configurações da aplicação (ROLE_OWNER): um grupo por vez, no menu, e
 * uma linha por variável, que abre para ver e mudar. A busca e o "Só o que
 * mudei" procuram em todos os grupos. Depois de gravar ou voltar ao ambiente,
 * a lista é lida de novo, e a mensagem aparece no Toast.
 *
 * NOTA (dez/2026): criado com as configurações do owner; o menu, a busca e as
 * linhas que abrem vieram depois (era tudo numa página só). O grupo fica na URL.
 */
export default function OwnerSettings(): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const navigate: NavigateFunction = useNavigate();
    const [searchParams]: [URLSearchParams, SetURLSearchParams] = useSearchParams();
    const toast: ToastState = useToast();
    const [search, setSearch]: [string, Dispatch<SetStateAction<string>>] = useState<string>('');
    const [onlyChanged, setOnlyChanged]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const [opened, setOpened]: [string | null, Dispatch<SetStateAction<string | null>>] = useState<string | null>(null);
    const settings: AsyncState<SettingsResponse> = useAsync<SettingsResponse>(
        async (signal: AbortSignal): Promise<SettingsResponse> => (await listSettings(locale, signal)).data,
        locale,
    );
    useDocumentTitle(t('Settings'));

    const inUrl: string | null = searchParams.get('group');
    const group: SettingGroup = isSettingGroup(inUrl) ? inUrl : SettingGroup.Application;
    const wanted: string = search.trim().toLowerCase();
    const filtering: boolean = wanted !== '' || onlyChanged;
    const all: Setting[] = settings.data?.settings ?? [];
    const shown: Setting[] = all.filter((setting: Setting): boolean => {
        if (!filtering) return setting.group === group;
        if (onlyChanged && setting.override === null) return false;

        return [setting.name, settingTitle(t, setting.name), settingDescription(t, setting.name)]
            .some((text: string): boolean => text.toLowerCase().includes(wanted));
    });
    const hint: string | null = filtering ? null : settingGroupHint(t, group);

    const changed: (text: string) => void = (text: string): void => {
        toast.show(text);
        settings.reload();
    };
    const goTo: (next: SettingGroup) => void = (next: SettingGroup): void => {
        setSearch('');
        setOnlyChanged(false);
        setOpened(null);
        toast.hide();
        void navigate(paths.ownerSettings(locale, next));
    };

    return (
        <div className={settingsClasses.page}>
            <div>
                <h1 className={settingsClasses.title}>{t('Settings')}</h1>
                <p className={settingsClasses.subtitle}>{t('What you change here wins over the server, the .env files and the vault, from the next request on.')}</p>
            </div>

            <div className={settingsClasses.toolbar}>
                <div className={settingsClasses.search}>
                    <Search className={settingsClasses.searchIcon} aria-hidden="true"/>
                    <input
                        type="search"
                        className={settingsClasses.searchInput}
                        value={search}
                        placeholder={t('Search a setting')}
                        aria-label={t('Search a setting')}
                        onChange={(event: ChangeEvent<HTMLInputElement>): void => setSearch(event.target.value)}
                    />
                </div>
                <button
                    type="button"
                    aria-pressed={onlyChanged}
                    className={`${settingsClasses.filter} ${onlyChanged ? settingsClasses.filterOn : settingsClasses.filterOff}`}
                    onClick={(): void => setOnlyChanged((value: boolean): boolean => !value)}
                >
                    <SlidersHorizontal className="w-4 h-4" aria-hidden="true"/> {t('Only what I changed')}
                </button>
            </div>

            {settings.loading && settings.data === null && <Loader/>}
            {settings.error !== null && <ErrorMessage error={settings.error} onRetry={settings.reload}/>}

            {settings.data !== null && (
                <div className={settingsClasses.layout}>
                    <SettingNav settings={all} active={filtering ? null : group} onChange={goTo}/>
                    <section className={settingsClasses.group}>
                        <div>
                            <h2 className={settingsClasses.groupTitle}>{filtering ? t('Results') : settingGroupLabel(t, group)}</h2>
                            {hint !== null && <p className={settingsClasses.groupHint}>{hint}</p>}
                        </div>
                        {shown.length === 0
                            ? <EmptyState>{onlyChanged && wanted === '' ? t('You have not changed anything yet.') : t('No setting matches this search.')}</EmptyState>
                            : (
                                <ul className={settingsClasses.list}>
                                    {shown.map((setting: Setting): ReactElement => (
                                        <SettingRow
                                            key={setting.name}
                                            setting={setting}
                                            open={opened === setting.name}
                                            onToggle={(): void => setOpened(opened === setting.name ? null : setting.name)}
                                            onChanged={changed}
                                        />
                                    ))}
                                </ul>
                            )}
                        {!filtering && group === SettingGroup.Security && (
                            <>
                                <KeyPairCard kind="jwt" onChanged={toast.show}/>
                                <KeyPairCard kind="vault" onChanged={toast.show}/>
                            </>
                        )}
                        {!filtering && group === SettingGroup.Front && <CharactersCard onChanged={toast.show}/>}
                    </section>
                </div>
            )}
            <Toast toast={toast}/>
        </div>
    );
}
