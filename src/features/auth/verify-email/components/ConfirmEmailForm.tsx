import {loginService} from '@auth/login-register/services/auth.service.ts';
import {verifyEmailService} from '@auth/verify-email/services/verifyEmail.service.ts';
import type {Locale} from '@i18n/locales.ts';
import type {SessionValue} from '@shared/auth/sessionContext.ts';
import {useSession} from '@shared/auth/useSession.ts';
import InputFieldGroup from '@shared/components/auth/InputFieldGroup.tsx';
import {ErrorMessage} from '@shared/components/feedback/ErrorMessage.tsx';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {type AuthLocationState, paths} from '@shared/routing/paths.ts';
import {authClasses} from '@shared/styles/ts/login/AuthStyles.ts';
import type {VerifyEmailLinkParams} from '@shared/types/auth/index.ts';
import {type Dispatch, type FormEvent, type ReactElement, type SetStateAction, useEffect, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {FaLock} from 'react-icons/fa';
import {Link} from 'react-router-dom';
import type {Translation} from '@i18n/translation.ts';

/**
 * O link vale: a pessoa digita a senha que criou no cadastro, o email é
 * confirmado e ela já entra. Quem não sabe a senha (outra pessoa cadastrou o
 * seu email, ou ela esqueceu) escolhe outra pela troca de senha, que também
 * confirma o email.
 *
 * O email vai num campo só de leitura para o gerenciador de senhas do
 * navegador achar a senha certa.
 *
 * NOTA (dez/2026): criado quando a API passou a pedir a senha.
 */
export default function ConfirmEmailForm({email, link, onConfirmed}: {
    email: string;
    link: VerifyEmailLinkParams;
    /** false quando o email foi confirmado, mas o login não deu certo */
    onConfirmed: (loggedIn: boolean) => void;
}): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const session: SessionValue = useSession();
    const [password, setPassword]: [string, Dispatch<SetStateAction<string>>] = useState<string>('');
    const [showPassword, setShowPassword]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);
    const [passwordError, setPasswordError]: [string | undefined, Dispatch<SetStateAction<string | undefined>>] = useState<string | undefined>(undefined);
    const [apiError, setApiError]: [unknown, Dispatch<SetStateAction<unknown>>] = useState<unknown>(null);
    const [isLoading, setIsLoading]: [boolean, Dispatch<SetStateAction<boolean>>] = useState<boolean>(false);

    // o erro na tela está escrito no idioma de antes
    useEffect((): void => {
        setPasswordError(undefined);
        setApiError(null);
    }, [locale]);

    const logIn: () => Promise<boolean> = async (): Promise<boolean> => {
        try {
            session.startSession((await loginService({email, password})).token);
            return true;
        } catch {
            return false; // o email já está confirmado: a página oferece o login
        }
    };

    const confirm: () => Promise<void> = async (): Promise<void> => {
        setIsLoading(true);
        setApiError(null);
        try {
            await verifyEmailService(locale, link, {password});
        } catch (error: unknown) {
            setApiError(error);
            setIsLoading(false);
            return;
        }
        onConfirmed(await logIn());
    };

    const handleSubmit: (event: FormEvent<HTMLFormElement>) => void = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        setPasswordError(password === '' ? t('Password is required.') : undefined);
        if (password !== '') void confirm();
    };

    return (
        <form className={authClasses.stack} onSubmit={handleSubmit} noValidate>
            <p className={authClasses.text}>{t('Type the password you created to confirm your email and log in.')}</p>
            <input className={authClasses.emailInput} type="email" value={email} aria-label={t('Your email')} autoComplete="username" readOnly/>
            <InputFieldGroup
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder={t('Tell me your password')}
                value={password}
                setter={setPassword}
                icon={<FaLock/>}
                error={passwordError}
                autoComplete="current-password"
                isLoading={isLoading}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
            />
            {apiError !== null && <ErrorMessage error={apiError}/>}
            <button type="submit" className={authClasses.primaryButton} disabled={isLoading}>
                {isLoading ? t('Confirming...') : t('Confirm my email')}
            </button>
            <p className={authClasses.text}>
                <Link className={authClasses.link} to={paths.repassword(locale)} state={{email} satisfies AuthLocationState}>{t('Forgot your password?')}</Link>
            </p>
        </form>
    );
}
