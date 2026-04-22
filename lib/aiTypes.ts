export type AIBouquetInput = {
  occasion: string;
  budget: number;
  mood: string;
  preferredColors: string[];
  sizePreference?: "small" | "medium" | "large";
};

export type AIBouquetOutput = {
  flowers: {
    productId: string;
    quantity: number;
  }[];
  fillers?: {
    productId: string;
    quantity: number;
  }[];
  wrapId: string | null;
  ribbonId: string | null;
  totalPrice: number;
  reasoning: string;
  story?: string;
  recommendations: string[];
};

export type Recommendation = {
  id: string;
  text: string;
  type: "info" | "suggestion" | "warning";
};

export type MessageCardInput = {
  tone: "romantic" | "friendly" | "formal" | "warm" | "playful";
  recipientName?: string;
  note?: string;
};
