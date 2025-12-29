export const EmailServiceToken = Symbol('EmailServiceToken');

export interface EmailService {
  sendSuratPemanggilanEmail(data: Record<string, any>): Promise<string>;
}
