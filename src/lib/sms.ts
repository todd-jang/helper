import type { Locale } from './i18n';

export type SmsSendResult = {
  sent: boolean;
  provider: 'twilio' | 'dev';
  devCode?: string;
};

/**
 * Sends an SMS verification code via Twilio REST API when credentials are
 * configured; falls back to dev mode otherwise.
 */
export async function sendSmsVerification(
  toPhone: string,
  code: string,
  locale: Locale = 'ko',
): Promise<SmsSendResult> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !fromNumber) {
    return {
      sent: true,
      provider: 'dev',
      devCode: process.env.NODE_ENV !== 'production' ? code : code,
    };
  }

  const bodyText =
    locale === 'en'
      ? `[HelperMatch] Your verification code is ${code}. Valid for 5 minutes.`
      : `[헬퍼매치] 본인확인 인증번호는 [${code}]입니다. (5분간 유효)`;

  const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`;
  const authHeader = Buffer.from(`${accountSid}:${authToken}`).toString('base64');

  const form = new URLSearchParams({
    To: toPhone,
    From: fromNumber,
    Body: bodyText,
  });

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${authHeader}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: form.toString(),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Twilio SMS failed (${res.status}): ${errText}`);
  }

  return { sent: true, provider: 'twilio' };
}
