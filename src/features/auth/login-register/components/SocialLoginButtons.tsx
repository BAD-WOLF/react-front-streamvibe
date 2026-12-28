// Buttons for social login (Google, GitHub, etc.)

import {authClasses} from "@shared/styles/ts/login/AuthStyles.ts";
import type {Icon} from "@shared/types/Icon.ts";
import type {ReactElement} from "react";
import {useTranslation} from "react-i18next";
import {FaGithub, FaGoogle} from "react-icons/fa";
import type {Translation} from '@i18n/translation.ts';

// NOTA (nov/2026): a API ainda não tem login social. Os botões ficam, mas
// desabilitados e avisando, em vez de não fazer nada ao clicar.
export default function SocialLoginButtons(): ReactElement {
    const {t}: Translation = useTranslation();
    const providers: Array<Icon> = [
        {name: "Google", icon: <FaGoogle/>, color: authClasses.socialTones.google},
        {name: "GitHub", icon: <FaGithub/>, color: authClasses.socialTones.github},
    ];

    return (
        <div className={authClasses.socialButtons}>
            {providers.map(({name, icon, color}: Icon): ReactElement => (
                <button
                    key={name}
                    type="button"
                    disabled
                    title={t("Coming soon")}
                    className={`${authClasses.socialButton} ${color}`}
                >
                    {icon}
                    {t("Continue with")} {name} · {t("Coming soon")}
                </button>
            ))}
        </div>
    );
}
