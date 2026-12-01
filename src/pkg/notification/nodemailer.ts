import { createTransport, Transporter } from "nodemailer";
import { INotificationProvider } from "./notification.interface";

interface INodemailerConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  fromEmail: string;
}
export class NodemailerProvider implements INotificationProvider {
  private client: Transporter;
  private readonly fromEmail: string;

  constructor(config: INodemailerConfig) {
    this.client = createTransport({
      host: config.host,
      port: config.port,
      secure: false,
      auth: {
        user: config.user,
        pass: config.pass,
      },
    });
    this.fromEmail = config.fromEmail;
  }
  send = async (to: string, title: string, body: string) => {
    await this.client.sendMail({
      from: `"NGL App" <${this.fromEmail}>`,
      to: to,
      subject: title,
      html: body,
    });
  };
}
