// Component displayed after successful login

import {authClasses} from "@shared/styles/ts/login/AuthStyles.ts";
import type {ReactElement} from "react";
import {useTranslation} from "react-i18next";
import type {Translation} from '@i18n/translation.ts';

export default function AuthSuccess(): ReactElement {
    const {t}: Translation = useTranslation();

    return (
        <div className={authClasses.loggedIn}>
            <h2 className={authClasses.loggedInTitle}>{t("Login successful!")}</h2>
            <p className={authClasses.loggedInText}>{t("You will be redirected shortly...")}</p>
        </div>
    );
}
