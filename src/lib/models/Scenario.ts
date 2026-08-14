import { Schema, models, model, Types, type Model } from "mongoose";

export interface IScenario {
  _id: string;
  slug: string;
  title: string;
  titleEn: string;
  type: "long" | "short";
  icon: "skull" | "lightning" | "pickaxe" | "human";
  summary: string;
  levelRange: string;
  playTime: string;
  dm: string;
  participants: Types.ObjectId[];
  order: number;
  createdAt: Date;
}

const ScenarioSchema = new Schema<IScenario>({
  slug: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  titleEn: { type: String, default: "" },
  type: { type: String, enum: ["long", "short"], required: true },
  icon: { type: String, enum: ["skull", "lightning", "pickaxe", "human"], default: "skull" },
  summary: { type: String, default: "" },
  levelRange: { type: String, default: "" },
  playTime: { type: String, default: "" },
  dm: { type: String, default: "" },
  participants: [{ type: Schema.Types.ObjectId, ref: "Character" }],
  order: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

const Scenario =
  (models.Scenario as Model<IScenario>) || model<IScenario>("Scenario", ScenarioSchema);

export default Scenario;
