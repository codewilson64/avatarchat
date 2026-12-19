import { Character } from "@/types/character";

export const featuredCharacter: Character = {
  id: "luna",
  name: "Luna",
  description: "Your mysterious companion who loves talking about the universe.",
  tags: ["Friendly", "Intellectual", "Curious"],
  image: require("../../assets/characters/luna.png"),
};

export const popularCharacters: Character[] = [
  {
    id: "aria",
    name: "Aria",
    description: "Elegant and calm",
    tags: ["Elegant", "Calm"],
    image: require("../../assets/characters/aria.png"),
  },
  {
    id: "mika",
    name: "Mika",
    description: "Cheerful and playful",
    tags: ["Cheerful", "Playful"],
    image: require("../../assets/characters/mika.png"),
  },
  {
    id: "elena",
    name: "Elena",
    description: "Gentle and supportive",
    tags: ["Gentle", "Supportive"],
    image: require("../../assets/characters/elena.png"),
  },
  {
    id: "akari",
    name: "Akari",
    description: "Adventurous",
    tags: ["Adventurous", "Energetic"],
    image: require("../../assets/characters/akari.png"),
  },
  {
    id: "koharu",
    name: "Koharu",
    description: "Sweet and affectionate",
    tags: ["Sweet", "Affectionate"],
    image: require("../../assets/characters/koharu.png"),
  },
  {
    id: "reina",
    name: "Reina",
    description: "Quiet and mysterious",
    tags: ["Mysterious", "Independent"],
    image: require("../../assets/characters/reina.png"),
  },
];
