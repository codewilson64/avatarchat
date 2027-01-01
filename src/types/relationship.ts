export type RelationshipLevelId =
  | "stranger"
  | "acquaintance"
  | "friend"
  | "close_friend"
  | "special_someone"
  | "soulmate";

export interface RelationshipLevel {
  level: number;
  id: RelationshipLevelId;
  title: string;
  description: string;
  minXp: number;
  maxXp: number | null;
  icon: string;
}

export interface CharacterRelationship {
  characterId: string;
  xp: number;
  unlockedRewards: string[];
  createdAt: string;
  lastInteractionAt: string | null;
}
