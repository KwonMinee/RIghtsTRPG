import { Schema, models, model, Types, type Model } from "mongoose";

export interface IPost {
  _id: string;
  refType: "scenario" | "character";
  refId: Types.ObjectId;
  title: string;
  author: string;
  content: string;
  coverImage: string;
  tags: string[];
  createdAt: Date;
}

const PostSchema = new Schema<IPost>({
  refType: { type: String, enum: ["scenario", "character"], required: true },
  refId: { type: Schema.Types.ObjectId, required: true },
  title: { type: String, required: true },
  author: { type: String, default: "" },
  content: { type: String, default: "" },
  coverImage: { type: String, default: "" },
  tags: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
});

PostSchema.index({ refType: 1, refId: 1, createdAt: -1 });

const Post = (models.Post as Model<IPost>) || model<IPost>("Post", PostSchema);

export default Post;
