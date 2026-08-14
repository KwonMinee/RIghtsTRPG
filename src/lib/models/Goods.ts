import { Schema, models, model, type Model } from "mongoose";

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

const Goods = (models.Goods as Model<IGoods>) || model<IGoods>("Goods", GoodsSchema);

export default Goods;
