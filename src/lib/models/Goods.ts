import { Schema, models, model } from "mongoose";

export interface IGoods {
  _id: string;
  title: string;
  category: string;
  image: string;
  description: string;
  createdAt: Date;
}

const GoodsSchema = new Schema<IGoods>({
  title: { type: String, required: true },
  category: { type: String, default: "기타" },
  image: { type: String, default: "" },
  description: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

export default models.Goods || model<IGoods>("Goods", GoodsSchema);
