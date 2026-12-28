import type {UserSession} from '@shared/types/auth/index.ts';

// NOTA (dez/2026): as sessões da própria pessoa (Account).

// data of GET /{locale}/api/me/sessions
export type OwnSessionsResponse = {
    /** A deste navegador. */
    current: number | null;
    sessions: UserSession[];
};

// data of DELETE /{locale}/api/me/sessions/{sessionId}
export type RevokeOwnSessionResponse = {
    session_id: number;
};

// data of DELETE /{locale}/api/me/sessions
export type RevokeOtherSessionsResponse = {
    revoked_sessions: number;
};
