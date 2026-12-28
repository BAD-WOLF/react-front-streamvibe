import type {Locale} from '@i18n/locales.ts';
import {useDocumentTitle} from '@shared/hooks/useDocumentTitle.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {paths} from '@shared/routing/paths.ts';
import {statusPageClasses} from '@shared/styles/ts/shared/FeedbackStyles.ts';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router-dom';
import type {Translation} from '@i18n/translation.ts';

export function NotFound(): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    useDocumentTitle(t('Page not found'));

    return (
        <div className={statusPageClasses.page}>
            <p className={statusPageClasses.code}>404</p>
            <p className={statusPageClasses.text}>{t('This page does not exist.')}</p>
            <Link to={paths.home(locale)} className={statusPageClasses.home}>{t('Go to the home page')}</Link>
        </div>
    );
}
