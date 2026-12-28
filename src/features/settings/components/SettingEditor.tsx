import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {resetSetting, updateSetting} from '@settings/services/settings.service.ts';
import {settingChoiceLabel, settingTypeHint} from '@settings/utils/settingLabels.ts';
import {joinList, splitList} from '@settings/utils/settingLists.ts';
import {isOn} from '@settings/utils/settingSwitch.ts';
import {ErrorMessage} from '@shared/components/feedback/ErrorMessage.tsx';
import {ListInput} from '@shared/components/ListInput.tsx';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {settingsClasses} from '@shared/styles/ts/settings/SettingsStyles.ts';
import type {ApiResult} from '@shared/types/api/envelope.ts';
import {type Setting, type SettingResponse, type SettingSource, SettingType} from '@shared/types/settings/index.ts';
import {RotateCcw, Save} from 'lucide-react';
import {type ChangeEvent, type Dispatch, type FormEvent, type ReactElement, type SetStateAction, useState} from 'react';
import {useTranslation} from 'react-i18next';

/** As que a API testa de verdade antes de gravar (o servidor de email, o TMDB): a resposta leva alguns segundos. */
const TESTED_SETTINGS: readonly string[] = ['MAILER_DSN', 'TMDB_TOKEN'];

/** O valor que o campo mostra ao abrir: o que vale agora — nunca o de um segredo. */
function initialValue(setting: Setting): string {
    if (setting.secret) return '';
    const active: SettingSource | undefined = setting.sources.find((source: SettingSource): boolean => source.active);
    const current: string = (setting.override?.readable === true ? setting.override.value : active?.value) ?? '';

    switch (setting.type) {
        case SettingType.Boolean:
            return isOn(current) ? 'true' : 'false';
        case SettingType.Choice:
            return setting.choices.includes(current) ? current : (setting.choices[0] ?? '');
        case SettingType.Text:
        case SettingType.Url:
        case SettingType.Regex:
        case SettingType.HostList:
        case SettingType.OriginList:
        case SettingType.Dsn:
        case SettingType.SentryDsn:
            return current;
    }
}

/**
 * O campo que grava o override de uma configuração, no formato dela (botões
 * para escolher, liga/desliga, um item por vez nas listas, senha para os segredos — que nunca vêm
 * preenchidos), e o botão que remove o override. A API confere o valor; o
 * erro dela (o formato, ou um valor que trancaria o painel) aparece aqui.
 *
 * Depois de gravar ou remover, `onChanged` recebe a mensagem para a tela
 * (quem usa lê a lista de novo).
 *
 * NOTA (dez/2026): criado com as configurações do owner.
 */
export function SettingEditor({setting, onChanged}: { setting: Setting; onChanged: (message: string) => void }): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const [value, setValue]: [string, Dispatch<SetStateAction<string>>] = useState<string>(initialValue(setting));
    const [busy, setBusy]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const [error, setError]: [unknown, Dispatch<SetStateAction<unknown>>] = useState<unknown>(null);
    const fieldId: string = `setting-${setting.name}`;

    /** Roda uma ação; `success` monta a mensagem. */
    const run: (action: () => Promise<ApiResult<SettingResponse>>, success: string) => Promise<void> =
        async (action: () => Promise<ApiResult<SettingResponse>>, success: string): Promise<void> => {
            setBusy(true);
            setError(null);
            try {
                await action();
                onChanged(success);
            } catch (caught: unknown) {
                setError(caught);
            } finally {
                setBusy(false);
            }
        };

    const save: (event: FormEvent<HTMLFormElement>) => void = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        void run(
            (): Promise<ApiResult<SettingResponse>> => updateSetting(locale, setting.name, {value}),
            t('{{name}} was saved: it counts from the next request.', {name: setting.name}),
        );
    };
    const reset: () => void = (): void => {
        void run(
            (): Promise<ApiResult<SettingResponse>> => resetSetting(locale, setting.name),
            t('{{name}} no longer has an override: the environment counts again.', {name: setting.name}),
        );
    };

    const field: () => ReactElement = (): ReactElement => {
        switch (setting.type) {
            case SettingType.Boolean:
                return (
                    <div className={settingsClasses.switchRow}>
                        <button
                            type="button"
                            id={fieldId}
                            role="switch"
                            aria-checked={value === 'true'}
                            aria-label={setting.name}
                            className={`${settingsClasses.switchTrack} ${value === 'true' ? settingsClasses.switchOn : settingsClasses.switchOff}`}
                            onClick={(): void => setValue(value === 'true' ? 'false' : 'true')}
                        >
                            <span className={`${settingsClasses.switchThumb} ${value === 'true' ? settingsClasses.switchThumbOn : ''}`}/>
                        </button>
                        <span>{value === 'true' ? t('On (true)') : t('Off (false)')}</span>
                    </div>
                );
            case SettingType.Choice:
                return (
                    <div id={fieldId} role="radiogroup" aria-label={setting.name} className={settingsClasses.options}>
                        {setting.choices.map((choice: string): ReactElement => (
                            <button
                                key={choice}
                                type="button"
                                role="radio"
                                aria-checked={choice === value}
                                className={`${settingsClasses.option} ${choice === value ? settingsClasses.optionOn : settingsClasses.optionOff}`}
                                onClick={(): void => setValue(choice)}
                            >
                                {settingChoiceLabel(t, locale, setting.name, choice)}
                            </button>
                        ))}
                    </div>
                );
            case SettingType.HostList:
            case SettingType.OriginList:
                return (
                    <ListInput
                        id={fieldId}
                        items={splitList(value)}
                        placeholder={setting.type === SettingType.HostList ? '.example.com' : 'https://example.com'}
                        disabled={busy}
                        onChange={(items: string[]): void => setValue(joinList(items))}
                    />
                );
            case SettingType.Text:
            case SettingType.Url:
            case SettingType.Regex:
            case SettingType.Dsn:
            case SettingType.SentryDsn:
                return (
                    <input
                        id={fieldId}
                        className={settingsClasses.input}
                        type={setting.secret ? 'password' : 'text'}
                        autoComplete={setting.secret ? 'new-password' : 'off'}
                        spellCheck={false}
                        value={value}
                        placeholder={setting.secret ? t('Type the new value') : ''}
                        onChange={(event: ChangeEvent<HTMLInputElement>): void => setValue(event.target.value)}
                    />
                );
        }
    };
    // Sem mudança em relação ao que já está gravado, a API responderia 409.
    const unchanged: boolean = !setting.secret && setting.override?.readable === true && setting.override.value === value;

    return (
        <form className={settingsClasses.editor} onSubmit={save}>
            <label className={`${settingsClasses.label} block`} htmlFor={fieldId}>{t('Change it here')}</label>
            {field()}
            <p className={settingsClasses.hint}>{settingTypeHint(t, setting.type)}</p>
            {error !== null && <ErrorMessage error={error}/>}
            <div className={settingsClasses.actions}>
                <button type="submit" className={settingsClasses.button} disabled={busy || unchanged || (!setting.allows_empty && value.trim() === '')}>
                    <Save className="w-4 h-4" aria-hidden="true"/> {busy && TESTED_SETTINGS.includes(setting.name) ? t('Testing the value…') : t('Save')}
                </button>
                {setting.override !== null && (
                    <button type="button" className={settingsClasses.secondaryButton} disabled={busy} onClick={reset}>
                        <RotateCcw className="w-4 h-4" aria-hidden="true"/> {t('Back to the environment')}
                    </button>
                )}
            </div>
        </form>
    );
}
