import { FirebaseProvider } from "../../pkg/notification/firbase";
import { MailJetProvider } from "../../pkg/notification/mailJet";
import { NodemailerProvider } from "../../pkg/notification/nodemailer";
import { env } from "../config/env";
import fs from "node:fs";
export const nodemailerProvider = new NodemailerProvider({
  host: env.nodemailer.host,
  port: env.nodemailer.port,
  user: env.nodemailer.user,
  pass: env.nodemailer.pass,
  fromEmail: env.nodemailer.fromEmail,
});

export const mailjetProvider = new MailJetProvider({
  apiKey: env.mailJet.apiKey,
  apiSecret: env.mailJet.secretKey,
  fromEmail: env.mailJet.fromEmail,
  fromName: env.mailJet.fromName,
});
const firbaseConfig = JSON.parse(
  fs.readFileSync(
    "src/lib/config/glimpse-3a48e-firebase-adminsdk-fbsvc-f838cb3338.json",
    { encoding: "utf-8" },
  ),
);
export const firebaseProvider = new FirebaseProvider(firbaseConfig);
