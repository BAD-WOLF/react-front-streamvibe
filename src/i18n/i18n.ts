import {isLocale, type Locale, preferredLocale} from '@i18n/locales.ts';
import i18n, {type BackendModule, type ReadCallback, type ResourceKey} from 'i18next';
import {initReactI18next} from 'react-i18next';

type CatalogFile = {
    namespace: string;
    language: string;
    download: () => Promise<ResourceKey>;
};

/**
 * Os catálogos, em translations/<namespace>.<locale>.(json|yaml|yml), gerados
 * pelo `yarn i18n:extract`.
 *
 * NOTA (dez/2026): só o do idioma da tela é baixado; o de outro idioma, quando
 * a pessoa troca. Os três iam juntos, em toda abertura.
 */
const catalogs: CatalogFile[] = Object.entries(import.meta.glob<ResourceKey>('../../translations/**/*.{json,yaml,yml}', {import: 'default'}))
    .flatMap(([path, download]: [string, () => Promise<ResourceKey>]): CatalogFile[] => {
        const file: string = path.split('/').pop() ?? '';   // ex.: messages.pt_BR.json
        const [namespace, language]: (string | undefined)[] = file.replace(/\.(json|ya?ml)$/i, '').split('.');

        // um arquivo sem idioma no nome (ex.: locales.json, a lista de idiomas) não é catálogo
        return namespace === undefined || language === undefined ? [] : [{namespace, language, download}];
    });

const catalogBackend: BackendModule = {
    type: 'backend',
    init: (): void => undefined,
    read: (language: string, namespace: string, callback: ReadCallback): void => {
        const catalog: CatalogFile | undefined = catalogs.find((file: CatalogFile): boolean => file.language === language && file.namespace === namespace);
        if (catalog === undefined) {
            callback(new Error(`There is no ${namespace} catalog in ${language}`), false);
            return;
        }
        catalog.download().then(
            (texts: ResourceKey): void => callback(null, texts),
            (failure: unknown): void => callback(failure instanceof Error ? failure : new Error(String(failure)), true),
        );
    },
};

function initialLanguage(): Locale {
    const candidate: string | undefined = window.location.pathname.split('/')[1];
    return isLocale(candidate) ? candidate : preferredLocale();
}

// NOTA (nov/2026): keySeparator ' ' e nsSeparator false, iguais ao
// i18next-parser.config.cjs. Sem o nsSeparator, uma chave com ":" (ex.:
// "Strength:") virava nome de namespace e nunca era traduzida.
// NOTA (dez/2026): sem fallbackLng: a chave já é o texto em inglês, e o
// catálogo em inglês seria baixado também por quem usa outro idioma.
export const i18nReady: Promise<void> = i18n
    .use(catalogBackend)
    .use(initReactI18next)
    .init({
        lng: initialLanguage(),
        fallbackLng: false,
        load: 'currentOnly',
        maxRetries: 2, // uma falha de um instante; mais que isso, a tela esperaria demais
        ns: [...new Set<string>(catalogs.map(({namespace}: CatalogFile): string => namespace))],
        defaultNS: 'messages',
        keySeparator: ' ',
        nsSeparator: false,
        interpolation: {escapeValue: false},
        debug: false, // Use true for i18n debugging
    })
    .then((): void => undefined);

export default i18n;
