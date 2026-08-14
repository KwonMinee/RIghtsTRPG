import { Schema, models, model, type Model } from "mongoose";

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

const Guestbook =
  (models.Guestbook as Model<IGuestbook>) || model<IGuestbook>("Guestbook", GuestbookSchema);

export default Guestbook;
