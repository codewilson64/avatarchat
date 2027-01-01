import { CHARACTER_RELATIONSHIPS } from "@/data/characterRelationship";
import { RELATIONSHIP_LEVELS } from "@/data/relationship";
import { Text, View } from "react-native";

interface RelationshipCardProps {
  characterId: string;
}

export default function RelationshipCard({
  characterId,
}: RelationshipCardProps) {
  const relationship = CHARACTER_RELATIONSHIPS[characterId];

  if (!relationship) return null;

  const xp = relationship.xp;

  const currentLevel =
    [...RELATIONSHIP_LEVELS]
      .reverse()
      .find((level) => xp >= level.minXp) ??
    RELATIONSHIP_LEVELS[0];

  const nextLevel = RELATIONSHIP_LEVELS.find(
    (level) => level.level === currentLevel.level + 1
  );

  const progress = nextLevel
    ? (xp - currentLevel.minXp) /
      (nextLevel.minXp - currentLevel.minXp)
    : 1;

  const currentXp = xp - currentLevel.minXp;

  return (
    <View className="mt-3 gap-[9px]">
      {/* Level */}
      <View className="flex-row items-center justify-between">
        <View className="rounded-lg bg-[#30205D] px-[9px] py-[5px]">
          <Text className="text-[10px] font-extrabold tracking-[0.5px] text-[#D8B4FE]">
            LEVEL {currentLevel.level}
          </Text>
        </View>
      </View>

      {/* XP Progress */}
      <View className="gap-[6px]">
        <View className="flex-row items-center justify-between">
          <Text className="text-[11px] text-[#D0C9E8]">
            Relationship XP
          </Text>

          <Text className="text-[11px] font-bold text-white">
            {nextLevel
              ? `${currentXp} / ${
                  nextLevel.minXp - currentLevel.minXp
                } XP`
              : `${xp} XP`}
          </Text>
        </View>

        <View className="h-[7px] overflow-hidden rounded-[10px] bg-[#30205D]">
          <View
            className="h-full rounded-[10px] bg-[#EC6B91]"
            style={{ width: `${progress * 100}%` }}
          />
        </View>
      </View>
    </View>
  );
}