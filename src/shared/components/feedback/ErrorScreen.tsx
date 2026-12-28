import type {Translation} from '@i18n/translation.ts';
import {errorScreenClasses} from '@shared/styles/ts/shared/FeedbackStyles.ts';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';

/**
 * No lugar de uma página que quebrou (ErrorBoundary). Os dois caminhos
 * recarregam o site: começar do zero é o que mais resolve.
 *
 * NOTA (dez/2026): sem useLocale nem Link: o que quebrou pode ser o router.
 */
export function ErrorScreen(): ReactElement {
    const {t}: Translation = useTranslation();

    return (
        <div className={errorScreenClasses.page} role="alert">
            <p className={errorScreenClasses.title}>{t('Something went wrong on this page.')}</p>
            <p className={errorScreenClasses.text}>{t('Reloading it usually solves the problem.')}</p>
            <div className={errorScreenClasses.actions}>
                <button type="button" className={errorScreenClasses.reload} onClick={(): void => window.location.reload()}>{t('Reload the page')}</button>
                <a href="/" className={errorScreenClasses.home}>{t('Go to the home page')}</a>
            </div>
        </div>
    );
}
