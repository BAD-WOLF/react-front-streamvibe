import type {Locale} from '@i18n/locales.ts';
import {Notice} from '@shared/components/feedback/Notice.tsx';
import type {RepasswordRequestResponse} from '@shared/types/auth/index.ts';
import {formatDateTime} from '@shared/utils/format.ts';
import {type ReactElement, useMemo} from 'react';
import {useTranslation} from 'react-i18next';
import type {Translation} from '@i18n/translation.ts';

/**
 * A resposta de POST /reset-password, a mesma para qualquer email: ela não diz
 * se há uma conta. Só na página da conta (`isOwnAccount`) dá para afirmar que
 * o link saiu.
 */
export default function RequestResult({result, email, locale, isOwnAccount = false}: {
    result: RepasswordRequestResponse;
    email: string;
    locale: Locale;
    isOwnAccount?: boolean | undefined;
}): ReactElement {
    const {t}: Translation = useTranslation();
    // contado de quando a resposta chegou, e não de cada vez que a tela é desenhada
    const expiresAt: string = useMemo((): string => new Date(Date.now() + result.expires_in * 1000).toISOString(), [result]);

    return (
        <Notice tone={isOwnAccount ? 'success' : 'info'}>
            {isOwnAccount
                ? t("We sent the link to {{email}}.", {email})
                : t("If there is an account with this email, you will receive a link to set a new password.")}{' '}
            {t("It works until {{date}}.", {date: formatDateTime(expiresAt, locale)})}
        </Notice>
    );
}
