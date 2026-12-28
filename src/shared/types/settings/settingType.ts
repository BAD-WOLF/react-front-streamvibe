// NOTA (dez/2026): o formato do valor de uma configuração. Espelho do
// App\Domain\Setting\ValueObject\SettingType da API (os mesmos valores); quem
// confere o valor é a API, o front só escolhe o campo e a dica.
export enum SettingType {
    Text = 'text',
    Boolean = 'boolean',
    Choice = 'choice',
    Url = 'url',
    Regex = 'regex',
    HostList = 'host_list',
    OriginList = 'origin_list',
    Dsn = 'dsn',
    SentryDsn = 'sentry_dsn',
}
