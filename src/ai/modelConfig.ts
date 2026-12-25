import { models } from "react-native-executorch";

export const CHAT_MODEL = models.llm.LFM2_5_1_2B.XNNPACK_FP16;

export const GENERATION_CONFIG = {
  temperature: 0.8,
  maxNewTokens: 256,
};