// data of POST /{locale}/api/reset-password (202)
//
// NOTA (dez/2026): a mesma resposta para qualquer email, com conta ou sem; o
// email_sent e o expires_at saíram.
export type RepasswordRequestResponse = {
    /** for how many seconds the link of the email works */
    expires_in: number;
};

// data of GET /{locale}/api/reset-password/status/{token}
export type RepasswordStatusResponse = {
    valid: boolean;
    expired: boolean;
    used: boolean;
    expires_at: string;
};

// data of POST /{locale}/api/reset-password/confirm
export type RepasswordConfirmResponse = {
    password_reset: boolean;
};

// data of POST /{locale}/api/reset-password/cancel
export type RepasswordCancelResponse = {
    cancelled: boolean;
};

// data of GET /{locale}/api/reset-password/requests/{userId}
export type ResetRequestSummary = {
    id: number;
    created_at: string;
    expires_at: string;
};

export type UserResetRequestsResponse = {
    user_id: number;
    active_requests: ResetRequestSummary[];
};
