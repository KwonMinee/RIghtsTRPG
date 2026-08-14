import { Schema, models, model, type Model } from "mongoose";

export interface ICharacter {
  _id: string;
  slug: string;
  name: string;
  nameEn: string;
  title: string;
  race: string;
  className: string;
  alignment: string;
  level: number;
  hp: number;
  maxHp: number;
  image: string;
  cardColor: "yellow" | "pink" | "mint";
  background: string;
  order: number;
  createdAt: Date;
}

const CharacterSchema = new Schema<ICharacter>({
  slug: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  nameEn: { type: String, default: "" },
  title: { type: String, default: "" },
  race: { type: String, default: "" },
  className: { type: String, default: "" },
  alignment: { type: String, default: "" },
  level: { type: Number, default: 1 },
  hp: { type: Number, default: 10 },
  maxHp: { type: Number, default: 10 },
  image: { type: String, default: "" },
  cardColor: { type: String, enum: ["yellow", "pink", "mint"], default: "yellow" },
  background: { type: String, default: "" },
  order: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

const Character =
  (models.Character as Model<ICharacter>) || model<ICharacter>("Character", CharacterSchema);

export default Character;
