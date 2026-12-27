import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {currentCharacters, reloadCharacters, subscribeCharacters} from '@layout/characters.ts';
import {clearCharacters, uploadCharacters} from '@shared/api/characters.service.ts';
import {ErrorMessage} from '@shared/components/feedback/ErrorMessage.tsx';
import {Notice} from '@shared/components/feedback/Notice.tsx';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {settingsClasses} from '@shared/styles/ts/settings/SettingsStyles.ts';
import type {UploadCharactersResponse} from '@shared/types/characters/index.ts';
import {Trash2} from 'lucide-react';
import {type ChangeEvent, type Dispatch, type ReactElement, type SetStateAction, useState, useSyncExternalStore} from 'react';
import {useTranslation} from 'react-i18next';

type Task = 'upload' | 'clear';

/**
 * As personagens das telas: escolher um zip já o envia, e a API o descompacta
 * na máquina dela. Vale um zip de qualquer nome, com as imagens em qualquer pasta.
 *
 * NOTA (dez/2026): criado no lugar das imagens que ficavam no projeto.
 */
export function CharactersCard(): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const total: number = useSyncExternalStore(subscribeCharacters, currentCharacters).length;
    const [task, setTask]: [Task | null, Dispatch<SetStateAction<Task | null>>] = useState<Task | null>(null);
    const [confirming, setConfirming]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const [message, setMessage]: [string | null, Dispatch<SetStateAction<string | null>>] = useState<string | null>(null);
    const [error, setError]: [unknown, Dispatch<SetStateAction<unknown>>] = useState<unknown>(null);

    const run: (next: Task, work: () => Promise<string>) => Promise<void> = async (next: Task, work: () => Promise<string>): Promise<void> => {
        setTask(next);
        setConfirming(false);
        setMessage(null);
        setError(null);
        try {
            const text: string = await work();
            await reloadCharacters(locale);
            setMessage(text);
        } catch (caught: unknown) {
            setError(caught);
        }
        setTask(null);
    };
    const upload: (zip: File) => Promise<string> = async (zip: File): Promise<string> => {
        const result: UploadCharactersResponse = (await uploadCharacters(locale, zip)).data;

        return t('Unpacked and checked: {{added}} new, {{repeated}} repeated, {{damaged}} damaged, {{ignored}} ignored.', {
            added: result.added, repeated: result.repeated, damaged: result.damaged, ignored: result.ignored,
        });
    };
    const clear: () => Promise<string> = async (): Promise<string> => {
        await clearCharacters(locale);

        return t('Every character was removed.');
    };

    return (
        <section className={settingsClasses.card}>
            <div>
                <h3 className={settingsClasses.cardTitle}>{t('Characters of the screens')}</h3>
                <p className={settingsClasses.groupHint}>{t('Choose a .zip with images: it is unpacked on the machine that runs the API, and they show up at random on every page but the home.')}</p>
            </div>
            {message !== null && <Notice tone="success">{message}</Notice>}
            {error !== null && <ErrorMessage error={error}/>}
            <div>
                <label className={`${settingsClasses.label} block mb-1.5`} htmlFor="characters-zip">{t('File with the images (.zip)')}</label>
                <input
                    id="characters-zip"
                    type="file"
                    accept=".zip,application/zip"
                    className={settingsClasses.file}
                    disabled={task !== null}
                    onChange={(event: ChangeEvent<HTMLInputElement>): void => {
                        const zip: File | null = event.target.files?.[0] ?? null;
                        event.target.value = '';
                        if (zip !== null) void run('upload', (): Promise<string> => upload(zip));
                    }}
                />
                <p className={`${settingsClasses.hint} mt-1.5`} role="status">
                    {task === 'upload'
                        ? t('Sending and unpacking… a large file takes a while.')
                        : t('Saved now: {{total}}. A new file adds to them.', {total})}
                </p>
            </div>
            {total > 0 && (
                <div className={settingsClasses.actions}>
                    {confirming
                        ? (
                            <>
                                <button type="button" className={settingsClasses.button} disabled={task !== null} onClick={(): void => void run('clear', clear)}>
                                    <Trash2 className="w-4 h-4" aria-hidden="true"/> {t('Yes, remove every image')}
                                </button>
                                <button type="button" className={settingsClasses.secondaryButton} disabled={task !== null} onClick={(): void => setConfirming(false)}>{t('Cancel')}</button>
                            </>
                        )
                        : (
                            <button type="button" className={settingsClasses.secondaryButton} disabled={task !== null} onClick={(): void => setConfirming(true)}>
                                <Trash2 className="w-4 h-4" aria-hidden="true"/> {t('Remove every image')}
                            </button>
                        )}
                </div>
            )}
        </section>
    );
}
