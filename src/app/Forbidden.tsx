import type {Locale} from '@i18n/locales.ts';
import {useDocumentTitle} from '@shared/hooks/useDocumentTitle.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {paths} from '@shared/routing/paths.ts';
import {statusPageClasses} from '@shared/styles/ts/shared/FeedbackStyles.ts';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router-dom';
import type {Translation} from '@i18n/translation.ts';

/**
 * Uma página que o papel da conta não alcança (RoleRoute). Mesmo desenho do
 * NotFound.
 *
 * NOTA (nov/2026): criado com a hierarquia de papéis.
 */
export function Forbidden(): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    useDocumentTitle(t('Access denied'));

    return (
        <div className={statusPageClasses.page}>
            <p className={statusPageClasses.code}>403</p>
            <p className={statusPageClasses.text}>{t('Your account does not have access to this page.')}</p>
            <Link to={paths.home(locale)} className={statusPageClasses.home}>{t('Go to the home page')}</Link>
        </div>
    );
}
