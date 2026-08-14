import { Schema, models, model, type Model } from "mongoose";

export interface IAdmin {
  _id: string;
  email: string;
  passwordHash: string;
  name: string;
  createdAt: Date;
}

const AdminSchema = new Schema<IAdmin>({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  name: { type: String, required: true, default: "관리자" },
  createdAt: { type: Date, default: Date.now },
});

// Cast the cached model explicitly — without this, TS infers a union of
// `Model<any>` (from the global cache) and `Model<IAdmin>` (from model<>()),
// and query methods like findOne() fail to type-check because their
// overloads become incompatible across the union.
const Admin = (models.Admin as Model<IAdmin>) || model<IAdmin>("Admin", AdminSchema);

export default Admin;
