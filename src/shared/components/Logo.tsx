import {logoClasses} from '@shared/styles/ts/shared/LogoStyles.ts';
import {type Dispatch, type ReactElement, type SetStateAction, useState} from 'react';

const NAME: string = 'StreamVibe';
const LOGO_URL: string = 'https://files.catbox.moe/txrqod.png';

/**
 * O logo do site. A imagem vem de fora: quando ela não chega, o nome escrito fica no
 * lugar.
 *
 * NOTA (dez/2026): criado no lugar das duas cópias do endereço (o cabeçalho e as telas
 * de conta), que mostravam uma imagem quebrada.
 */
export function Logo({className}: { className?: string }): ReactElement {
    const [missing, setMissing]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);

    return missing
        ? <span className={logoClasses.name}>{NAME}</span>
        : <img src={LOGO_URL} alt={NAME} className={className} onError={(): void => setMissing(true)}/>;
}
