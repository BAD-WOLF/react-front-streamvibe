import type {Locale} from '@i18n/locales.ts';
import {Mascot} from '@shared/components/mascot/Mascot.tsx';
import {useDocumentTitle} from '@shared/hooks/useDocumentTitle.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {paths} from '@shared/routing/paths.ts';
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
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-6 pt-24 text-center text-white">
            <Mascot mood="guard" size="xl"/>
            <p className="text-6xl font-black text-snow/80">403</p>
            <p className="text-white/70">{t('Your account does not have access to this page.')}</p>
            <Link to={paths.home(locale)} className="rounded-full bg-rose px-5 py-2 text-white hover:opacity-90">{t('Go to the home page')}</Link>
        </div>
    );
}
