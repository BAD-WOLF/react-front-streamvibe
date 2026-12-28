import {LocaleLayout} from "@app/LocaleLayout.tsx";
import {NotFound} from "@app/NotFound.tsx";
import {
    Account, AdminUserDetails, AdminUsers, AuditLog, Auth, ContentLayout, Home, MovieDetails, MovieList, MovieSearch, OwnerSettings, PersonDetails,
    Repassword, SystemPanel, VerifyEmail
} from "@app/pages.ts";
import {ProtectedRoute} from "@app/ProtectedRoute.tsx";
import {RoleRoute} from "@app/RoleRoute.tsx";
import {preferredLocale} from "@i18n/locales.ts";
import {PlainLayout} from "@layout/PlainLayout.tsx";
import {Role} from "@shared/auth/roles.ts";
import {createRoutesFromElements, Navigate, Route, type RouteObject} from "react-router-dom";

// NOTA (nov/2026): o idioma deixou de ser opcional (/:_locale?): toda rota
// fica sob /:_locale, e o LocaleLayout completa os endereços sem idioma.
// As páginas de conteúdo usam rotas 🔒 da API, então pedem login.
// NOTA (nov/2026, papéis): a administração (contas e log de auditoria) fica
// sob o RoleRoute de ROLE_ADMIN; um papel abaixo vê o 403.
// NOTA (nov/2026, painel do sistema): o painel fica sob o RoleRoute de
// ROLE_DEV (o admin e o owner herdam).
// NOTA (dez/2026): as configurações ficam sob o RoleRoute de ROLE_OWNER.
// NOTA (dez/2026, personagens): as páginas com filmes num grupo e as outras em
// outro, com as personagens: no meio dos filmes elas não têm nada a ver.
// NOTA (dez/2026, páginas): a lista saiu do AppRoutes para o pages.ts, que
// baixa cada página quando ela é aberta, e o downloadPageOf ler o endereço nela.
export const routes: RouteObject[] = createRoutesFromElements(
    <>
        <Route path="/" element={<Navigate to={`/${preferredLocale()}/home`} replace/>}/>
        <Route path="/:_locale" element={<LocaleLayout/>}>
            <Route index element={<Navigate to="home" replace/>}/>
            <Route element={<PlainLayout/>}>
                <Route path="auth" element={<Auth/>}/>
                <Route path="auth/repassword/:token?" element={<Repassword/>}/>
                <Route path="*" element={<NotFound/>}/>
            </Route>
            <Route element={<PlainLayout fixedLanguage/>}>
                <Route path="auth/verify-email" element={<VerifyEmail/>}/>
            </Route>

            <Route element={<ProtectedRoute/>}>
                <Route element={<ContentLayout/>}>
                    <Route path="home" element={<Home/>}/>
                    <Route path="movies/list/:list" element={<MovieList/>}/>
                    <Route path="movies/search" element={<MovieSearch/>}/>
                    <Route path="movies/:movieId" element={<MovieDetails/>}/>
                    <Route path="person/:personId" element={<PersonDetails/>}/>
                </Route>
                <Route element={<ContentLayout withCharacters/>}>
                    <Route path="account" element={<Account/>}/>
                    <Route element={<RoleRoute role={Role.Dev}/>}>
                        <Route path="system" element={<SystemPanel/>}/>
                    </Route>
                    <Route element={<RoleRoute role={Role.Admin}/>}>
                        <Route path="admin/users" element={<AdminUsers/>}/>
                        <Route path="admin/users/:userId" element={<AdminUserDetails/>}/>
                        <Route path="admin/audit-log" element={<AuditLog/>}/>
                    </Route>
                    <Route element={<RoleRoute role={Role.Owner}/>}>
                        <Route path="owner/settings" element={<OwnerSettings/>}/>
                    </Route>
                </Route>
            </Route>
        </Route>
    </>
);
