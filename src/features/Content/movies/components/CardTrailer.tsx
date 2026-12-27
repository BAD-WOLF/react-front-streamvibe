import {TrailerPlayer} from '@content/movies/components/TrailerPlayer.tsx';
import {useTrailerStage} from '@content/movies/hooks/useTrailerStage.ts';
import {STAGE_RANK} from '@content/movies/utils/trailerStage.ts';
import {movieCardClasses} from '@shared/styles/ts/home/MovieCardStyles.ts';
import type {MovieVideo} from '@shared/types/movie/index.ts';
import {hasText} from '@shared/utils/guards.ts';
import type {ReactElement} from 'react';

/** O que se vê num card aberto: a imagem horizontal do filme e, por cima, o trailer. */
export function CardTrailer({trailer, imageUrl, onShowing, onFailed}: {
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
