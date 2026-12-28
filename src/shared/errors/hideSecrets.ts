/** O que sai de um texto antes de ele ir para o Sentry, e o que entra no lugar. */
const SECRETS: readonly (readonly [RegExp, string])[] = [
    // o token do link de troca de senha, no endereço da página e no da API
    [/((?:repassword|reset-password)(?:\/status)?)\/[^\s"'?#/\\]+/g, '$1/***'],
    // tudo depois do "?" de um endereço: a assinatura da confirmação do email, o que a pessoa procurou
    [/((?:https?:\/\/|\/)[^\s"'?#\\]+)\?[^\s"'#\\]*/g, '$1'],
    // um JWT
    [/eyJ[\w-]+\.[\w-]+(?:\.[\w-]*)?/g, '***'],
    // um endereço de email
    [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '***'],
];

/**
 * O texto sem o que identifica a pessoa ou abre a conta dela.
 *
 * NOTA (dez/2026): criado com os relatórios de erro.
 */
export function hideSecrets(text: string): string {
    return SECRETS.reduce((hidden: string, [pattern, replacement]: readonly [RegExp, string]): string => hidden.replace(pattern, replacement), text);
}
