import {Mascot} from '@shared/components/mascot/Mascot.tsx';
import {feedbackClasses} from '@shared/styles/ts/shared/FeedbackStyles.ts';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';
import type {Translation} from '@i18n/translation.ts';

export function Loader({label, inline = false}: { label?: string; inline?: boolean }): ReactElement {
    const {t}: Translation = useTranslation();

    if (inline) return <span className={feedbackClasses.loaderInline} role="status" aria-label={label ?? t('Loading...')}/>;

    return (
        <div className={feedbackClasses.loaderContainer} role="status">
            <Mascot mood="sleep" size="lg"/>
            <span className={feedbackClasses.loaderLabel}>
                <span className={feedbackClasses.loaderSpinner}/>
                {label ?? t('Loading...')}
            </span>
        </div>
    );
}
