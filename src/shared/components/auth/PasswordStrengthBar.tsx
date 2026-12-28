// Visual component of the password strength bar
import {PasswordStrength} from '@auth/utils/passwordStrength.service.ts';
import {passwordStrengthClasses} from '@shared/styles/ts/shared/PasswordStrengthStyles.ts';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';
import type {Translation} from '@i18n/translation.ts';

export default function PasswordStrengthBar({strength}: { strength: PasswordStrength; }): ReactElement {
    const {t}: Translation = useTranslation();
    // os cinco níveis do PasswordStrength do Symfony; a API exige pelo menos "Medium"
    const strengthLabel: Record<PasswordStrength, string> = {
        [PasswordStrength.VeryWeak]: t("Very weak"),
        [PasswordStrength.Weak]: t("Weak"),
        [PasswordStrength.Medium]: t("Medium"),
        [PasswordStrength.Strong]: t("Strong"),
        [PasswordStrength.VeryStrong]: t("Very strong"),
    };

    return (
        <div className={passwordStrengthClasses.container}>
            <div className={passwordStrengthClasses.track}>
                <div
                    className={`${passwordStrengthClasses.bar} ${passwordStrengthClasses.tones[strength]}`}
                    style={{width: `${((strength + 1) / 5) * 100}%`}}
                />
            </div>
            <p className={`${passwordStrengthClasses.label} ${strength < PasswordStrength.Medium ? passwordStrengthClasses.labelWeak : passwordStrengthClasses.labelAccepted}`}>
                {t('Strength')}: {strengthLabel[strength]}
            </p>
        </div>
    );
}
