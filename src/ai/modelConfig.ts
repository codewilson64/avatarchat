import { models } from "react-native-executorch";

// export const CHAT_MODEL = models.llm.LFM2_5_350M.XNNPACK_FP16; // works on android & ios
export const CHAT_MODEL = models.llm.LFM2_5_1_2B.XNNPACK_FP16; // works on android // crash on ios
// export const CHAT_MODEL = models.llm.LFM2_5_1_2B.MLX_INT4; // error on ios
// export const CHAT_MODEL = models.llm.LLAMA3_2_1B.XNNPACK_SPINQUANT; // works on android

export const GENERATION_CONFIG = {
  temperature: 0.8,
  maxNewTokens: 256,
};
