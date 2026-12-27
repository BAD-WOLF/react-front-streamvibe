import type {Translation} from '@i18n/translation.ts';
import {listInputClasses} from '@shared/styles/ts/shared/ListInputStyles.ts';
import {Plus, X} from 'lucide-react';
import {type ChangeEvent, type Dispatch, type KeyboardEvent, type ReactElement, type SetStateAction, useState} from 'react';
import {useTranslation} from 'react-i18next';

/** Um texto colado pode trazer vários itens: por linha, vírgula ou espaço. */
function splitItems(text: string): string[] {
    return text.split(/[\s,]+/).filter((item: string): boolean => item !== '');
}

/**
 * Uma lista editada item por item: escreva um, Enter (ou "Adicionar"), e ele
 * vira uma etiqueta com o seu próprio botão de remover. O que ficou escrito
 * sem adicionar entra sozinho ao sair do campo, para não se perder ao salvar.
 *
 * NOTA (dez/2026): criado para as listas do painel de configurações, que
 * eram um texto só, separado por vírgulas.
 */
export function ListInput({id, items, placeholder, disabled = false, onChange}: {
    id: string;
    items: string[];
    placeholder: string;
    disabled?: boolean;
    onChange: (items: string[]) => void;
}): ReactElement {
    const {t}: Translation = useTranslation();
    const [draft, setDraft]: [string, Dispatch<SetStateAction<string>>] = useState<string>('');

    const add: () => void = (): void => {
        const added: string[] = splitItems(draft);
        setDraft('');
        if (added.length > 0) onChange([...new Set<string>([...items, ...added])]);
    };
    const onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void = (event: KeyboardEvent<HTMLInputElement>): void => {
        if (event.key !== 'Enter' && event.key !== ',') return;
        event.preventDefault();
        add();
    };

    return (
        <div className={listInputClasses.container}>
            {items.length === 0
                ? <p className={listInputClasses.empty}>{t('Nothing in the list.')}</p>
                : (
                    <ul className={listInputClasses.chips}>
                        {items.map((item: string): ReactElement => (
                            <li key={item} className={listInputClasses.chip}>
                                <span className={listInputClasses.chipText}>{item}</span>
                                <button
                                    type="button"
                                    className={listInputClasses.remove}
                                    disabled={disabled}
                                    aria-label={t('Take {{item}} off the list', {item})}
                                    onClick={(): void => onChange(items.filter((other: string): boolean => other !== item))}
                                >
                                    <X className="w-3.5 h-3.5" aria-hidden="true"/>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            <div className={listInputClasses.row}>
                <input
                    id={id}
                    className={listInputClasses.input}
                    value={draft}
                    placeholder={placeholder}
                    autoComplete="off"
                    spellCheck={false}
                    disabled={disabled}
                    onChange={(event: ChangeEvent<HTMLInputElement>): void => setDraft(event.target.value)}
                    onKeyDown={onKeyDown}
                    onBlur={add}
                />
                <button type="button" className={listInputClasses.add} disabled={disabled || draft.trim() === ''} onClick={add}>
                    <Plus className="w-4 h-4" aria-hidden="true"/> {t('Add')}
                </button>
            </div>
        </div>
    );
}
