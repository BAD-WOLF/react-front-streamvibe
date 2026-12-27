// NOTA (dez/2026): a troca do par de chaves do JWT. `password` é a senha da
// conta do owner.
export type GenerateJwtKeyPairPayload = {
    password: string;
};

export type UploadJwtKeyPairPayload = {
    password: string;
    /** PEM */
    private_key: string;
    /** PEM */
    public_key: string;
    /** A da chave enviada; null = a JWT_PASSPHRASE do ambiente. */
    passphrase: string | null;
};
