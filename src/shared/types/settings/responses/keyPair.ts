import type {KeyPairProblem} from '@shared/types/settings/keyPairProblem.ts';

// NOTA (dez/2026): um par de chaves do servidor: o do login (/owner/jwt-keys) ou
// o do cofre (/owner/vault-keys). As chaves nunca vêm: só a impressão digital
// da pública.
export type KeyPairKind = 'jwt' | 'vault';

export type KeyPair = {
    environment: string;
    /** SHA-256 da chave pública; null = não dá para ler. */
    fingerprint: string | null;
    /** Só no do login: o tamanho da chave RSA. */
    bits?: number | null;
    /** Só no do cofre: quantos segredos ele guarda. */
    secrets?: number;
    updated_at: string | null;
    /** null = o par está bom. */
    problem: KeyPairProblem | null;
    /** false = o disco do servidor não deixa trocar por aqui. */
    writable: boolean;
};

export type KeyPairResponse = {
    key_pair: KeyPair;
};
