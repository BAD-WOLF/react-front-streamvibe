import {charactersWanted, HAS_CHARACTERS, rememberCharactersWanted} from '@layout/characters.ts';
import {type Dispatch, type SetStateAction, useState} from 'react';

export type CharactersState = {
    /** false = não há imagens na pasta: nem o interruptor aparece. */
    available: boolean;
    enabled: boolean;
    toggle: () => void;
};

/** O interruptor das personagens, lembrado neste navegador. */
export function useCharacters(): CharactersState {
    const [wanted, setWanted]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(charactersWanted);

    return {
        available: HAS_CHARACTERS,
        enabled: HAS_CHARACTERS && wanted,
        toggle: (): void => {
            rememberCharactersWanted(!wanted);
            setWanted(!wanted);
        },
    };
}
