import type {Translation} from '@i18n/translation.ts';
import type {ToastState} from '@shared/hooks/useToast.ts';
import {feedbackClasses} from '@shared/styles/ts/shared/FeedbackStyles.ts';
import {X} from 'lucide-react';
import type {ReactElement} from 'react';
import {createPortal} from 'react-dom';
import {useTranslation} from 'react-i18next';

/**
 * O resultado de uma ação, fixo embaixo da tela: a pessoa o vê onde quer que
 * a página esteja rolada (useToast).
 *
 * NOTA (dez/2026): criado na revisão da fase 2. As mensagens das ações
 * apareciam no topo da página, fora da vista de quem clicou num botão mais
 * embaixo.
 */
export function Toast({toast}: { toast: ToastState }): ReactElement {
    const {t}: Translation = useTranslation();

    return createPortal(
        <div className={feedbackClasses.toastArea} role="status">
            {toast.message !== null && (
                <div className={feedbackClasses.toast}>
                    <span>{toast.message}</span>
                    <button type="button" className={feedbackClasses.toastClose} onClick={toast.hide} aria-label={t('Close')}>
                        <X className="w-4 h-4"/>
                    </button>
                </div>
            )}
        </div>,
        document.body
    );
}
