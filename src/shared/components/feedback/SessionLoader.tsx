import type {Translation} from '@i18n/translation.ts';
import {SessionStatus} from '@shared/auth/sessionContext.ts';
import {Loader} from '@shared/components/feedback/Loader.tsx';
import {feedbackClasses} from '@shared/styles/ts/shared/FeedbackStyles.ts';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';

/**
 * A tela inteira enquanto não se sabe se há sessão: recuperando pelo cookie
 * ou esperando a API que não respondeu.
 *
 * NOTA (dez/2026): criado com o status "unreachable"; o ProtectedRoute e o
 * login repetiam o mesmo bloco.
 */
export function SessionLoader({status}: { status: SessionStatus.Restoring | SessionStatus.Unreachable }): ReactElement {
    const {t}: Translation = useTranslation();

    return (
        <div className={feedbackClasses.loaderPage}>
            <Loader label={status === SessionStatus.Unreachable ? t('The server is not answering yet. Trying again…') : t('Checking your session…')}/>
        </div>
    );
}
