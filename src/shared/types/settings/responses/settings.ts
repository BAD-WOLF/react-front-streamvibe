import type {SettingGroup} from '@shared/types/settings/settingGroup.ts';
import type {SettingType} from '@shared/types/settings/settingType.ts';

// NOTA (dez/2026): as configurações do owner (/{locale}/api/owner/settings).

/**
 * Uma fonte do ambiente: "server" (variável do servidor), um arquivo (".env",
 * ".env.dev", ".env.local.php"...), "vault" (o cofre do Symfony) ou "default".
 * Num segredo, `value` é null (num DSN, o endereço com a senha trocada por
 * ***) e `fingerprint` compara fontes sem mostrar o valor; os dois null = a
 * fonte não pôde ser lida.
 */
export type SettingSource = {
    origin: string;
    value: string | null;
    fingerprint: string | null;
    /** A que o ambiente usa (o override, quando existe e abre, vale por cima). */
    active: boolean;
};

/** O valor gravado no banco pelo painel. */
export type SettingOverride = {
    value: string | null;
    fingerprint: string | null;
    /** false: o valor cifrado não abre mais (o APP_SECRET mudou) e é ignorado. */
    readable: boolean;
    updated_at: string;
    /** O email de quem gravou; null = pelo console. */
    updated_by: string | null;
};

// an item of data.settings of GET /{locale}/api/owner/settings
export type Setting = {
    name: string;
    group: SettingGroup;
    type: SettingType;
    secret: boolean;
    overridable: boolean;
    allows_empty: boolean;
    /** Os valores aceitos (type "choice"). */
    choices: string[];
    override: SettingOverride | null;
    /** Da fonte que vale mais para a que vale menos. */
    sources: SettingSource[];
};

// data of GET /{locale}/api/owner/settings
export type SettingsResponse = {
    settings: Setting[];
};

// data of POST and DELETE /{locale}/api/owner/settings/{name}
export type SettingResponse = {
    setting: Setting;
};
