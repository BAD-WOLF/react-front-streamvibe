import AnimatedLogo from '@auth/login-register/components/AnimatedLogo.tsx';
import ConfirmEmailForm from '@auth/verify-email/components/ConfirmEmailForm.tsx';
import ResendVerificationForm from '@auth/verify-email/components/ResendVerificationForm.tsx';
import {validateVerificationLinkService} from '@auth/verify-email/services/verifyEmail.service.ts';
import type {Locale} from '@i18n/locales.ts';
import {ErrorMessage} from '@shared/components/feedback/ErrorMessage.tsx';
import {Loader} from '@shared/components/feedback/Loader.tsx';
import {Notice} from '@shared/components/feedback/Notice.tsx';
import {type AsyncState, useAsync} from '@shared/hooks/useAsync.ts';
import {useDocumentTitle} from '@shared/hooks/useDocumentTitle.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {type AuthLocationState, paths} from '@shared/routing/paths.ts';
import {authClasses} from '@shared/styles/ts/login/AuthStyles.ts';
import type {ValidateEmailLinkResponse, VerifyEmailLinkParams} from '@shared/types/auth/index.ts';
import {type Dispatch, type ReactElement, type SetStateAction, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {Link, type NavigateFunction, type SetURLSearchParams, useNavigate, useSearchParams} from 'react-router-dom';
import type {Translation} from '@i18n/translation.ts';
import {hasText, textOr} from '@shared/utils/guards.ts';

function readLinkParams(searchParams: URLSearchParams): VerifyEmailLinkParams | null {
    const expires: string | null = searchParams.get('expires');
    const id: string | null = searchParams.get('id');
    const signature: string | null = searchParams.get('signature');
    const token: string | null = searchParams.get('token');
    return hasText(expires) && hasText(id) && hasText(signature) && hasText(token) ? {expires, id, signature, token} : null;
}

/**
 * NOTA (nov/2026): a página do link de confirmação. Ela confere o link
 * (GET /verify/email/validate, que não verifica nada) e, se ele vale, pede a
 * senha do cadastro para confirmar o email e entrar. Os parâmetros vão
 * exatamente como chegaram: a assinatura cobre todos eles.
 *
 * NOTA (dez/2026): bastava um clique. Quem cadastrasse o email de outra pessoa
 * ficava com a conta quando ela clicasse. E a página ganhou o seletor de idioma:
 * trocá-lo não confere o link de novo, e a senha já digitada fica no campo.
 */
export default function VerifyEmail(): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const navigate: NavigateFunction = useNavigate();
    const [searchParams]: [URLSearchParams, SetURLSearchParams] = useSearchParams();
    const params: VerifyEmailLinkParams | null = readLinkParams(searchParams);
    const [confirmed, setConfirmed]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    useDocumentTitle(t('Confirm your email'));

    const check: AsyncState<ValidateEmailLinkResponse> = useAsync<ValidateEmailLinkResponse>(
        async (signal: AbortSignal): Promise<ValidateEmailLinkResponse> => {
            // não acontece: sem os parâmetros, a chave é null e o useAsync não roda
            if (params === null) throw new Error('The confirmation link is incomplete.');
            return (await validateVerificationLinkService(locale, params, signal)).data;
        },
        params !== null ? searchParams.toString() : null
    );

    const goToLogin: () => void = (): void => {
        void navigate(paths.auth(locale), {state: {email: textOr(check.data?.email, undefined)} satisfies AuthLocationState});
    };

    const handleConfirmed: (loggedIn: boolean) => void = (loggedIn: boolean): void => {
        if (loggedIn) void navigate(paths.home(locale), {replace: true});
        else setConfirmed(true);
    };

    let content: ReactElement;
    if (params === null) {
        content = (
            <>
                <Notice tone="error">{t('This confirmation link is incomplete. Ask for a new one below.')}</Notice>
                <ResendVerificationForm/>
            </>
        );
    } else if (confirmed || check.data?.already_verified === true) {
        content = (
            <>
                <Notice tone="success">{confirmed ? t('Email confirmed! Your account is ready.') : t('This email was already confirmed.')}</Notice>
                <button type="button" className={authClasses.primaryButton} onClick={goToLogin}>{t('Log in')}</button>
            </>
        );
    } else if (check.loading) {
        content = <Loader label={t('Checking the link...')}/>;
    } else if (check.error !== null) {
        content = <ErrorMessage error={check.error} onRetry={check.reload}/>;
    } else if (check.data !== null && hasText(check.data.email)) {
        content = <ConfirmEmailForm email={check.data.email} link={params} onConfirmed={handleConfirmed}/>;
    } else {
        content = (
            <>
                <Notice tone="warning">{t('This link is invalid or expired. Ask for a new one below.')}</Notice>
                <ResendVerificationForm/>
            </>
        );
    }

    return (
        <div className={authClasses.page}>
            <div className={authClasses.card}>
                <AnimatedLogo/>
                <h1 className={authClasses.title}>{t('Confirm your email')}</h1>
                {content}
                <p className={authClasses.text}><Link className={authClasses.link} to={paths.auth(locale)}>{t('Back to login')}</Link></p>
            </div>
        </div>
    );
}
