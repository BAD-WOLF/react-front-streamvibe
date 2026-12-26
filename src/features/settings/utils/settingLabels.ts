import type {Translation} from '@i18n/translation.ts';
import {SettingGroup, SettingType} from '@shared/types/settings/index.ts';

// NOTA (dez/2026): os textos do painel de configurações: o nome de cada
// grupo, a dica de cada formato, o que cada variável faz e o nome de cada
// fonte (a API manda os nomes técnicos).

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
            return t('A regular expression without delimiters, or * for any origin.');
        case SettingType.HostList:
            return t('Host names separated by commas (.example.com covers the subdomains), or * for any host.');
        case SettingType.OriginList:
            return t('Origins like https://example.com, separated by commas.');
        case SettingType.Dsn:
            return t('A DSN like scheme://user:password@host:port.');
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
        default:
            return '';
    }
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
