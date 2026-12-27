import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {JwtKeyPairForm, type JwtKeyPairSource} from '@settings/components/JwtKeyPairForm.tsx';
import {getJwtKeyPair} from '@settings/services/jwtKeyPair.service.ts';
import {keyPairProblemText} from '@settings/utils/settingLabels.ts';
import {ErrorMessage} from '@shared/components/feedback/ErrorMessage.tsx';
import {Loader} from '@shared/components/feedback/Loader.tsx';
import {Notice} from '@shared/components/feedback/Notice.tsx';
import {type AsyncState, useAsync} from '@shared/hooks/useAsync.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {settingsClasses} from '@shared/styles/ts/settings/SettingsStyles.ts';
import type {JwtKeyPair, JwtKeyPairResponse} from '@shared/types/settings/index.ts';
import {formatDateTime} from '@shared/utils/format.ts';
import {type Dispatch, type ReactElement, type SetStateAction, useState} from 'react';
import {useTranslation} from 'react-i18next';

/**
 * O par de chaves que assina o login: o estado dele e os botões para gerar
 * outro ou enviar um, quando o disco do servidor deixa.
 *
 * NOTA (dez/2026): criado com o par de chaves do JWT no painel do owner.
 */
export function JwtKeyPairCard(): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const [source, setSource]: [JwtKeyPairSource | null, Dispatch<SetStateAction<JwtKeyPairSource | null>>] = useState<JwtKeyPairSource | null>(null);
    const [message, setMessage]: [string | null, Dispatch<SetStateAction<string | null>>] = useState<string | null>(null);
    const state: AsyncState<JwtKeyPairResponse> = useAsync<JwtKeyPairResponse>(
        async (signal: AbortSignal): Promise<JwtKeyPairResponse> => (await getJwtKeyPair(locale, signal)).data,
        locale,
    );
    const keyPair: JwtKeyPair | null = state.data?.key_pair ?? null;

    const open: (next: JwtKeyPairSource) => void = (next: JwtKeyPairSource): void => {
        setMessage(null);
        setSource(next);
    };

    return (
        <section className={settingsClasses.card}>
            <div>
                <h3 className={settingsClasses.cardTitle}>{t('Login keys')}</h3>
                <p className={settingsClasses.groupHint}>{t('The pair that signs the login of every account. Changing it does not end the sessions.')}</p>
            </div>
            {message !== null && <Notice tone="success">{message}</Notice>}
            {state.loading && keyPair === null && <Loader/>}
            {state.error !== null && <ErrorMessage error={state.error} onRetry={state.reload}/>}
            {keyPair !== null && (
                <>
                    {keyPair.problem === null
                        ? null
                        : <Notice tone="warning">{keyPairProblemText(t, keyPair.problem)}</Notice>}
                    <dl className={settingsClasses.facts}>
                        <div>
                            <dt className={settingsClasses.label}>{t('Environment')}</dt>
                            <dd className={settingsClasses.value}>{keyPair.environment}</dd>
                        </div>
                        <div>
                            <dt className={settingsClasses.label}>{t('Key size')}</dt>
                            <dd className={settingsClasses.value}>{keyPair.bits === null ? '—' : `RSA ${String(keyPair.bits)}`}</dd>
                        </div>
                        <div>
                            <dt className={settingsClasses.label}>{t('Saved on')}</dt>
                            <dd className={settingsClasses.value}>{formatDateTime(keyPair.updated_at, locale) ?? '—'}</dd>
                        </div>
                        <div className="sm:col-span-3">
                            <dt className={settingsClasses.label}>{t('Fingerprint of the public key (SHA-256)')}</dt>
                            <dd className={settingsClasses.value}>{keyPair.fingerprint ?? '—'}</dd>
                        </div>
                    </dl>
                    {!keyPair.writable && (
                        <p className={settingsClasses.hint}>{t('The disk of this server is read-only: change the keys on the server and deploy again.')}</p>
                    )}
                    {keyPair.writable && source === null && (
                        <div className={settingsClasses.actions}>
                            <button type="button" className={settingsClasses.button} onClick={(): void => open('generate')}>{t('Generate a new pair')}</button>
                            <button type="button" className={settingsClasses.secondaryButton} onClick={(): void => open('upload')}>{t('Upload my pair')}</button>
                        </div>
                    )}
                    {keyPair.writable && source !== null && (
                        <JwtKeyPairForm
                            key={source}
                            source={source}
                            onCancel={(): void => setSource(null)}
                            onChanged={(text: string): void => {
                                setSource(null);
                                setMessage(text);
                                state.reload();
                            }}
                        />
                    )}
                </>
            )}
        </section>
    );
}
