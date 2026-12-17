import fs from "fs";
import path from "path";
import nodemailer, { type Transporter } from "nodemailer";
import { EmailOptions, IMailerProvider } from "./mailer.interface";

/**
 * Sends email over SMTP when SMTP_HOST / SMTP_USER / SMTP_PASS are set.
 * Without SMTP credentials (local development) each email is written to
 * `.emails/<timestamp>-<to>.html` so it can be opened in a browser.
 */
export class NodeMailerProvider implements IMailerProvider {
  private transporter: Transporter | null = null;

  private get smtpConfigured() {
    return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  }

  private getTransporter(): Transporter {
    if (!this.transporter) {
      const port = Number(process.env.SMTP_PORT) || 587;
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
    }
    return this.transporter;
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    const from = options.from || process.env.EMAIL_FROM || process.env.SMTP_USER || "no-reply@localhost";

    if (!this.smtpConfigured) {
      if (process.env.NODE_ENV === "production") return false;
      return this.saveToOutbox(from, options);
    }

    try {
      await this.getTransporter().sendMail({
        from,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });
      return true;
    } catch (err) {
      console.error(`[MAIL] Failed to send "${options.subject}" to ${options.to}:`, err);
      return false;
    }
  }

  private saveToOutbox(from: string, options: EmailOptions): boolean {
    try {
      const dir = path.join(process.cwd(), ".emails");
      fs.mkdirSync(dir, { recursive: true });
      const safeTo = options.to.replace(/[^a-z0-9@._-]/gi, "_");
      const file = path.join(dir, `${Date.now()}-${safeTo}.html`);
      const header = `<!-- From: ${from} | To: ${options.to} | Subject: ${options.subject} -->\n`;
      fs.writeFileSync(file, header + options.html, "utf-8");
      console.log(`[MAIL] SMTP not configured — saved "${options.subject}" for ${options.to} to ${file}`);
      return true;
    } catch (err) {
      console.error("[MAIL] Could not write email to outbox:", err);
      return false;
    }
  }
}

export const mailer = new NodeMailerProvider();
