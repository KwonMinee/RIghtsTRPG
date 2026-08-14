import { Schema, models, model } from "mongoose";

export interface IGuestbook {
  _id: string;
  nickname: string;
  passwordHash: string;
  message: string;
  createdAt: Date;
}

const GuestbookSchema = new Schema<IGuestbook>({
  nickname: { type: String, required: true, trim: true },
  passwordHash: { type: String, required: true },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export default models.Guestbook || model<IGuestbook>("Guestbook", GuestbookSchema);
