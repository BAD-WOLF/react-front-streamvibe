import type {Translation} from '@i18n/translation.ts';
import {roleLabel} from '@shared/auth/roleLabels.ts';
import {isRole} from '@shared/auth/roles.ts';
import {AuditAction} from '@shared/types/admin/index.ts';

// NOTA (nov/2026): os textos do log de auditoria: o nome de cada ação e de
// cada campo dos detalhes (a API manda os nomes técnicos).
// NOTA (dez/2026): as ações das configurações do owner e os campos delas
// (setting, value, previous_value, secret).

export function auditActionLabel(t: Translation['t'], action: AuditAction): string {
    switch (action) {
        case AuditAction.UserVerified:
            return t('Manual email confirmation');
        case AuditAction.VerificationResent:
            return t('Confirmation email sent again');
        case AuditAction.UserBlocked:
            return t('Account blocked');
        case AuditAction.UserUnblocked:
            return t('Account unblocked');
        case AuditAction.RoleChanged:
            return t('Role changed');
        case AuditAction.SessionsRevoked:
            return t('Sessions ended');
        case AuditAction.UserDeleted:
            return t('Account deleted');
        case AuditAction.SettingChanged:
            return t('Setting changed in the panel');
        case AuditAction.SettingReset:
            return t('Setting override removed');
        case AuditAction.JwtKeysGenerated:
            return t('New login keys generated');
        case AuditAction.JwtKeysUploaded:
            return t('New login keys uploaded');
        case AuditAction.VaultKeysGenerated:
            return t('New vault keys generated');
        case AuditAction.VaultKeysUploaded:
            return t('New vault keys uploaded');
        case AuditAction.CharactersUploaded:
            return t('Sent characters for the screens');
        case AuditAction.CharactersCleared:
            return t('Removed the characters of the screens');
    }
}

function detailLabel(t: Translation['t'], key: string): string {
    switch (key) {
        case 'role':
            return t('Account role');
        case 'previous_role':
            return t('Former role');
        case 'reason':
            return t('Block reason');
        case 'previous_reason':
            return t('Former reason');
        case 'revoked_sessions':
            return t('Sessions ended');
        case 'setting':
            return t('Setting name');
        case 'value':
            return t('New value');
        case 'previous_value':
            return t('Former value');
        case 'environment':
            return t('Environment');
        case 'fingerprint':
            return t('New fingerprint');
        case 'previous_fingerprint':
            return t('Former fingerprint');
        case 'added':
            return t('Added images');
        case 'repeated':
            return t('Repeated images');
        case 'damaged':
            return t('Damaged files');
        case 'ignored':
            return t('Ignored files');
        case 'total':
            return t('Saved images');
        case 'removed':
            return t('Removed images');
        default:
            return key;
    }
}

function detailValue(t: Translation['t'], value: string | number | boolean | null): string {
    if (value === null) return '—';
    if (value === '') return t('(empty)');
    if (isRole(value)) return roleLabel(t, value);
    return String(value);
}

/**
 * Os detalhes de uma entrada, uma linha por campo ("Papel da conta:
 * Administrador"). Num segredo, a API não manda o valor (secret: true).
 */
export function auditDetailLines(t: Translation['t'], details: Record<string, string | number | boolean | null>): string[] {
    return Object.entries(details).map(
        ([key, value]: [string, string | number | boolean | null]): string => key === 'secret' && value === true
            ? t('Secret: the value is not recorded')
            : `${detailLabel(t, key)}: ${detailValue(t, value)}`,
    );
}
