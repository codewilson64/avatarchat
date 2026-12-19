import type { ImageSourcePropType } from "react-native";

export type Character = {
  id: string;
  name: string;
  description: string;
  tags: string[];
  image: ImageSourcePropType;
};