import {Notice} from '@shared/components/feedback/Notice.tsx';
import {authClasses} from "@shared/styles/ts/login/AuthStyles.ts";
import type {ReactElement} from "react";
import {useTranslation} from "react-i18next";
import type {Translation} from '@i18n/translation.ts';

export default function RepasswordSuccess(): ReactElement {
    const {t}: Translation = useTranslation();

    return (
        <div className={authClasses.passwordChanged}>
            <h2 className={authClasses.passwordChangedTitle}>{t("Your password has been successfully changed!")}</h2>
            <p className={authClasses.passwordChangedText}>{t("You can now log in with your new password.")}</p>
            <Notice tone="info">{t("For your safety, every session of your account was closed; log in again on each device.")}</Notice>
        </div>
    );
}
