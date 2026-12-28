import {Logo} from '@shared/components/Logo.tsx';
import {authClasses} from '@shared/styles/ts/login/AuthStyles.ts';
import type {ReactElement} from 'react';

/** O logo das telas de conta, com a animação. */
export default function AnimatedLogo(): ReactElement {
    return (
        <div className={authClasses.logo}>
            <Logo/>
        </div>
    );
}
