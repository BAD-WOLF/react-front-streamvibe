import {MovieCard} from '@content/home/components/MovieCard.tsx';
import {type MovieRow, useMovieRow} from '@content/home/hooks/useMovieRow.ts';
import type {MovieCardData} from '@content/types/MovieCardData.ts';
import {EmptyState} from '@shared/components/feedback/EmptyState.tsx';
import {ErrorMessage} from '@shared/components/feedback/ErrorMessage.tsx';
import {
    categorySectionAnimations, categorySectionClasses, categorySectionStyles, categorySectionTransitions
} from '@shared/styles/ts/home/CategorySectionStyles.ts';
import {movieCardStyles} from '@shared/styles/ts/home/MovieCardStyles.ts';
import {ChevronLeft, ChevronRight} from 'lucide-react';
import {motion, useInView} from 'motion/react';
import {type ReactElement, type ReactNode, type RefObject, useRef} from 'react';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router-dom';
import type {Translation} from '@i18n/translation.ts';
import {hasText} from '@shared/utils/guards.ts';

const PLACEHOLDER_COUNT: number = 8;
/** Cada card do carregamento pulsa um pouco depois do anterior. */
const SKELETON_DELAY: number = 120;

/**
 * Uma linha de filmes, que para sempre no começo de um card e mostra metade do
 * próximo na borda (useMovieRow).
 *
 * NOTA (dez/2026): `ranked` põe o número da posição em cada card (o Top 10).
 */
export function CategorySection({
    title, cards, ranked = false, loading = false, error = null, onRetry, actions, seeAllTo, hasMore = false, loadingMore = false, onLoadMore,
}: {
    title: string;
    cards: MovieCardData[];
    ranked?: boolean | undefined;
    loading?: boolean | undefined;
    error?: unknown;
    onRetry?: (() => void) | undefined;
    actions?: ReactNode;
    seeAllTo?: string | undefined;
    hasMore?: boolean | undefined;
    loadingMore?: boolean | undefined;
    onLoadMore?: (() => void) | undefined;
}): ReactElement {
    const {t}: Translation = useTranslation();
    const sectionRef: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement>(null);
    const isInView: boolean = useInView(sectionRef, {once: true, margin: "-100px"});
    const row: MovieRow = useMovieRow(title, cards.length);

    const showPlaceholders: boolean = loading && cards.length === 0;
    const place: (key: string, index: number, card: ReactElement) => ReactElement = (key: string, index: number, card: ReactElement): ReactElement => (
        ranked ? <div key={key} className={categorySectionClasses.ranked}><RankNumber rank={index + 1}/>{card}</div> : card
    );

    return (
        <section ref={sectionRef} className={categorySectionClasses.section}>
            <div className={categorySectionClasses.header}>
                <motion.h2
                    className={categorySectionClasses.title}
                    style={{
                        fontSize: categorySectionStyles.titleFontSize,
                        letterSpacing: categorySectionStyles.titleLetterSpacing,
                        filter: categorySectionStyles.titleFilter,
                    }}
                    initial={categorySectionAnimations.titleInitial}
                    animate={isInView ? categorySectionAnimations.titleAnimate : categorySectionAnimations.titleInitial}
                    transition={categorySectionTransitions.title}
                >
                    {title}
                </motion.h2>
                <div className={categorySectionClasses.headerActions}>
                    {actions}
                    {hasText(seeAllTo) && <Link className={categorySectionClasses.seeAll} to={seeAllTo}>{t('See all')}</Link>}
                </div>
            </div>

            {error !== null && error !== undefined && (
                <div className={categorySectionClasses.message}><ErrorMessage error={error} onRetry={onRetry}/></div>
            )}
            {!loading && error === null && cards.length === 0 && (
                <div className={categorySectionClasses.message}><EmptyState>{t('Nothing here yet.')}</EmptyState></div>
            )}

            {(showPlaceholders || cards.length > 0) && (
                <div className={`${categorySectionClasses.row} ${ranked ? categorySectionClasses.rankedRow : categorySectionClasses.plainRow}`} aria-busy={showPlaceholders}>
                    <div
                        ref={row.containerRef}
                        className={categorySectionClasses.scrollContainer}
                        style={{
                            gap: 'var(--gap)',
                            paddingInline: 'var(--edge)',
                            scrollPaddingInline: 'var(--edge)',
                            paddingBottom: categorySectionStyles.scrollPaddingBottom,
                            paddingTop: categorySectionStyles.scrollPaddingTop,
                            scrollSnapType: row.snapping ? 'x mandatory' : 'none',
                        }}
                        onScroll={row.onScroll}
                        onMouseDown={row.onMouseDown}
                        onMouseMove={row.onMouseMove}
                        onMouseLeave={row.onDragEnd}
                        onMouseUp={row.onDragEnd}
                        onClickCapture={row.onClickCapture}
                    >
                        {showPlaceholders
                            ? Array.from({length: PLACEHOLDER_COUNT}, (_: unknown, i: number): ReactElement => place(String(i), i, (
                                <div
                                    key={i}
                                    className={categorySectionClasses.skeleton}
                                    style={{width: movieCardStyles.width, height: movieCardStyles.height, animationDelay: `${i * SKELETON_DELAY}ms`}}
                                />
                            )))
                            : cards.map((card: MovieCardData, i: number): ReactElement => place(card.key, i, (
                                <MovieCard key={card.key} card={card} index={i} onExpanded={row.onExpanded}/>
                            )))}

                        {hasMore && onLoadMore !== undefined && (
                            <button
                                type="button"
                                className={categorySectionClasses.loadMore}
                                style={{minWidth: 'var(--card)'}}
                                disabled={loadingMore}
                                onClick={onLoadMore}
                            >
                                {loadingMore ? t('Loading...') : t('Load more')}
                            </button>
                        )}
                    </div>
                    {cards.length > 0 && (row.canGoBack || row.canGoForward) && (
                        <div className={categorySectionClasses.pages} aria-hidden="true">
                            {Array.from({length: row.pageCount}, (_: unknown, i: number): ReactElement => (
                                <span key={i} className={i === row.currentPage ? categorySectionClasses.currentPage : categorySectionClasses.page}/>
                            ))}
                        </div>
                    )}
                    {row.canGoBack && (
                        <button
                            type="button"
                            className={`${categorySectionClasses.arrow} ${categorySectionClasses.arrowBack}`}
                            aria-label={t('See previous movies')}
                            onClick={(): void => row.page(-1)}
                        >
                            <ChevronLeft aria-hidden="true"/>
                        </button>
                    )}
                    {row.canGoForward && (
                        <button
                            type="button"
                            className={`${categorySectionClasses.arrow} ${categorySectionClasses.arrowForward}`}
                            aria-label={t('See next movies')}
                            onClick={(): void => row.page(1)}
                        >
                            <ChevronRight aria-hidden="true"/>
                        </button>
                    )}
                </div>
            )}
        </section>
    );
}

/** O número da posição, em contorno, estreitado para caber no espaço dele (até o 10). */
function RankNumber({rank}: { rank: number }): ReactElement {
    return (
        <svg className={categorySectionClasses.rank} viewBox="0 0 180 348" preserveAspectRatio="xMaxYMax meet" role="img" aria-label={String(rank)}>
            <text x="177" y="342" fontSize="350" strokeWidth="4" textAnchor="end" textLength="170" lengthAdjust="spacingAndGlyphs">
                {rank}
            </text>
        </svg>
    );
}
