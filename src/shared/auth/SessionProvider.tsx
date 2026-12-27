import {preferredLocale} from '@i18n/locales.ts';
import {accessTokenExpiresAt, decodeClaims, type JwtClaims, onAccessTokenChange, readAccessToken} from '@shared/auth/accessToken.ts';
import {forgetLegacyStorage, onSessionSignal, SessionSignal} from '@shared/auth/crossTab.ts';
import {highestRoleOf} from '@shared/auth/roles.ts';
import {endSession, forgetSession, refreshAccessToken, restoreSession, SessionRestore, startSession} from '@shared/auth/session.service.ts';
import {SessionContext, SessionStatus, type SessionUser, type SessionValue} from '@shared/auth/sessionContext.ts';
import {isUsingFallbackSettings} from '@shared/config/runtimeConfig.ts';
import {type Dispatch, type ReactElement, type ReactNode, type SetStateAction, useEffect, useMemo, useState} from 'react';

/** De quanto em quanto tempo a página procura a API que não respondeu. */
const RETRY_INTERVAL_MS: number = 3000;

type SessionSnapshot = {
    user: SessionUser | null;
    expiresAt: Date | null;
};

function readSnapshot(): SessionSnapshot {
    const token: string | null = readAccessToken();
    const claims: JwtClaims | null = token !== null ? decodeClaims(token) : null;
    if (claims === null) return {user: null, expiresAt: null};

    return {
        user: {email: claims.username, role: highestRoleOf(claims.roles)},
        expiresAt: accessTokenExpiresAt(),
    };
}

/**
 * NOTA (nov/2026): a sessão vive no cookie HttpOnly do refresh token, e o
 * access token, só na memória da aba. Ao montar, o provider apaga o que a
 * versão anterior guardava no localStorage e recupera a sessão pelo cookie
 * (status "restoring" até a API responder). Ele também ouve as outras abas:
 * um logout lá encerra a sessão aqui, e um login lá renova a daqui com o
 * cookie novo.
 *
 * NOTA (dez/2026): sem resposta da API, ele continua tentando (status
 * "unreachable") e segue sozinho quando ela volta. Se a página abriu com a
 * API fora do ar, a configuração do front também não veio: aí a página
 * recarrega, para pegar as duas.
 *
 * A renovação e o logout usam o idioma preferido no caminho da API: são
 * rotas com {locale}, mas o resultado não depende dele, e o provider fica
 * fora do router.
 */
export function SessionProvider({children}: { children: ReactNode }): ReactElement {
    const [snapshot, setSnapshot]: [SessionSnapshot, Dispatch<SetStateAction<SessionSnapshot>>] = useState<SessionSnapshot>(readSnapshot);
    /** null: a volta da sessão terminou (há sessão ou é preciso entrar) */
    const [pending, setPending]: [SessionStatus | null, Dispatch<SetStateAction<SessionStatus | null>>] = useState<SessionStatus | null>(SessionStatus.Restoring);
    const [hasLoggedOut, setHasLoggedOut]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);

    useEffect((): () => void => onAccessTokenChange((): void => {
        setSnapshot(readSnapshot());
        if (readAccessToken() !== null) setHasLoggedOut(false);
    }), []);

    useEffect((): () => void => {
        let active: boolean = true;
        let retry: ReturnType<typeof setTimeout> | undefined;

        const restore: (isRetry: boolean) => Promise<void> = async (isRetry: boolean): Promise<void> => {
            const result: SessionRestore = await restoreSession(preferredLocale()).catch((): SessionRestore => SessionRestore.None);
            if (!active) return;
            if (result === SessionRestore.Unreachable) {
                setPending(SessionStatus.Unreachable);
                retry = setTimeout((): void => void restore(true), RETRY_INTERVAL_MS);
                return;
            }
            if (isRetry && isUsingFallbackSettings()) window.location.reload();
            else setPending(null);
        };

        forgetLegacyStorage();
        void restore(false);
        return (): void => {
            active = false;
            clearTimeout(retry);
        };
    }, []);

    useEffect((): () => void => onSessionSignal((signal: SessionSignal): void => {
        switch (signal) {
            case SessionSignal.Logout:
                setHasLoggedOut(true);
                forgetSession();
                break;
            case SessionSignal.Login:
                void refreshAccessToken(preferredLocale());
                break;
        }
    }), []);

    const value: SessionValue = useMemo((): SessionValue => {
        let status: SessionStatus = SessionStatus.Anonymous;
        if (snapshot.user !== null) status = SessionStatus.Authenticated;
        else if (pending !== null) status = pending;

        return {
            ...snapshot,
            status,
            isAuthenticated: snapshot.user !== null,
            hasLoggedOut,
            startSession,
            endSession: (): Promise<void> => {
                setHasLoggedOut(true);
                return endSession(preferredLocale());
            },
        };
    }, [snapshot, pending, hasLoggedOut]);

    return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
