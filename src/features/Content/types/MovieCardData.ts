// What a MovieCard shows: a movie of a list, a credit of a person (movie or TV)...
export type MovieCardData = {
    key: string;
    title: string;
    imageUrl: string | null;
    /** the same image in a smaller file, for the browser to pick (posterSet) */
    smallImageUrl?: string | null | undefined;
    /** horizontal image, for the card opened to play its trailer */
    wideImageUrl?: string | null | undefined;
    year: number | null;
    /** rating_percentage (0 to 100); null when nobody voted yet */
    rating: number | null;
    /** character, job, number of episodes... */
    subtitle?: string | null | undefined;
    /** the movie whose trailer the card may play (TV shows have none) */
    movieId?: number | undefined;
    /** link to the details page (TV shows have none in the API) */
    to?: string | undefined;
};
