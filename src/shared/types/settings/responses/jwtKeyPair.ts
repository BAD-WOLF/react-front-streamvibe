import type {KeyPairProblem} from '@shared/types/settings/keyPairProblem.ts';

// NOTA (dez/2026): o par de chaves do JWT (/owner/jwt-keys). As chaves nunca
// vêm: só a impressão digital da pública.
export type JwtKeyPair = {
    environment: string;
    /** SHA-256 da chave pública; null = não dá para ler. */
    fingerprint: string | null;
    bits: number | null;
    updated_at: string | null;
    /** null = o par está bom. */
    problem: KeyPairProblem | null;
    /** false = o disco do servidor não deixa trocar por aqui. */
    writable: boolean;
};

export type JwtKeyPairResponse = {
    key_pair: JwtKeyPair;
};
