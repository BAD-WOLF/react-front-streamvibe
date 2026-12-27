import type {Role} from '@shared/auth/roles.ts';
import {type Context, createContext} from 'react';

// NOTA (nov/2026): a sessão agora começa "restoring": ao abrir a página, o
// access token (só em memória) ainda não existe e é pedido ao cookie do
// refresh token. As rotas 🔒 esperam esse passo, em vez de mandar para o
// login quem já está logado.
//
// NOTA (dez/2026): "unreachable": este navegador tem uma sessão, mas a API
// não respondeu (ainda está subindo, caiu). Antes isso virava "anonymous": a
// pessoa caía no login e ficava lá até um F5, com a sessão valendo.
export enum SessionStatus {
    Restoring = 'restoring',
    Unreachable = 'unreachable',
    Authenticated = 'authenticated',
    Anonymous = 'anonymous',
}

// NOTA (nov/2026, papéis): `roles` e `isAdmin` viraram `role`, o papel da
// conta na hierarquia (o mais alto do claim `roles` do JWT). O que ele permite
// sai de includesRole() (roles.ts), o espelho da hierarquia da API.
export type SessionUser = {
    /** O `username` do JWT, que é o email da conta. */
    email: string;
    role: Role;
};

export type SessionValue = {
    status: SessionStatus;
    user: SessionUser | null;
    isAuthenticated: boolean;
    /** Quando o JWT atual vence (a sessão renova sozinha). */
    expiresAt: Date | null;
    /** A pessoa clicou em sair (aqui ou em outra aba): o login não volta para a página em que ela estava. */
    hasLoggedOut: boolean;
    /** Depois do login: o access token fica nesta aba, e as outras abas pedem o delas. */
    startSession: (accessToken: string) => void;
    /** Logout: esta aba e as outras esquecem o access token, e a API apaga o cookie. */
    endSession: () => Promise<void>;
};

export const SessionContext: Context<SessionValue | null> = createContext<SessionValue | null>(null);
