import type {Locale} from '@i18n/locales.ts';
import type {Translation} from '@i18n/translation.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {systemClasses} from '@shared/styles/ts/system/SystemStyles.ts';
import {formatPercent, ratioOf, usageTone} from '@system/utils/systemFormat.ts';
import type {ReactElement} from 'react';
import {useTranslation} from 'react-i18next';

/**
 * A barra de um uso: verde até 70%, âmbar até 90% e vermelha acima.
 * `hideLabel` deixa o rótulo só para leitores de tela (numa lista, o item já
 * diz o que é).
 */
function MeterBar({label, ratio, text, hideLabel}: { label: string; ratio: number; text: string; hideLabel: boolean }): ReactElement {
    return (
        <div className={systemClasses.meter}>
            <div className={systemClasses.meterText}>
                <span className={hideLabel ? 'sr-only' : systemClasses.label}>{label}</span>
                <span>{text}</span>
            </div>
            <div
                className={systemClasses.meterTrack}
                role="meter"
                aria-label={label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(ratio * 100)}
                aria-valuetext={text}
            >
                <div className={`${systemClasses.meterFill} ${systemClasses.meterTones[usageTone(ratio)]}`} style={{width: `${ratio * 100}%`}}/>
            </div>
        </div>
    );
}

/**
 * Um uso (memória, disco, processos) com os números: "6,2 GB de 15,5 GB (40%)".
 *
 * NOTA (nov/2026): criado com o painel do sistema (ROLE_DEV).
 */
export function Meter({label, used, total, format, hideLabel = false}: {
    label: string;
    used: number;
    total: number;
    format: (value: number) => string;
    hideLabel?: boolean | undefined;
}): ReactElement {
    const {t}: Translation = useTranslation();
    const locale: Locale = useLocale();
    const ratio: number = ratioOf(used, total);

    return (
        <MeterBar
            label={label}
            ratio={ratio}
            text={`${t('{{used}} of {{total}}', {used: format(used), total: format(total)})} (${formatPercent(ratio, locale)})`}
            hideLabel={hideLabel}
        />
    );
}

/** Um uso que só tem a porcentagem (a CPU); `ratio` null = ainda medindo, e aparece `pending`. */
export function PercentMeter({label, ratio, pending}: { label: string; ratio: number | null; pending: string }): ReactElement {
    const locale: Locale = useLocale();

    return <MeterBar label={label} ratio={ratio ?? 0} text={ratio !== null ? formatPercent(ratio, locale) : pending} hideLabel={false}/>;
}
