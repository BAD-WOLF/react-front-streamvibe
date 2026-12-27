import type {Translation} from '@i18n/translation.ts';
import type {CharactersState} from '@layout/useCharacters.ts';
import {characterClasses} from '@shared/styles/ts/layout/CharacterStyles.ts';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';

/** Liga e desliga as personagens das telas; some quando não há imagens. */
export function CharactersToggle({characters}: { characters: CharactersState }): ReactElement | null {
    const {t}: Translation = useTranslation();

    if (characters.images.length === 0) return null;

    return (
        <button type="button" role="switch" aria-checked={characters.enabled} className={characterClasses.toggle} onClick={characters.toggle}>
            {t('Anime characters')}
            <span className={`${characterClasses.toggleTrack} ${characters.enabled ? characterClasses.toggleOn : characterClasses.toggleOff}`}>
                <span className={`${characterClasses.toggleThumb} ${characters.enabled ? characterClasses.toggleThumbOn : ''}`}/>
            </span>
        </button>
    );
}
