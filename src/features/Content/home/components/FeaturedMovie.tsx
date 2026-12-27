import {type CardPreview, useCardPreview} from '@content/home/hooks/useCardPreview.ts';
import {CardTrailer} from '@content/movies/components/CardTrailer.tsx';
import {TrailerSoundButton} from '@content/movies/components/TrailerSoundButton.tsx';
import {type OpenedBox, useOpenedBox} from '@content/movies/hooks/useOpenedBox.ts';
import {
    featuredMovieAnimations, featuredMovieClasses, featuredMovieTransitions
} from '@shared/styles/ts/home/FeaturedMovieStyles.ts';
import {movieCardClasses, movieCardStyles} from '@shared/styles/ts/home/MovieCardStyles.ts';
import type {MovieListItem} from '@shared/types/movie/index.ts';
import {motion, useInView} from 'motion/react';
import {type Dispatch, type PointerEvent, type ReactElement, type RefObject, type SetStateAction, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {hasText} from '@shared/utils/guards.ts';

// NOTA (nov/2026): o card de destaque passou a receber um filme da API. A
// camada de vídeo (mp4) saiu: o TMDB só tem vídeos do YouTube.
// NOTA (dez/2026): com o mouse em cima, toca o trailer, como os outros cards (MovieCard).
export function FeaturedMovie({movie, index, to}: { movie: MovieListItem; index: number; to: string }): ReactElement {
    const [isHovered, setIsHovered]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const [isPlaying, setIsPlaying]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const placeRef: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement>(null);
    const isOnScreen: boolean = useInView(placeRef, {amount: 0.4});
    const {trailer, discard}: CardPreview = useCardPreview(movie.id, isHovered && isOnScreen);
    const box: OpenedBox | null = useOpenedBox(placeRef, trailer !== null);
    const image: string | null = movie.backdrop_url ?? movie.poster_url;

    return (
        <div ref={placeRef} className={featuredMovieClasses.place}>
            <motion.div
                className={featuredMovieClasses.container}
                style={box ?? movieCardStyles.closedBox}
                // Só o mouse: um toque na tela é para abrir o filme.
                onPointerEnter={(event: PointerEvent<HTMLDivElement>): void => setIsHovered(event.pointerType === 'mouse')}
                onPointerLeave={(): void => setIsHovered(false)}
                whileHover={trailer !== null ? featuredMovieAnimations.expanded : featuredMovieAnimations.hover}
                whileTap={featuredMovieAnimations.tap}
                initial={featuredMovieAnimations.initial}
                animate={featuredMovieAnimations.animate}
                transition={{
                    duration: featuredMovieTransitions.main.duration, delay: index * featuredMovieTransitions.main.delay
                }}
            >
                <Link to={to} className="block w-full h-full" aria-label={movie.title}>
                    {/* Poster Layer */}
                    {hasText(image) && (
                        <motion.img
                            src={image}
                            alt={movie.title}
                            className={featuredMovieClasses.poster}
                            initial={featuredMovieAnimations.posterInitial}
                            animate={{opacity: isHovered ? 1 : featuredMovieAnimations.posterInitial.opacity}}
                            transition={featuredMovieTransitions.poster}
                        />
                    )}

                    {trailer !== null && (
                        <CardTrailer key={trailer.id} trailer={trailer} imageUrl={null} onShowing={setIsPlaying} onFailed={discard}/>
                    )}

                    {/* Bottom Overlay with Text */}
                    <div className={featuredMovieClasses.overlay}>
                        <h3 className={featuredMovieClasses.title}>{movie.title}</h3>
                        <p className={featuredMovieClasses.description}>{movie.formatted_overview ?? movie.overview}</p>
                    </div>
                </Link>
                {isPlaying && <TrailerSoundButton className={movieCardClasses.soundButton} iconClassName="w-4 h-4"/>}
            </motion.div>
        </div>
    );
}
