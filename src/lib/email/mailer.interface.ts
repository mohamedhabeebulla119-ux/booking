export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  from?: string;
}

export interface IMailerProvider {
  sendEmail(options: EmailOptions): Promise<boolean>;
}
