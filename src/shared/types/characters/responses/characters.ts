// NOTA (dez/2026): as personagens das telas, que o owner envia num zip e a
// API guarda na máquina dela (/characters e /owner/characters).
export type CharactersResponse = {
    /** O nome de cada imagem, para GET /characters/{name}. */
    characters: string[];
};

export type UploadCharactersResponse = {
    /** Imagens novas. */
    added: number;
    /** Imagens que já estavam guardadas (ou vieram duas vezes no zip). */
    repeated: number;
    /** Arquivos que chegaram estragados (a soma de verificação do zip não bate): não foram guardados. */
    damaged: number;
    /** Arquivos do zip que não são imagem, ou grandes demais. */
    ignored: number;
    /** Imagens guardadas agora. */
    total: number;
};

export type ClearCharactersResponse = {
    removed: number;
};
