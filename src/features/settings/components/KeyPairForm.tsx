import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {generateKeyPair, uploadKeyPair} from '@settings/services/keyPair.service.ts';
import {ErrorMessage} from '@shared/components/feedback/ErrorMessage.tsx';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {settingsClasses} from '@shared/styles/ts/settings/SettingsStyles.ts';
import type {KeyPairKind} from '@shared/types/settings/index.ts';
import {KeyRound} from 'lucide-react';
import {type ChangeEvent, type Dispatch, type FormEvent, type ReactElement, type SetStateAction, useState} from 'react';
import {useTranslation} from 'react-i18next';

/** De onde vem o par novo: gerado no servidor ou enviado pelo owner. */
export type KeyPairSource = 'generate' | 'upload';

/**
 * Troca um par de chaves do servidor, com a senha da conta. As chaves enviadas são
 * lidas do arquivo só na hora de mandar e não ficam guardadas na página.
 *
 * NOTA (dez/2026): criado com o par de chaves do JWT no painel do owner.
 */
export function KeyPairForm({kind, source, onChanged, onCancel}: {
    kind: KeyPairKind;
    source: KeyPairSource;
    onChanged: (message: string) => void;
    onCancel: () => void;
}): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const [password, setPassword]: [string, Dispatch<SetStateAction<string>>] = useState<string>('');
    const [passphrase, setPassphrase]: [string, Dispatch<SetStateAction<string>>] = useState<string>('');
    const [privateFile, setPrivateFile]: [File | null, Dispatch<SetStateAction<File | null>>] = useState<File | null>(null);
    const [publicFile, setPublicFile]: [File | null, Dispatch<SetStateAction<File | null>>] = useState<File | null>(null);
    const [busy, setBusy]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const [error, setError]: [unknown, Dispatch<SetStateAction<unknown>>] = useState<unknown>(null);
    const ready: boolean = password !== '' && (source === 'generate' || (privateFile !== null && publicFile !== null));

    const send: () => Promise<void> = async (): Promise<void> => {
        setBusy(true);
        setError(null);
        try {
            if (source === 'generate') {
                await generateKeyPair(locale, kind, {password});
            } else if (privateFile !== null && publicFile !== null) {
                await uploadKeyPair(locale, kind, {
                    password,
                    private_key: await privateFile.text(),
                    public_key: await publicFile.text(),
                    ...(kind === 'jwt' ? {passphrase: passphrase === '' ? null : passphrase} : {}),
                });
            }
            onChanged(t('The new keys are in use.'));
        } catch (caught: unknown) {
            setError(caught);
            setBusy(false);
        }
    };

    const fileField: (id: string, label: string, onPick: (file: File | null) => void) => ReactElement =
        (id: string, label: string, onPick: (file: File | null) => void): ReactElement => (
            <div>
                <label className={`${settingsClasses.label} block mb-1.5`} htmlFor={id}>{label}</label>
                <input
                    id={id}
                    type="file"
                    accept={kind === 'jwt' ? '.pem,.key,.pub,.txt' : '.php,.txt'}
                    className={settingsClasses.file}
                    disabled={busy}
                    onChange={(event: ChangeEvent<HTMLInputElement>): void => onPick(event.target.files?.[0] ?? null)}
                />
            </div>
        );

    return (
        <form
            className={settingsClasses.editor}
            onSubmit={(event: FormEvent<HTMLFormElement>): void => {
                event.preventDefault();
                void send();
            }}
        >
            <p className={settingsClasses.description}>
                {source === 'generate' && t('The server creates a new pair and starts using it. The current one is kept in a backup.')}
                {source === 'upload' && (kind === 'jwt'
                    ? t('Send the two files of the pair (PEM, RSA of 2048 bits or more). The current one is kept in a backup.')
                    : t('Send the decrypt.private.php and encrypt.public.php files of the vault. The current ones are kept in a backup.'))}
            </p>
            {source === 'upload' && (
                <>
                    {fileField(`${kind}-private-key`, t('File of the private key'), setPrivateFile)}
                    {fileField(`${kind}-public-key`, t('File of the public key'), setPublicFile)}
                    {kind === 'jwt' && (
                        <div>
                            <label className={`${settingsClasses.label} block mb-1.5`} htmlFor={`${kind}-passphrase`}>{t('Passphrase of the private key')}</label>
                            <input
                                id={`${kind}-passphrase`}
                                type="password"
                                autoComplete="off"
                                className={settingsClasses.input}
                                value={passphrase}
                                disabled={busy}
                                onChange={(event: ChangeEvent<HTMLInputElement>): void => setPassphrase(event.target.value)}
                            />
                            <p className={`${settingsClasses.hint} mt-1.5`}>{t('Leave it empty if it is the same as in the environment.')}</p>
                        </div>
                    )}
                </>
            )}
            <div>
                <label className={`${settingsClasses.label} block mb-1.5`} htmlFor={`${kind}-password`}>{t('Your account password')}</label>
                <input
                    id={`${kind}-password`}
                    type="password"
                    autoComplete="current-password"
                    className={settingsClasses.input}
                    value={password}
                    disabled={busy}
                    onChange={(event: ChangeEvent<HTMLInputElement>): void => setPassword(event.target.value)}
                />
            </div>
            {error !== null && <ErrorMessage error={error}/>}
            <div className={settingsClasses.actions}>
                <button type="submit" className={settingsClasses.button} disabled={busy || !ready}>
                    <KeyRound className="w-4 h-4" aria-hidden="true"/> {source === 'generate' ? t('Generate and use') : t('Send and use')}
                </button>
                <button type="button" className={settingsClasses.secondaryButton} disabled={busy} onClick={onCancel}>{t('Cancel')}</button>
            </div>
        </form>
    );
}
