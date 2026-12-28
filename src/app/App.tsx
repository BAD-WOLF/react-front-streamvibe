import "@shared/styles/globals.scss";
import "@shared/styles/tailwind.css";
import {SessionProvider} from '@shared/auth/SessionProvider.tsx';
import {ErrorBoundary} from '@shared/components/feedback/ErrorBoundary.tsx';
import {type ReactElement, StrictMode} from "react";
import AppRoutes from "./AppRoutes.tsx";

export default function App(): ReactElement {
    return (
        <div className='min-h-lvh w-full'>
            <StrictMode>
                <ErrorBoundary>
                    <SessionProvider>
                        <AppRoutes/>
                    </SessionProvider>
                </ErrorBoundary>
            </StrictMode>
        </div>
    );
}
