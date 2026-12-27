import {resendVerificationService} from '@auth/verify-email/services/verifyEmail.service.ts';
import type {Locale} from '@i18n/locales.ts';
import {useLocale} from '@shared/hooks/useLocale.ts';
import {type Dispatch, type SetStateAction, useEffect, useState} from 'react';

export type ResendStatus = 'idle' | 'sending' | 'sent' | 'error';

const COOLDOWN_SECONDS: number = 30;

export type UseResendVerificationReturn = {
    status: ResendStatus;
    error: unknown;
    cooldown: number;
    resend: (email: string) => Promise<void>;
};

/** POST /{locale}/api/resend-verification, com uma espera entre um envio e outro. */
export function useResendVerification(): UseResendVerificationReturn {
    const locale: Locale = useLocale();
    const [status, setStatus]: [ResendStatus, Dispatch<SetStateAction<ResendStatus>>] = useState<ResendStatus>('idle');
    const [error, setError]: [unknown, Dispatch<SetStateAction<unknown>>] = useState<unknown>(null);
    const [cooldown, setCooldown]: [number, Dispatch<SetStateAction<number>>] = useState<number>(0);

    useEffect((): (() => void) | undefined => {
        if (cooldown <= 0) return undefined;
        const timeout: ReturnType<typeof setTimeout> = setTimeout((): void => setCooldown(cooldown - 1), 1000);
        return (): void => clearTimeout(timeout);
    }, [cooldown]);

    // NOTA (dez/2026): o erro na tela está escrito no idioma de antes.
    useEffect((): void => {
        setError(null);
        setStatus((current: ResendStatus): ResendStatus => current === 'error' ? 'idle' : current);
    }, [locale]);

    const resend: (email: string) => Promise<void> = async (email: string): Promise<void> => {
        setStatus('sending');
        setError(null);
        try {
            await resendVerificationService(locale, {email: email.trim()});
            setStatus('sent');
            setCooldown(COOLDOWN_SECONDS);
        } catch (caught: unknown) {
            setError(caught);
            setStatus('error');
        }
    };

    return {status, error, cooldown, resend};
}
