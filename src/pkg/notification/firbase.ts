import { getMessaging, Message } from "firebase-admin/messaging";
import { INotificationProvider } from "./notification.interface";
import { App, initializeApp, cert } from "firebase-admin/app";
export class FirebaseProvider implements INotificationProvider {
  private readonly client: App;
  constructor(config: any) {
    this.client = initializeApp({
      credential: cert(config),
    });
  }
  async send(to: string, title: string, body: string): Promise<void> {
    const message: Message = {
      token: to,
      notification: {
        title,
        body,
      },
    };
    await getMessaging(this.client).send(message);
  }
}
