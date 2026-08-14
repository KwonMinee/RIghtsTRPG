export type CardColor = "yellow" | "pink" | "mint";

export interface Character {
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
  cardColor: CardColor;
  background: string;
  order: number;
  createdAt: string;
}

export interface ScenarioParticipant {
  _id: string;
  name: string;
  nameEn: string;
  slug: string;
  image: string;
}

export interface Scenario {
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
  participants: ScenarioParticipant[];
  order: number;
  createdAt: string;
}

export interface Post {
  _id: string;
  refType: "scenario" | "character";
  refId: string;
  title: string;
  author: string;
  content: string;
  coverImage: string;
  tags: string[];
  createdAt: string;
}

export interface GoodsItem {
  _id: string;
  title: string;
  category: string;
  image: string;
  description: string;
  createdAt: string;
}

export interface GuestbookEntry {
  _id: string;
  nickname: string;
  message: string;
  createdAt: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
}
