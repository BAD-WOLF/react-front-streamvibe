// payload of POST /{locale}/api/resend-verification
export type ResendVerificationPayload = {
    email: string;
};

// payload of POST /{locale}/api/verify/email: the password of the registration
//
// NOTA (dez/2026): o link prova de quem é o email; a senha, quem se cadastrou.
export type VerifyEmailPayload = {
    password: string;
};

// query of POST /{locale}/api/verify/email and GET /verify/email/validate:
// the parameters of the signed link, exactly as they came in the email.
export type VerifyEmailLinkParams = {
    expires: string;
    id: string;
    signature: string;
    token: string;
};
