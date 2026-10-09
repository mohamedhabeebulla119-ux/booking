import { EmailOptions, IMailerProvider } from "./mailer.interface";

export class NodeMailerProvider implements IMailerProvider {
  async sendEmail(options: EmailOptions): Promise<boolean> {
    // Nodemailer / SMTP delivery stub
    return true;
  }
}

export const mailer = new NodeMailerProvider();
