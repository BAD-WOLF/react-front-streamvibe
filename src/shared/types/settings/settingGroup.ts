// NOTA (dez/2026): os grupos em que o painel de configurações mostra as
// variáveis. Espelho do App\Domain\Setting\ValueObject\SettingGroup da API
// (os mesmos valores), na ordem do painel. Other: o que os arquivos .env e o
// cofre definem e o painel não conhece (só leitura, valor escondido).
export enum SettingGroup {
    Application = 'application',
    Security = 'security',
    Email = 'email',
    Integrations = 'integrations',
    Logging = 'logging',
    Front = 'front',
    Other = 'other',
}

export const SETTING_GROUPS: readonly SettingGroup[] = Object.values(SettingGroup);

const GROUP_NAMES: readonly string[] = SETTING_GROUPS;

export function isSettingGroup(value: unknown): value is SettingGroup {
    return typeof value === 'string' && GROUP_NAMES.includes(value);
}
