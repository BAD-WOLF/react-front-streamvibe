import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {type KeyPairKind, KeyPairProblem, SettingGroup, SettingType} from '@shared/types/settings/index.ts';
import {formatDuration} from '@shared/utils/format.ts';

// NOTA (dez/2026): os textos do painel de configurações: o nome de cada
// grupo, a dica de cada formato, o que cada variável faz, o nome de cada
// opção e o de cada fonte (a API manda os nomes técnicos).

export function settingGroupLabel(t: Translation['t'], group: SettingGroup): string {
    switch (group) {
        case SettingGroup.Application:
            return t('Application');
        case SettingGroup.Security:
            return t('Security and sessions');
        case SettingGroup.Email:
            return t('Sending email');
        case SettingGroup.Integrations:
            return t('Integrations');
        case SettingGroup.Logging:
            return t('Log file');
        case SettingGroup.Front:
            return t('Front configuration');
        case SettingGroup.Other:
            return t('Other variables of the environment');
    }
}

/** Uma observação do grupo inteiro; null quando não há. */
export function settingGroupHint(t: Translation['t'], group: SettingGroup): string | null {
    switch (group) {
        case SettingGroup.Front:
            return t('The front reads these when it opens: a change shows after the page is reloaded. The allowed hosts are for the dev server of the front, which restarts by itself.');
        case SettingGroup.Logging:
            return t('Applies to the requests of the API; the console commands use the level of the environment.');
        case SettingGroup.Other:
            return t('Defined in the .env files or in the vault, but unknown to the panel: shown for checking, read-only and with the value hidden, as they may be secrets.');
        case SettingGroup.Application:
        case SettingGroup.Security:
        case SettingGroup.Email:
        case SettingGroup.Integrations:
            return null;
    }
}

export function settingTypeHint(t: Translation['t'], type: SettingType): string {
    switch (type) {
        case SettingType.Text:
            return t('Text in one line.');
        case SettingType.Boolean:
            return t('On or off.');
        case SettingType.Choice:
            return t('One of the options.');
        case SettingType.Url:
            return t('An address with http:// or https:// — {hostname} is the host the page was opened on.');
        case SettingType.Regex:
            return t('A regular expression that starts with ^ and ends with $ (without delimiters), or * for any origin.');
        case SettingType.HostList:
            return t('One host at a time: .example.com covers the subdomains, and * is any host.');
        case SettingType.OriginList:
            return t('One address at a time, like https://example.com.');
        case SettingType.Dsn:
            return t('A DSN like scheme://user:password@host:port.');
        case SettingType.SentryDsn:
            return t('The DSN of a Sentry project, like https://key@host/123. It is public: the browser of the visitors receives it.');
    }
}

/** O nome da configuração para gente; o da variável, numa que o front ainda não conhece. */
export function settingTitle(t: Translation['t'], name: string): string {
    switch (name) {
        case 'APP_ENV':
            return t('Environment');
        case 'FRONTEND_UI_DOMAIN':
            return t('Address of the site');
        case 'DATABASE_URL':
            return t('Address of the database');
        case 'APP_SECRET':
            return t('Main key of the API');
        case 'CORS_ALLOW_ORIGIN':
            return t('Sites that can call the API');
        case 'JWT_REFRESH_COOKIE_SECURE':
            return t('Login session only over HTTPS');
        case 'JWT_SECRET_KEY':
            return t('Private login key');
        case 'JWT_PUBLIC_KEY':
            return t('Public login key');
        case 'JWT_PASSPHRASE':
            return t('Passphrase of the login key');
        case 'MAILER_DSN':
            return t('Email server');
        case 'TMDB_TOKEN':
            return t('TMDB key');
        case 'MOVIE_CACHE_SECONDS':
            return t('How long the movies are kept (Redis)');
        case 'REDIS_URL':
            return t('Address of Redis');
        case 'SENTRY_DSN':
            return t('Error reports (Sentry)');
        case 'LOG_LEVEL':
            return t('Detail of the logs');
        case 'FRONT_API_URL':
            return t('Address of the API');
        case 'FRONT_ALLOWED_HOSTS':
            return t('Hosts of the dev server');
        case 'FRONT_CSP_CONNECT_SRC':
            return t('Allowed connections');
        case 'FRONT_CSP_IMG_SRC':
            return t('Allowed images');
        case 'FRONT_CSP_FRAME_SRC':
            return t('Allowed players and frames');
        case 'FRONT_SENTRY_DSN':
            return t('Error reports of the front (Sentry)');
        default:
            return name;
    }
}

/** O que a variável faz; "" para uma que o front ainda não conhece. */
export function settingDescription(t: Translation['t'], name: string): string {
    switch (name) {
        case 'APP_ENV':
            return t('The environment the API runs in.');
        case 'FRONTEND_UI_DOMAIN':
            return t('The address of the front in the links of the emails.');
        case 'DATABASE_URL':
            return t('The address of the database.');
        case 'APP_SECRET':
            return t('The key of the API: signatures, and the encryption of the secrets saved here.');
        case 'CORS_ALLOW_ORIGIN':
            return t('The origins that can call the API from a browser.');
        case 'JWT_REFRESH_COOKIE_SECURE':
            return t('The session cookie only over HTTPS.');
        case 'JWT_SECRET_KEY':
            return t('The private key that signs the login tokens.');
        case 'JWT_PUBLIC_KEY':
            return t('The public key that checks the login tokens.');
        case 'JWT_PASSPHRASE':
            return t('The passphrase of the private key.');
        case 'MAILER_DSN':
            return t('How the API sends email.');
        case 'TMDB_TOKEN':
            return t('The key of the movie database (TMDB).');
        case 'MOVIE_CACHE_SECONDS':
            return t('Redis keeps each answer of TMDB for this long, for everybody: the lists open faster, and a change in TMDB takes at most this long to show. Disabled, every request goes to TMDB.');
        case 'REDIS_URL':
            return t('The address of Redis, which keeps the answers of TMDB for a few minutes.');
        case 'SENTRY_DSN':
            return t('Where the errors of the API are reported (empty = off).');
        case 'LOG_LEVEL':
            return t('The lowest level written to the log file.');
        case 'FRONT_API_URL':
            return t('The address of the API for the front (empty = the one of its build).');
        case 'FRONT_ALLOWED_HOSTS':
            return t('The hosts the dev server of the front accepts.');
        case 'FRONT_CSP_CONNECT_SRC':
            return t('Other origins the front can call, besides the API.');
        case 'FRONT_CSP_IMG_SRC':
            return t('The origins of the images of the front, besides the API.');
        case 'FRONT_CSP_FRAME_SRC':
            return t('The origins of the frames of the front (the trailers).');
        case 'FRONT_SENTRY_DSN':
            return t('Where the errors of the front are reported (empty = off).');
        default:
            return '';
    }
}

/** O nome de uma opção para gente; a própria opção, quando ela já se explica (o nível dos logs). */
export function settingChoiceLabel(t: Translation['t'], locale: Locale, name: string, choice: string): string {
    const seconds: number = Number(choice);

    if (name !== 'MOVIE_CACHE_SECONDS' || Number.isNaN(seconds)) return choice;
    return seconds > 0 ? formatDuration(seconds, locale) : t('Disabled');
}

/** De onde vem um valor: "server", um arquivo .env, "vault", "default" ou "dotenv". */
export function sourceOriginLabel(t: Translation['t'], origin: string): string {
    switch (origin) {
        case 'server':
            return t('Variable of the server');
        case 'vault':
            return t('Vault of secrets');
        case 'default':
            return t('Default of the configuration');
        case 'dotenv':
            return t('Loaded by Dotenv');
        default:
            return origin;
    }
}

/** O que há de errado com um par de chaves do servidor. */
export function keyPairProblemText(t: Translation['t'], kind: KeyPairKind, problem: KeyPairProblem): string {
    return kind === 'jwt' ? loginKeysProblemText(t, problem) : vaultKeysProblemText(t, problem);
}

function loginKeysProblemText(t: Translation['t'], problem: KeyPairProblem): string {
    switch (problem) {
        case KeyPairProblem.Missing:
            return t('A file of the pair is missing: nobody can log in.');
        case KeyPairProblem.Locked:
            return t('The private file does not open with the passphrase of the environment: nobody can log in.');
        case KeyPairProblem.Mismatch:
            return t('The two files are not a pair: every login is refused.');
        case KeyPairProblem.Invalid:
        case KeyPairProblem.Unreadable:
            return t('The public file is not a valid key: every login is refused.');
    }
}

function vaultKeysProblemText(t: Translation['t'], problem: KeyPairProblem): string {
    switch (problem) {
        case KeyPairProblem.Missing:
            return t('A key of the vault is missing: without the private one, its secrets cannot be read.');
        case KeyPairProblem.Mismatch:
            return t('The two keys of the vault are not a pair: a new secret could not be read.');
        case KeyPairProblem.Unreadable:
            return t('A secret of the vault does not open with this pair.');
        case KeyPairProblem.Invalid:
        case KeyPairProblem.Locked:
            return t('A key of the vault is not in the format of Symfony.');
    }
}
