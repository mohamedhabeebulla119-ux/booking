import { INotificationRepository } from "@/repositories/contracts/notification.repository.interface";
import { IMailerProvider } from "@/lib/email/mailer.interface";
import { NotificationType } from "@/types/enums";

export class NotificationService {
  constructor(
    private notificationRepository?: INotificationRepository,
    private mailer?: IMailerProvider
  ) {}

  async sendBookingNotification(userId: string, email: string, bookingNumber: string) {
    throw new Error("Method not implemented.");
  }

  async getUserNotifications(userId: string) {
    throw new Error("Method not implemented.");
  }

  async markAsRead(notificationId: string) {
    throw new Error("Method not implemented.");
  }
}
