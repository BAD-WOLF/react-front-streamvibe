import {Mascot} from '@shared/components/mascot/Mascot.tsx';
import {feedbackClasses} from '@shared/styles/ts/shared/FeedbackStyles.ts';
import type {ReactElement, ReactNode} from 'react';

/** Nada para mostrar: a Vivi procurando e a mensagem. */
export function EmptyState({children}: { children: ReactNode }): ReactElement {
    return (
        <div className={feedbackClasses.emptyContainer}>
            <Mascot mood="search" size="lg"/>
            <div>{children}</div>
        </div>
    );
}
