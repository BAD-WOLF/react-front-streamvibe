// NOTA (dez/2026): o sorteio das personagens e a escolha de vê-las ou não.

const FILES: Record<string, string> = import.meta.glob<string>('../../shared/assets/characters/*.{webp,png,svg,gif}', {
    eager: true, query: '?url', import: 'default',
});

/** As imagens da pasta src/shared/assets/characters (fora do git). */
const IMAGES: readonly string[] = Object.values(FILES);

export const HAS_CHARACTERS: boolean = IMAGES.length > 0;

const STORAGE_KEY: string = 'streamvibe.characters';

/** `amount` imagens diferentes, em ordem aleatória (menos, se a pasta tiver menos). */
export function drawImages(amount: number): string[] {
    const left: string[] = [...IMAGES];
    const drawn: string[] = [];
    while (drawn.length < amount && left.length > 0) {
        drawn.push(...left.splice(randomBelow(left.length), 1));
    }
    return drawn;
}

/** Um inteiro de 0 até `limit` - 1. */
export function randomBelow(limit: number): number {
    return Math.floor(Math.random() * limit);
}

/** Ligadas, a não ser que a pessoa as tenha desligado neste navegador. */
export function charactersWanted(): boolean {
    try {
        return localStorage.getItem(STORAGE_KEY) !== 'off';
    } catch {
        return true;
    }
}

export function rememberCharactersWanted(wanted: boolean): void {
    try {
        localStorage.setItem(STORAGE_KEY, wanted ? 'on' : 'off');
    } catch {
        // storage indisponível (modo privado): só não lembra a escolha
    }
}
