export type AppNotificationKind =
  | "agent_add_money"
  | "payment_confirmed"
  | "payment_rejected"
  | "payment_expired";

export interface AppNotification {
  id: string;
  kind: AppNotificationKind;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  href?: string;
}
