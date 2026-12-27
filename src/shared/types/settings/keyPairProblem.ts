// NOTA (dez/2026): o que há de errado com o par de chaves do JWT. Espelho do
// App\Domain\KeyPair\ValueObject\KeyPairProblem da API.
export enum KeyPairProblem {
    Missing = 'missing',
    Locked = 'locked',
    Invalid = 'invalid',
    Mismatch = 'mismatch',
}
