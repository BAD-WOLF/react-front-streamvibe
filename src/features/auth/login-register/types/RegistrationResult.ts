// What the registration leaves for the "check your email" screen.
//
// NOTA (dez/2026): saíram o user_id (a API não diz mais se a conta já existia)
// e o erro do envio: sem o servidor de email, a conta não é criada.
export type RegistrationResult = {
    email: string;
};
