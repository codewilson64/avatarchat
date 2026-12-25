import type { ImageSourcePropType } from "react-native";

export type CharacterInterest = {
  name: string;
  icon: string;
};

export type Character = {
  id: string;
  name: string;
  description: string;
  about: string;
  tags: string[];
  interests: CharacterInterest[];
  image: ImageSourcePropType;
};