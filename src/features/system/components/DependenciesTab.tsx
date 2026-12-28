import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {Notice} from '@shared/components/feedback/Notice.tsx';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {systemClasses} from '@shared/styles/ts/system/SystemStyles.ts';
import type {CacheServerStatus, DatabaseStatus, DependenciesStatus, ExternalServiceStatus, MailServerStatus} from '@shared/types/system/index.ts';
import {formatBytes, formatDuration} from '@shared/utils/format.ts';
import {Fact, Missing, PanelPending, ReadAt, StatusFlag} from '@system/components/PanelParts.tsx';
import {type PanelData, type PanelTabProps, usePanelData} from '@system/hooks/usePanelData.ts';
import {getDependenciesStatus} from '@system/services/system.service.ts';
import {formatMilliseconds, formatNumber, formatPercent} from '@system/utils/systemFormat.ts';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';

/** Cada leitura vai ao TMDB: com a atualização automática, a cada 30 s. */
const REFRESH_MS: number = 30_000;

/**
 * A aba Dependências (GET /system/dependencies): o banco de dados (latência,
 * versão, tamanho, conexões, migrations), o TMDB, o servidor de email e o
 * Redis, conferidos na hora.
 *
 * NOTA (nov/2026): criado com o painel do sistema (ROLE_DEV).
 *
 * NOTA (dez/2026): o servidor de email e o Redis.
 */
export function DependenciesTab(props: PanelTabProps): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const dependencies: PanelData<DependenciesStatus> = usePanelData<DependenciesStatus>(
        async (signal: AbortSignal): Promise<DependenciesStatus> => (await getDependenciesStatus(locale, signal)).data,
        locale,
        {intervalMs: REFRESH_MS},
        props,
    );

    if (dependencies.data === null) return <PanelPending data={dependencies}/>;

    return (
        <div className="space-y-6">
            <ReadAt data={dependencies}/>
            <p className={systemClasses.cardText}>
                {t('Checked on the spot: SELECT 1 on the database, GET /3/authentication on TMDB (up to 5 s), the greeting and login of the email server, without sending anything, and the numbers of Redis.')}
            </p>
            <div className={systemClasses.grid}>
                <DatabaseCard database={dependencies.data.database}/>
                <TmdbCard tmdb={dependencies.data.tmdb}/>
                <MailerCard mailer={dependencies.data.mailer}/>
                <RedisCard redis={dependencies.data.redis}/>
            </div>
        </div>
    );
}

function DatabaseCard({database}: { database: DatabaseStatus }): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const migrations: DatabaseStatus['migrations'] = database.migrations;
    const current: string | null = migrations === null ? null : migrations.current;

    return (
        <section className={systemClasses.card}>
            <div className={systemClasses.cardHeader}>
                <h2 className={systemClasses.cardTitle}>{t('Database')}</h2>
                <StatusFlag tone={database.reachable ? 'ok' : 'danger'}>{database.reachable ? t('Answering') : t('Down')}</StatusFlag>
            </div>
            {database.error !== null && <Notice tone="error">{database.error}</Notice>}
            {database.reachable && (
                <div className={systemClasses.facts}>
                    <Fact label={t('Latency')}>{database.latency_ms !== null ? formatMilliseconds(database.latency_ms, locale) : <Missing/>}</Fact>
                    <Fact label={t('Version')}>{database.version ?? <Missing/>}</Fact>
                    <Fact label={t('Size')}>{database.size_bytes !== null ? formatBytes(database.size_bytes, locale) : <Missing/>}</Fact>
                    <Fact label={t('Open connections')}>{database.connections !== null ? formatNumber(database.connections, locale, 0) : <Missing/>}</Fact>
                    <Fact label={t('Migrations')}>
                        {migrations === null
                            ? <Missing/>
                            : (
                                <span className={systemClasses.flags}>
                                    <StatusFlag tone="ok">{t('Executed: {{executed}}', {executed: migrations.executed})}</StatusFlag>
                                    <StatusFlag tone={migrations.pending > 0 ? 'warning' : null}>{t('Pending: {{pending}}', {pending: migrations.pending})}</StatusFlag>
                                </span>
                            )}
                    </Fact>
                    <Fact label={t('Last migration')}>
                        {migrations === null
                            ? <Missing/>
                            : current !== null
                                ? <span className={systemClasses.code}>{current}</span>
                                : <span className={systemClasses.muted}>{t('None ran yet')}</span>}
                    </Fact>
                </div>
            )}
        </section>
    );
}

function TmdbCard({tmdb}: { tmdb: ExternalServiceStatus }): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const ok: boolean = tmdb.reachable && tmdb.status_code !== null && tmdb.status_code >= 200 && tmdb.status_code < 300;

    return (
        <section className={systemClasses.card}>
            <div className={systemClasses.cardHeader}>
                <h2 className={systemClasses.cardTitle}>TMDB</h2>
                {ok && <StatusFlag tone="ok">{t('Answering')}</StatusFlag>}
                {!ok && tmdb.reachable && <StatusFlag tone="warning">{t('Answered HTTP {{status}}', {status: tmdb.status_code ?? '?'})}</StatusFlag>}
                {!tmdb.reachable && <StatusFlag tone="danger">{t('Down')}</StatusFlag>}
            </div>
            {tmdb.error !== null && <Notice tone={tmdb.reachable ? 'warning' : 'error'}>{tmdb.error}</Notice>}
            {tmdb.reachable && (
                <div className={systemClasses.facts}>
                    <Fact label={t('Latency')}>{tmdb.latency_ms !== null ? formatMilliseconds(tmdb.latency_ms, locale) : <Missing/>}</Fact>
                    <Fact label={t('HTTP status')}>{tmdb.status_code ?? <Missing/>}</Fact>
                </div>
            )}
        </section>
    );
}

function MailerCard({mailer}: { mailer: MailServerStatus }): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();

    return (
        <section className={systemClasses.card}>
            <div className={systemClasses.cardHeader}>
                <h2 className={systemClasses.cardTitle}>{t('Email server')}</h2>
                {mailer.reachable === true && <StatusFlag tone="ok">{t('Answering')}</StatusFlag>}
                {mailer.reachable === false && <StatusFlag tone="danger">{t('Down')}</StatusFlag>}
                {mailer.reachable === null && <StatusFlag tone={null}>{t('Not checked')}</StatusFlag>}
            </div>
            {mailer.error !== null && <Notice tone="error">{mailer.error}</Notice>}
            {mailer.reachable === false && (
                <p className={systemClasses.cardText}>{t('Without it nobody receives the link that confirms an account or changes a password.')}</p>
            )}
            {mailer.reachable === null && <p className={systemClasses.cardText}>{t('This kind of MAILER_DSN can only be checked by sending an email.')}</p>}
            <div className={systemClasses.facts}>
                <Fact label={t('Emails go through')}>{mailer.transport !== null ? <span className={systemClasses.code}>{mailer.transport}</span> : <Missing/>}</Fact>
                {mailer.latency_ms !== null && <Fact label={t('Latency')}>{formatMilliseconds(mailer.latency_ms, locale)}</Fact>}
            </div>
        </section>
    );
}

/** Sem o Redis o site continua: por isso o aviso é amarelo, e não vermelho. */
function RedisCard({redis}: { redis: CacheServerStatus }): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const hits: number = redis.hits ?? 0;
    const asked: number = hits + (redis.misses ?? 0);
    const used: string | null = formatBytes(redis.used_bytes, locale);
    const total: string | null = formatBytes(redis.max_bytes, locale);

    const purpose: () => string = (): string => {
        if (redis.seconds === 0) return t('Every request for movies goes to TMDB. To turn it on, choose a time in the settings of the owner.');
        if (redis.reachable === false) return t('The site goes on without it: every request for movies goes to TMDB, a little slower.');
        return t('Keeps each answer of TMDB for {{time}}, for everybody: a list that somebody has just opened opens at once.', {time: formatDuration(redis.seconds, locale)});
    };

    return (
        <section className={systemClasses.card}>
            <div className={systemClasses.cardHeader}>
                <h2 className={systemClasses.cardTitle}>Redis</h2>
                {redis.reachable === true && <StatusFlag tone="ok">{t('Answering')}</StatusFlag>}
                {redis.reachable === false && <StatusFlag tone="warning">{t('Down')}</StatusFlag>}
                {redis.reachable === null && <StatusFlag tone={null}>{redis.seconds === 0 ? t('Disabled') : t('Not checked')}</StatusFlag>}
            </div>
            {redis.error !== null && <Notice tone="warning">{redis.error}</Notice>}
            <p className={systemClasses.cardText}>{purpose()}</p>
            {redis.reachable === true && (
                <div className={systemClasses.facts}>
                    <Fact label={t('Latency')}>{redis.latency_ms !== null ? formatMilliseconds(redis.latency_ms, locale) : <Missing/>}</Fact>
                    <Fact label={t('Version')}>{redis.version ?? <Missing/>}</Fact>
                    <Fact label={t('Answers kept now')}>{redis.answers !== null ? formatNumber(redis.answers, locale, 0) : <Missing/>}</Fact>
                    <Fact label={t('Answered without TMDB')}>{asked > 0 ? formatPercent(hits / asked, locale) : <Missing/>}</Fact>
                    <Fact label={t('Memory of the cache')}>
                        {used !== null && total !== null ? t('{{used}} of {{total}}', {used, total}) : used ?? <Missing/>}
                    </Fact>
                </div>
            )}
        </section>
    );
}
