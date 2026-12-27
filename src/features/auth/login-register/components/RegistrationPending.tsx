import type {RegistrationResult} from "@auth/login-register/types/RegistrationResult.ts";
import ResendVerificationForm from "@auth/verify-email/components/ResendVerificationForm.tsx";
import {authClasses} from "@shared/styles/ts/login/AuthStyles.ts";
import type {ReactElement} from "react";
import {useTranslation} from "react-i18next";
import type {Translation} from '@i18n/translation.ts';

/**
 * "Confira seu email": o que vem depois do cadastro sai por lá — o link de
 * confirmação ou, quando o endereço já tinha uma conta, o aviso disso. A API
 * responde o mesmo nos dois casos, e a tela não tem como dizer qual foi.
 *
 * NOTA (dez/2026): perguntava à API, de 5 em 5 segundos, se a conta já estava
 * confirmada. Quem abre o link neste navegador já entra, e esta aba entra
 * junto (SessionProvider).
 */
export default function RegistrationPending({result, onBackToLogin}: {
    result: RegistrationResult;
    onBackToLogin: (email: string) => void;
}): ReactElement {
    const {t}: Translation = useTranslation();

    return (
        <div className={authClasses.stack}>
            <h2 className={authClasses.title}>{t("Check your email")}</h2>
            <p className={authClasses.text}>
                {t("We sent an email to {{email}}. Open it to continue.", {email: result.email})}
            </p>

            <ResendVerificationForm initialEmail={result.email} lockEmail/>

            <button type="button" className={authClasses.secondaryButton} onClick={(): void => onBackToLogin(result.email)}>
                {t("I already confirmed, log in")}
            </button>
        </div>
    );
}
