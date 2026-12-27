// data of POST /{locale}/api/resend-verification (202)
//
// NOTA (dez/2026): a mesma resposta para qualquer email, com conta ou sem; o
// email_sent saiu.
export type ResendVerificationResponse = {
    /** for how many seconds the link of the email works */
    expires_in: number;
};

// data of POST /{locale}/api/verify/email
export type VerifyEmailResponse = {
    already_verified: boolean;
};

// data of GET /{locale}/api/verify/email/validate
export type ValidateEmailLinkResponse = {
    valid: boolean;
    already_verified: boolean;
    /** the address of the account; null when the link is not valid */
    email: string | null;
};
