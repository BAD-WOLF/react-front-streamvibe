// NOTA (nov/2026): as dependências da API, conferidas na hora pelo painel do
// sistema (🔒 ROLE_DEV). As mensagens de erro chegam com os segredos trocados
// por "***".

// data.database.migrations of GET /{locale}/api/system/dependencies
export type MigrationStatus = {
    executed: number;
    /** As da pasta migrations/ que ainda não rodaram neste banco. */
    pending: number;
    /** A última que rodou; null = nenhuma. */
    current: string | null;
};

// data.database of GET /{locale}/api/system/dependencies
export type DatabaseStatus = {
    reachable: boolean;
    latency_ms: number | null;
    error: string | null;
    version: string | null;
    /** Só no PostgreSQL. */
    size_bytes: number | null;
    connections: number | null;
    migrations: MigrationStatus | null;
};

// data.tmdb of GET /{locale}/api/system/dependencies
export type ExternalServiceStatus = {
    /** O serviço respondeu (com qualquer status HTTP). */
    reachable: boolean;
    latency_ms: number | null;
    /** 200 = tudo certo; no TMDB, 401 = TMDB_TOKEN recusado. */
    status_code: number | null;
    error: string | null;
};

// data.mailer of GET /{locale}/api/system/dependencies
export type MailServerStatus = {
    /** Para onde os emails vão, sem usuário nem senha; null = MAILER_DSN inválido. */
    transport: string | null;
    /** null: não dá para saber sem enviar um email. */
    reachable: boolean | null;
    latency_ms: number | null;
    error: string | null;
};

// data.redis of GET /{locale}/api/system/dependencies
export type CacheServerStatus = {
    /** null: desligado (seconds 0), ou um REDIS_URL com mais de um servidor. */
    reachable: boolean | null;
    latency_ms: number | null;
    error: string | null;
    version: string | null;
    used_bytes: number | null;
    /** Até onde a memória dele vai; null = sem limite. */
    max_bytes: number | null;
    /** Quantas respostas do TMDB estão guardadas agora. */
    answers: number | null;
    /** Desde que o Redis ligou: as perguntas que ele respondeu e as que foram ao TMDB. */
    hits: number | null;
    misses: number | null;
    /** Por quanto tempo cada resposta fica guardada (MOVIE_CACHE_SECONDS); 0 = desligado. */
    seconds: number;
};

// data of GET /{locale}/api/system/dependencies
export type DependenciesStatus = {
    database: DatabaseStatus;
    tmdb: ExternalServiceStatus;
    mailer: MailServerStatus;
    redis: CacheServerStatus;
};
