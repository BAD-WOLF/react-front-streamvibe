import type {Locale} from '@i18n/locales.ts';
import {errorMessage, isApiError} from '@shared/api/ApiError.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {feedbackClasses} from '@shared/styles/ts/shared/FeedbackStyles.ts';
import {RotateCw} from 'lucide-react';
import {type Dispatch, type ReactElement, type SetStateAction, useState} from 'react';
import {useTranslation} from 'react-i18next';
import type {Translation} from '@i18n/translation.ts';

type Written = { error: unknown; locale: Locale };

/**
 * O erro da API como ela mandou: a mensagem e, em validação, a lista por campo.
 *
 * NOTA (dez/2026): a mensagem está escrita no idioma em que o pedido foi
 * feito. Trocado o idioma, a de uma ação some; a de uma página que não
 * carregou fica, com o botão de tentar de novo.
 */
export function ErrorMessage({error, onRetry}: { error: unknown; onRetry?: (() => void) | undefined }): ReactElement | null {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const [written, setWritten]: [Written, Dispatch<SetStateAction<Written>>] = useState<Written>({error, locale});
    if (written.error !== error) setWritten({error, locale});
    else if (written.locale !== locale && onRetry === undefined) return null;

    const details: string[] = isApiError(error) ? error.errors : [];

    return (
        <div className={feedbackClasses.errorContainer} role="alert">
            <p>{errorMessage(error, t('Unexpected error. Please try again later.'))}</p>
            {details.length > 0 && (
                <ul className={feedbackClasses.errorList}>
                    {details.map((detail: string): ReactElement => <li key={detail}>{detail}</li>)}
                </ul>
            )}
            {onRetry !== undefined && (
                <button type="button" className={feedbackClasses.errorRetry} onClick={onRetry}>
                    <RotateCw className="w-4 h-4"/> {t('Try again')}
                </button>
            )}
        </div>
    );
}
