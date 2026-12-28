// Component for the image with floating animation

import {authClasses} from "@shared/styles/ts/login/AuthStyles.ts";
import type {ReactElement} from "react";
import {useTranslation} from "react-i18next";
import type {Translation} from '@i18n/translation.ts';

export default function AnimatedLogo(): ReactElement {
    const {t}: Translation = useTranslation();

    return (
        <div className={authClasses.logo}>
            <img src="https://files.catbox.moe/txrqod.png" alt={t("Illustration")}/>
        </div>
    );
}
