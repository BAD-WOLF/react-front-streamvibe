import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {KeyPairForm, type KeyPairSource} from '@settings/components/KeyPairForm.tsx';
import {getKeyPair} from '@settings/services/keyPair.service.ts';
import {keyPairProblemText} from '@settings/utils/settingLabels.ts';
import {ErrorMessage} from '@shared/components/feedback/ErrorMessage.tsx';
import {Loader} from '@shared/components/feedback/Loader.tsx';
import {Notice} from '@shared/components/feedback/Notice.tsx';
import {type AsyncState, useAsync} from '@shared/hooks/useAsync.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {settingsClasses} from '@shared/styles/ts/settings/SettingsStyles.ts';
import type {KeyPair, KeyPairKind, KeyPairResponse} from '@shared/types/settings/index.ts';
import {formatDateTime} from '@shared/utils/format.ts';
import {type Dispatch, type ReactElement, type SetStateAction, useState} from 'react';
import {useTranslation} from 'react-i18next';

/**
 * Um par de chaves do servidor, o do login ou o do cofre: o estado dele e os
 * botões para gerar outro ou enviar um, quando o servidor deixa.
 *
 * NOTA (dez/2026): criado com o par de chaves do JWT no painel do owner; o do cofre
 * entrou depois, no mesmo cartão.
 */
export function KeyPairCard({kind}: { kind: KeyPairKind }): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const [source, setSource]: [KeyPairSource | null, Dispatch<SetStateAction<KeyPairSource | null>>] = useState<KeyPairSource | null>(null);
    const [message, setMessage]: [string | null, Dispatch<SetStateAction<string | null>>] = useState<string | null>(null);
    const state: AsyncState<KeyPairResponse> = useAsync<KeyPairResponse>(
        async (signal: AbortSignal): Promise<KeyPairResponse> => (await getKeyPair(locale, kind, signal)).data,
        locale,
    );
    const keyPair: KeyPair | null = state.data?.key_pair ?? null;

    const open: (next: KeyPairSource) => void = (next: KeyPairSource): void => {
        setMessage(null);
        setSource(next);
    };

    return (
        <section className={settingsClasses.card}>
            <div>
                <h3 className={settingsClasses.cardTitle}>{kind === 'jwt' ? t('Login keys') : t('Vault keys')}</h3>
                <p className={settingsClasses.groupHint}>
                    {kind === 'jwt'
                        ? t('The pair that signs the login of every account. Changing it does not end the sessions.')
                        : t('The pair that protects the secrets of this environment (config/secrets). Changing it keeps their values.')}
                </p>
            </div>
            {message !== null && <Notice tone="success">{message}</Notice>}
            {state.loading && keyPair === null && <Loader/>}
            {state.error !== null && <ErrorMessage error={state.error} onRetry={state.reload}/>}
            {keyPair !== null && (
                <>
                    {keyPair.problem === null
                        ? null
                        : <Notice tone="warning">{keyPairProblemText(t, kind, keyPair.problem)}</Notice>}
                    <dl className={settingsClasses.facts}>
                        <div>
                            <dt className={settingsClasses.label}>{t('Environment')}</dt>
                            <dd className={settingsClasses.value}>{keyPair.environment}</dd>
                        </div>
                        <div>
                            <dt className={settingsClasses.label}>{kind === 'jwt' ? t('Key size') : t('Secrets kept')}</dt>
                            <dd className={settingsClasses.value}>{sizeText(keyPair)}</dd>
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
                        <p className={settingsClasses.hint}>{t('This server does not allow changing these keys here: change them on the server and deploy again.')}</p>
                    )}
                    {keyPair.writable && source === null && (
                        <div className={settingsClasses.actions}>
                            <button type="button" className={settingsClasses.button} onClick={(): void => open('generate')}>{t('Generate a new pair')}</button>
                            <button type="button" className={settingsClasses.secondaryButton} onClick={(): void => open('upload')}>{t('Upload my pair')}</button>
                        </div>
                    )}
                    {keyPair.writable && source !== null && (
                        <KeyPairForm
                            key={source}
                            kind={kind}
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

/** O tamanho da chave do login ou, no cofre, quantos segredos ele guarda. */
function sizeText(keyPair: KeyPair): string {
    if (keyPair.secrets !== undefined) return String(keyPair.secrets);

    return typeof keyPair.bits === 'number' ? `RSA ${String(keyPair.bits)}` : '—';
}
