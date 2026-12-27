// NOTA (dez/2026): o que há de errado com um par de chaves do servidor. Espelho do
// App\Domain\KeyPair\ValueObject\KeyPairProblem da API.
export enum KeyPairProblem {
    Missing = 'missing',
    Locked = 'locked',
    Invalid = 'invalid',
    Mismatch = 'mismatch',
    /** só no cofre: há um segredo que não abre com este par */
    Unreadable = 'unreadable',
}
