// NOTA (dez/2026): a troca de um par de chaves do servidor. `password` é a senha da
// conta do owner.
export type GenerateKeyPairPayload = {
    password: string;
};

export type UploadKeyPairPayload = {
    password: string;
    /** PEM, ou o decrypt.private.php do cofre */
    private_key: string;
    /** PEM, ou o encrypt.public.php do cofre */
    public_key: string;
    /** Só no do login: a da chave enviada; null = a JWT_PASSPHRASE do ambiente. */
    passphrase?: string | null;
};
