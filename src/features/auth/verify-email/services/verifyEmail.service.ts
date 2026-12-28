import type {Locale} from '@i18n/locales.ts';
import {apiRequest} from '@shared/api/httpClient.ts';
import type {ApiResult} from '@shared/types/api/envelope.ts';
import type {
    ResendVerificationPayload, ResendVerificationResponse, ValidateEmailLinkResponse, VerifyEmailLinkParams, VerifyEmailPayload,
    VerifyEmailResponse
} from '@shared/types/auth/index.ts';

/**
 * Send the confirmation email again (POST /{locale}/api/resend-verification).
 * The answer is the same for every address, with or without an account.
 */
export async function resendVerificationService(locale: Locale, payload: ResendVerificationPayload): Promise<ApiResult<ResendVerificationResponse>> {
    return apiRequest<ResendVerificationResponse>(locale, '/resend-verification', {method: 'POST', body: payload});
}

/**
 * Check the confirmation link without verifying (GET /{locale}/api/verify/email/validate).
 * Any locale works: the signature covers the parameters, not the address.
 */
export async function validateVerificationLinkService(locale: Locale, params: VerifyEmailLinkParams, signal?: AbortSignal): Promise<ApiResult<ValidateEmailLinkResponse>> {
    return apiRequest<ValidateEmailLinkResponse>(locale, '/verify/email/validate', {query: params, signal});
}

/**
 * Verify the email with the link of the email and the password of the
 * registration (POST /{locale}/api/verify/email). 400: wrong password, or
 * invalid, expired or tampered link; 429: too many wrong passwords.
 */
export async function verifyEmailService(locale: Locale, params: VerifyEmailLinkParams, payload: VerifyEmailPayload): Promise<ApiResult<VerifyEmailResponse>> {
    return apiRequest<VerifyEmailResponse>(locale, '/verify/email', {method: 'POST', query: params, body: payload});
}
