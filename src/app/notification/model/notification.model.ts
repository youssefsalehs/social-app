import { Schema, model } from "mongoose";

const schema = new Schema({});

const Notification = model("Notification", schema);
export default Notification;
