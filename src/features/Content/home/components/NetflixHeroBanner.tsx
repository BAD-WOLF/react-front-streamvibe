import {TrailerPlayer} from '@content/movies/components/TrailerPlayer.tsx';
import {TrailerSoundButton} from '@content/movies/components/TrailerSoundButton.tsx';
import {useTrailer} from '@content/movies/hooks/useTrailer.ts';
import {type TrailerSoundState, useTrailerSound} from '@content/movies/hooks/useTrailerSound.ts';
import {useTrailerStage} from '@content/movies/hooks/useTrailerStage.ts';
import {STAGE_RANK} from '@content/movies/utils/trailerStage.ts';
import {ImageWithFallback} from '@layout/figma/ImageWithFallback.tsx';
import {paths} from '@shared/routing/paths.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {
    netflixHeroBannerAnimations, netflixHeroBannerClasses, netflixHeroBannerConstants, netflixHeroBannerStyles,
    netflixHeroBannerTransitions
} from '@shared/styles/ts/home/NetflixHeroBannerStyles.ts';
import type {MovieListItem, MovieVideo} from '@shared/types/movie/index.ts';
import {Info, Play} from 'lucide-react';
import {AnimatePresence, motion, useInView} from 'motion/react';
import {type Dispatch, type ReactElement, type RefObject, type SetStateAction, useCallback, useEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router-dom';
import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import type {NonEmptyArray} from '@shared/utils/guards.ts';

/** De quanto em quanto tempo o relógio do banner anda. */
const TICK: number = 250;

/**
 * NOTA (nov/2026): o banner mostra os filmes em alta de verdade (backdrop_url
 * da API) e, depois de alguns segundos, o trailer do filme
 * (GET /movies/{id}/videos). O TMDB só tem vídeos do YouTube, então o <video>
 * virou um iframe do YouTube.
 *
 * NOTA (dez/2026): o relógio do banner só anda com ele à vista e com a vez de
 * tocar (useTrailerStage): fora da tela, com a aba escondida, com um card ou a
 * janela do trailer tocando, tudo para, e depois continua de onde estava.
 */
export function NetflixHeroBanner({movies, onPlay}: {
    /** pelo menos um filme: o banner sempre tem o que mostrar */
    movies: NonEmptyArray<MovieListItem>;
    onPlay: (movie: MovieListItem, trailer: MovieVideo | null) => void;
}): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const {sound}: TrailerSoundState = useTrailerSound();
    const [currentIndex, setCurrentIndex]: [number, Dispatch<SetStateAction<number>>] = useState<number>(0);
    /** quanto tempo (ms) o filme atual já ficou à vista */
    const [watched, setWatched]: [number, Dispatch<SetStateAction<number>>] = useState<number>(0);
    /** o trailer deste filme já foi visto na janela, ou não toca */
    const [isDone, setIsDone]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const [isVideoPlaying, setIsVideoPlaying]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);

    const bannerRef: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement>(null);
    const isInViewport: boolean = useInView(bannerRef, {amount: 0.5, initial: true}); // 50% do banner precisa estar visível
    const hasStage: boolean = useTrailerStage(isInViewport, STAGE_RANK.banner);

    const currentMovie: MovieListItem = movies[currentIndex % movies.length] ?? movies[0];
    const trailer: MovieVideo | null = useTrailer(currentMovie.id).data;
    const {MAX_VIDEO_DURATION, BANNER_DURATION, AUTO_PLAY_DELAY}: typeof netflixHeroBannerConstants = netflixHeroBannerConstants;
    // O trailer entra depois de AUTO_PLAY_DELAY e toca no máximo MAX_VIDEO_DURATION segundos.
    const isTrailerDue: boolean = !isDone && watched >= AUTO_PLAY_DELAY && watched < AUTO_PLAY_DELAY + MAX_VIDEO_DURATION * 1000;

    const goTo: (index: number) => void = useCallback((index: number): void => {
        setCurrentIndex(index);
        setWatched(0);
        setIsDone(false);
    }, []);

    useEffect((): (() => void) | undefined => {
        if (!hasStage) return undefined;
        let last: number = performance.now();
        const interval: ReturnType<typeof setInterval> = setInterval((): void => {
            const now: number = performance.now();
            const passed: number = now - last;
            last = now;
            setWatched((before: number): number => before + passed);
        }, TICK);

        return (): void => clearInterval(interval);
    }, [hasStage]);

    useEffect((): void => {
        if (watched >= BANNER_DURATION) goTo((currentIndex + 1) % movies.length);
    }, [watched, currentIndex, movies.length, BANNER_DURATION, goTo]);

    const shade: string = isVideoPlaying ? netflixHeroBannerClasses.shadePlaying : netflixHeroBannerClasses.shade;

    return (
        <div ref={bannerRef} className={netflixHeroBannerClasses.container} style={{marginBottom: netflixHeroBannerStyles.marginBottom}}>
            {/* Background - Poster/Video */}
            <AnimatePresence mode="wait" initial={false}>
                <motion.div
                    key={currentMovie.id}
                    className={netflixHeroBannerClasses.backgroundContainer}
                    initial={netflixHeroBannerAnimations.backgroundInitial}
                    animate={netflixHeroBannerAnimations.backgroundAnimate}
                    exit={netflixHeroBannerAnimations.backgroundExit}
                    transition={netflixHeroBannerTransitions.background}
                >
                    {/* Poster Image */}
                    <motion.div
                        className={netflixHeroBannerClasses.posterContainer}
                        animate={{opacity: isVideoPlaying ? 0 : netflixHeroBannerAnimations.posterAnimate.opacity}}
                        transition={netflixHeroBannerTransitions.poster}
                    >
                        <ImageWithFallback
                            src={currentMovie.backdrop_url ?? currentMovie.poster_url ?? undefined}
                            alt={currentMovie.title}
                            className={netflixHeroBannerClasses.poster}
                        />
                    </motion.div>

                    {/* Video Layer: aparece quando o trailer está mesmo rodando */}
                    {isTrailerDue && trailer !== null && (
                        <div className={netflixHeroBannerClasses.trailerContainer}>
                            <TrailerPlayer
                                video={trailer}
                                playing={hasStage}
                                className={netflixHeroBannerClasses.trailerFrame}
                                onShowing={setIsVideoPlaying}
                                onFailed={(): void => setIsDone(true)}
                            />
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>

            {/* Gradientes de overlay - Otimizado para legibilidade */}
            <div className={`${netflixHeroBannerClasses.gradientOverlay1} ${shade}`}/>
            <div className={netflixHeroBannerClasses.gradientOverlay2}/>
            <div className={`${netflixHeroBannerClasses.gradientOverlay3} ${shade}`}/>

            {/* Overlay escuro adicional para mobile */}
            <div className={netflixHeroBannerClasses.mobileOverlay}/>

            {/* Video Playing Indicator & Mute Button */}
            {isVideoPlaying && (
                <motion.div
                    className={netflixHeroBannerClasses.videoControlsContainer}
                    initial={netflixHeroBannerAnimations.videoControlsInitial}
                    animate={netflixHeroBannerAnimations.videoControlsAnimate}
                    exit={netflixHeroBannerAnimations.videoControlsExit}
                    transition={netflixHeroBannerTransitions.videoControls}
                >
                    {/* Now Playing Badge; com o som bloqueado pelo navegador, como ligá-lo */}
                    <motion.div
                        className={sound === 'waiting' ? netflixHeroBannerClasses.soundHint : netflixHeroBannerClasses.nowPlayingBadge}
                        initial={netflixHeroBannerAnimations.nowPlayingInitial}
                        animate={netflixHeroBannerAnimations.nowPlayingAnimate}
                        transition={netflixHeroBannerTransitions.nowPlaying}
                    >
                        {sound !== 'waiting' && <div className={netflixHeroBannerClasses.nowPlayingDot}/>}
                        <span className={netflixHeroBannerClasses.nowPlayingText}>
                            {sound === 'waiting' ? t('Click anywhere to hear it') : t('NOW PLAYING')}
                        </span>
                    </motion.div>

                    {/* Mute/Unmute Button */}
                    <TrailerSoundButton className={netflixHeroBannerClasses.muteButton} iconClassName="w-5 h-5 sm:w-6 sm:h-6"/>
                </motion.div>
            )}

            {/* Conteúdo */}
            <div className={netflixHeroBannerClasses.contentContainer}>
                <div className={netflixHeroBannerClasses.contentInner}>
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                            key={currentMovie.id}
                            initial={netflixHeroBannerAnimations.contentInitial}
                            animate={netflixHeroBannerAnimations.contentAnimate}
                            exit={netflixHeroBannerAnimations.contentExit}
                            transition={netflixHeroBannerTransitions.content}
                            className={netflixHeroBannerClasses.contentWrapper}
                        >
                            {/* Título */}
                            <motion.h1
                                className={netflixHeroBannerClasses.title}
                                style={{textShadow: netflixHeroBannerStyles.titleTextShadow}}
                                initial={netflixHeroBannerAnimations.titleInitial}
                                animate={isVideoPlaying ? netflixHeroBannerAnimations.titlePlaying : netflixHeroBannerAnimations.titleAnimate}
                                transition={netflixHeroBannerTransitions.title}
                            >
                                {currentMovie.title}
                            </motion.h1>

                            <div className={netflixHeroBannerClasses.meta}>
                                {currentMovie.vote_count > 0 && (
                                    <span className={netflixHeroBannerClasses.metaRating}>{currentMovie.rating_percentage}%</span>
                                )}
                                {currentMovie.release_year !== null && <span>{currentMovie.release_year}</span>}
                            </div>

                            {/* Descrição: recolhe com o trailer rodando, para ele aparecer mais */}
                            <motion.div
                                className="overflow-hidden"
                                initial={false}
                                animate={isVideoPlaying ? netflixHeroBannerAnimations.synopsisPlaying : netflixHeroBannerAnimations.synopsisAnimate}
                                transition={isVideoPlaying ? netflixHeroBannerTransitions.synopsisPlaying : netflixHeroBannerTransitions.synopsis}
                            >
                                <motion.p
                                    className={netflixHeroBannerClasses.description}
                                    style={{textShadow: netflixHeroBannerStyles.descriptionTextShadow}}
                                    initial={netflixHeroBannerAnimations.descriptionInitial}
                                    animate={netflixHeroBannerAnimations.descriptionAnimate}
                                    transition={netflixHeroBannerTransitions.description}
                                >
                                    {currentMovie.formatted_overview ?? currentMovie.overview}
                                </motion.p>
                            </motion.div>

                            {/* Botões de Ação */}
                            <motion.div
                                className={netflixHeroBannerClasses.buttonsContainer}
                                initial={netflixHeroBannerAnimations.buttonsInitial}
                                animate={netflixHeroBannerAnimations.buttonsAnimate}
                                transition={netflixHeroBannerTransitions.buttons}
                            >
                                {/* Botão Assistir: o trailer em tela cheia, com som */}
                                <motion.button
                                    type="button"
                                    className={netflixHeroBannerClasses.playButton}
                                    whileHover={netflixHeroBannerAnimations.hover}
                                    whileTap={netflixHeroBannerAnimations.tap}
                                    onClick={(): void => {
                                        setIsDone(true);
                                        onPlay(currentMovie, trailer);
                                    }}
                                >
                                    <Play className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 fill-current"/>
                                    <span className="text-xs sm:text-sm md:text-base font-semibold">{t('Watch trailer')}</span>
                                </motion.button>

                                {/* Botão Mais Informações */}
                                <motion.div whileHover={netflixHeroBannerAnimations.hover} whileTap={netflixHeroBannerAnimations.tap}>
                                    <Link to={paths.movie(locale, currentMovie.id)} className={netflixHeroBannerClasses.infoButton}>
                                        <Info className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6"/>
                                        <span className="text-xs sm:text-sm md:text-base font-semibold">{t('More info')}</span>
                                    </Link>
                                </motion.div>
                            </motion.div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>

            {/* Progress Indicators - Dots */}
            <div className={netflixHeroBannerClasses.progressContainer}>
                {movies.map((movie: MovieListItem, index: number): ReactElement => (
                    <button
                        key={movie.id}
                        type="button"
                        onClick={index === currentIndex ? undefined : (): void => goTo(index)}
                        className={netflixHeroBannerClasses.progressButton}
                        aria-label={`${t('Go to slide')} ${index + 1}`}
                    >
                        {/* Background dot */}
                        <div className={netflixHeroBannerClasses.progressDot}/>

                        {/* Active indicator */}
                        {index === currentIndex && (
                            <motion.div
                                className={netflixHeroBannerClasses.progressActive}
                                initial={netflixHeroBannerAnimations.progressActiveInitial}
                                animate={netflixHeroBannerAnimations.progressActiveAnimate}
                                transition={netflixHeroBannerTransitions.progressActive}
                            />
                        )}
                    </button>
                ))}
            </div>

            {/* Loading Progress Bar */}
            <div className={netflixHeroBannerClasses.progressBarContainer}>
                <div key={currentMovie.id} className={netflixHeroBannerClasses.progressBar} style={{transform: `scaleX(${Math.min(1, watched / BANNER_DURATION)})`}}/>
            </div>

            {/* Fade to content transition - Gradiente mais suave */}
            <div className={netflixHeroBannerClasses.fadeTransition} style={{background: netflixHeroBannerStyles.fadeTransitionBackground}}/>
        </div>
    );
}
