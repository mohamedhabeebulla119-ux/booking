import { NotificationEntity } from "@/types/entities/notification.entity";
import { NotificationType } from "@/types/enums";

export interface INotificationRepository {
  findByUserId(userId: string): Promise<NotificationEntity[]>;
  create(userId: string, type: NotificationType, title: string, message: string, metadata?: Record<string, unknown>): Promise<NotificationEntity>;
  markAsRead(id: string): Promise<boolean>;
}
