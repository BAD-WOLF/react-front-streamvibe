import {type TrailerSoundState, useTrailerSound} from '@content/movies/hooks/useTrailerSound.ts';
import type {Translation} from '@i18n/translation.ts';
import {netflixHeroBannerAnimations} from '@shared/styles/ts/home/NetflixHeroBannerStyles.ts';
import {Volume2, VolumeX} from 'lucide-react';
import {motion} from 'motion/react';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';

/** Liga e desliga o som dos trailers da home (de todos: o som é um só). */
export function TrailerSoundButton({className, iconClassName}: { className: string; iconClassName: string }): ReactElement {
    const {t}: Translation = useTranslation();
    const {sound, toggle}: TrailerSoundState = useTrailerSound();

    return (
        <motion.button
            type="button"
            className={className}
            onClick={toggle}
            whileHover={netflixHeroBannerAnimations.hover}
            whileTap={netflixHeroBannerAnimations.tap}
            aria-label={sound === 'on' ? t('Turn sound off') : t('Turn sound on')}
        >
            {sound === 'on' ? <Volume2 className={iconClassName}/> : <VolumeX className={iconClassName}/>}
        </motion.button>
    );
}
