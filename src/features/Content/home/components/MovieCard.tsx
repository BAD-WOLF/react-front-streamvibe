import {type CardPreview, useCardPreview} from '@content/home/hooks/useCardPreview.ts';
import {TrailerPlayer} from '@content/movies/components/TrailerPlayer.tsx';
import {TrailerSoundButton} from '@content/movies/components/TrailerSoundButton.tsx';
import {useTrailerStage} from '@content/movies/hooks/useTrailerStage.ts';
import {STAGE_RANK} from '@content/movies/utils/trailerStage.ts';
import type {MovieCardData} from '@content/types/MovieCardData.ts';
import {
    movieCardAnimations, movieCardClasses, movieCardStyles, movieCardTransitions
} from '@shared/styles/ts/home/MovieCardStyles.ts';
import type {MovieVideo} from '@shared/types/movie/index.ts';
import {motion, type MotionStyle, useInView} from 'motion/react';
import {type Dispatch, type PointerEvent, type ReactElement, type ReactNode, type RefObject, type SetStateAction, useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router-dom';
import type {Translation} from '@i18n/translation.ts';
import {hasText} from '@shared/utils/guards.ts';

/**
 * NOTA (dez/2026): nas linhas, o mouse parado num card confere se há trailer no
 * idioma da tela; havendo, o card abre na horizontal já tocando, com som, no
 * lugar do "Ver detalhes". Para quando o mouse sai ou o card sai da tela. Clicar
 * em qualquer ponto, até no trailer, abre o filme; só o botão do som não abre.
 */
export function MovieCard({card, index, fluid = false, onExpanded}: {
    card: MovieCardData;
    index: number;
    /** true: fills the grid cell (lists); false: fixed width (horizontal rows) */
    fluid?: boolean | undefined;
    /** the card opened to play its trailer; null: it closed */
    onExpanded?: ((element: HTMLElement | null) => void) | undefined;
}): ReactElement {
    const {t}: Translation = useTranslation();
    const [isHovered, setIsHovered]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const cardRef: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement>(null);
    const isInView: boolean = useInView(cardRef, {once: true, margin: "-50px"});
    const isOnScreen: boolean = useInView(cardRef, {amount: 0.4});
    const [isPlaying, setIsPlaying]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const {trailer, discard}: CardPreview = useCardPreview(card.movieId, !fluid && isHovered && isOnScreen);
    const expanded: boolean = trailer !== null;

    const onExpandedRef: RefObject<typeof onExpanded> = useRef<typeof onExpanded>(onExpanded);
    useEffect((): void => {
        onExpandedRef.current = onExpanded;
    });
    useEffect((): (() => void) | undefined => {
        if (!expanded) return undefined;
        onExpandedRef.current?.(cardRef.current);

        return (): void => onExpandedRef.current?.(null);
    }, [expanded]);

    const size: MotionStyle = fluid
        ? {width: movieCardStyles.fluidWidth, aspectRatio: movieCardStyles.fluidAspectRatio}
        : {width: expanded ? movieCardStyles.expandedWidth : movieCardStyles.width, height: movieCardStyles.height};
    const meta: string = [card.year, card.subtitle].filter(Boolean).join(' · ');

    const content: ReactNode = (
        <>
            <div className={movieCardClasses.backgroundOverlay} style={{background: movieCardStyles.backgroundOverlay}}/>

            {hasText(card.imageUrl) ? (
                <img className={movieCardClasses.poster} src={card.imageUrl} alt={card.title} loading="lazy" draggable={false}/>
            ) : (
                <div className={movieCardClasses.content}>
                    <p className={movieCardClasses.title} style={{fontSize: movieCardStyles.titleFontSize}}>{card.title}</p>
                </div>
            )}

            {trailer !== null && (
                <CardTrailer key={trailer.id} trailer={trailer} imageUrl={card.wideImageUrl} onShowing={setIsPlaying} onFailed={discard}/>
            )}

            {card.rating !== null && <span className={movieCardClasses.rating}>{card.rating}%</span>}

            <div className={movieCardClasses.caption}>
                <p className={movieCardClasses.captionTitle}>{card.title}</p>
                {meta !== '' && <p className={movieCardClasses.captionMeta}>{meta}</p>}
            </div>

            {hasText(card.to) && !expanded && (
                <motion.div
                    className={movieCardClasses.hoverOverlay}
                    initial={{opacity: 0}}
                    animate={{opacity: isHovered ? 1 : 0}}
                    transition={movieCardTransitions.hover}
                >
                    <span className={movieCardClasses.hoverText} style={{fontSize: movieCardStyles.hoverTextFontSize}}>{t('View Details')}</span>
                </motion.div>
            )}
        </>
    );

    return (
        <motion.div
            ref={cardRef}
            className={fluid ? movieCardClasses.container : `${movieCardClasses.container} ${movieCardClasses.row}`}
            style={{
                ...size,
                background: movieCardStyles.background,
                boxShadow: movieCardStyles.boxShadow,
                margin: movieCardStyles.margin,
                padding: movieCardStyles.padding,
            }}
            // Só o mouse: um toque na tela é para abrir o filme.
            onPointerEnter={(event: PointerEvent<HTMLDivElement>): void => setIsHovered(event.pointerType === 'mouse')}
            onPointerLeave={(): void => setIsHovered(false)}
            whileHover={expanded ? movieCardAnimations.expanded : movieCardAnimations.hover}
            whileTap={movieCardAnimations.tap}
            initial={movieCardAnimations.initial}
            animate={isInView ? movieCardAnimations.animate : movieCardAnimations.notInView}
            transition={{
                duration: movieCardTransitions.main.duration,
                delay: Math.min(index, 12) * movieCardTransitions.main.delay,
                ease: movieCardTransitions.main.ease
            }}
        >
            {hasText(card.to) ? (
                <Link to={card.to} className={movieCardClasses.link} draggable={false} aria-label={card.title}>{content}</Link>
            ) : content}
            {isPlaying && <TrailerSoundButton className={movieCardClasses.soundButton} iconClassName="w-4 h-4"/>}
        </motion.div>
    );
}

/** O card aberto: a imagem horizontal do filme e, por cima, o trailer. */
function CardTrailer({trailer, imageUrl, onShowing, onFailed}: {
    trailer: MovieVideo;
    imageUrl: string | null | undefined;
    onShowing: (showing: boolean) => void;
    onFailed: () => void;
}): ReactElement {
    const hasStage: boolean = useTrailerStage(true, STAGE_RANK.card);

    return (
        <>
            {hasText(imageUrl) && <img className={movieCardClasses.poster} src={imageUrl} alt="" draggable={false}/>}
            <TrailerPlayer video={trailer} playing={hasStage} className={movieCardClasses.previewFrame} onShowing={onShowing} onFailed={onFailed}/>
        </>
    );
}
