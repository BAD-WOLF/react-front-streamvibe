import {routes} from "@app/routes.tsx";
import {SessionStatus} from "@shared/auth/sessionContext.ts";
import {SessionLoader} from "@shared/components/feedback/SessionLoader.tsx";
import {type ReactElement, Suspense} from "react";
import {BrowserRouter, useRoutes} from "react-router-dom";

/** A página do endereço (routes.tsx); enquanto o arquivo dela não chega, a tela de carregamento. */
export default function AppRoutes(): ReactElement {
    return (
        <BrowserRouter>
            <Suspense fallback={<SessionLoader status={SessionStatus.Restoring}/>}>
                <CurrentPage/>
            </Suspense>
        </BrowserRouter>
    );
}

function CurrentPage(): ReactElement | null {
    return useRoutes(routes);
}
