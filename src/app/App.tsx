import "@shared/styles/globals.scss";
import "@shared/styles/tailwind.css";
import {SessionProvider} from '@shared/auth/SessionProvider.tsx';
import {type ReactElement, StrictMode} from "react";
import AppRoutes from "./AppRoutes.tsx";

export default function App(): ReactElement {
    return (
        <div className='min-h-lvh w-full'>
            <StrictMode>
                <SessionProvider>
                    <AppRoutes/>
                </SessionProvider>
            </StrictMode>
        </div>
    );
}
