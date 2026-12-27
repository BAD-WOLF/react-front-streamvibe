import type {Locale} from '@i18n/locales.ts';
import {SessionStatus, type SessionValue} from '@shared/auth/sessionContext.ts';
import {useSession} from '@shared/auth/useSession.ts';
import {SessionLoader} from '@shared/components/feedback/SessionLoader.tsx';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {type AuthLocationState, paths} from '@shared/routing/paths.ts';
import type {ReactElement} from 'react';
import {type Location, Navigate, Outlet, useLocation} from 'react-router-dom';

/**
 * Rotas 🔒 da API: sem sessão, vai para o login e volta depois.
 *
 * NOTA (nov/2026):
 * - espera a sessão ser recuperada pelo cookie (status "restoring") antes de
 *   decidir: quem já está logado não passa mais pelo login ao abrir a página;
 * - o endereço de volta vai no state da navegação (AuthLocationState), e não
 *   mais em ?next= na URL do login.
 * NOTA (dez/2026):
 * - espera também a API que não respondeu (status "unreachable");
 * - quem clicou em sair não deixa o endereço de volta: a próxima pessoa que
 *   entrasse aqui cairia na última página de quem saiu.
 */
export function ProtectedRoute(): ReactElement {
    const {status, hasLoggedOut}: SessionValue = useSession();
    const locale: Locale = useLocale();
    const location: Location = useLocation();

    if (status === SessionStatus.Restoring || status === SessionStatus.Unreachable) return <SessionLoader status={status}/>;

    if (status === SessionStatus.Anonymous) {
        const state: AuthLocationState = hasLoggedOut ? {} : {next: `${location.pathname}${location.search}`};
        return <Navigate to={paths.auth(locale)} state={state} replace/>;
    }

    return <Outlet/>;
}
