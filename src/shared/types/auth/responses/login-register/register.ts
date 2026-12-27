// data of POST /{locale}/api/register (202)
//
// NOTA (dez/2026): a mesma resposta para qualquer email, com conta ou sem; o
// user_id saiu.
export type RegisterResponse = {
    /** for how many seconds the link of the email works */
    expires_in: number;
};
