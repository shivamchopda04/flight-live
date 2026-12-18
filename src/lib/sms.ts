// STUB. A real version would call a provider (for example Twilio) here, using secret keys from env.
// Today it only writes to the terminal and to a small in-memory log, so it costs nothing.

export interface SmsLogEntry { at: number; to: string; message: string; provider: string }

const g = globalThis as unknown as { __smsLog?: SmsLogEntry[] };
const log = () => (g.__smsLog ??= []);

export function getSmsLog(): SmsLogEntry[] {
  return log().slice(-20).reverse();
}

export async function sendSms(to: string, message: string): Promise<void> {
  const provider = process.env.SMS_PROVIDER ?? "stub";
  const masked = to.replace(/\d(?=\d{4})/g, "*"); // never log a full phone number
  if (provider !== "stub") console.warn(`[sendSms] provider "${provider}" is not implemented, using stub`);
  console.log(`[sendSms:stub] to ${masked}: ${message}`);
  log().push({ at: Date.now(), to: masked, message, provider: "stub" });
}
