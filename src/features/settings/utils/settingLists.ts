import {SettingType} from '@shared/types/settings/index.ts';

// NOTA (dez/2026): a API guarda as listas como o Symfony as lê do ambiente,
// num texto separado por vírgulas. Aqui ele vira itens e volta a ser texto:
// a vírgula não aparece mais na tela.

export function isListType(type: SettingType): boolean {
    return type === SettingType.HostList || type === SettingType.OriginList;
}

export function splitList(value: string): string[] {
    return value.split(',').map((item: string): string => item.trim()).filter((item: string): boolean => item !== '');
}

export function joinList(items: string[]): string {
    return items.join(',');
}
