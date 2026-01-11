
export interface Nutrients {
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}

export interface ManualInputResponse {
  id: number;
  food: string;
  quantity_grams: number;
  nutrients: Nutrients;
}

export interface AiTextInputResponse {
  input: string;
  confidence: number;
  food: string;
  quantity_grams: number;
  nutrients: Nutrients;
}

export interface ImageInputResponse {
  food: string;
  quantity_grams: number;
  nutrition: Nutrients;
}

export interface DisplayResult {
    food: string;
    quantity: number;
    calories: number;
    protein?: number;
    carbs?: number;
    fat?: number;
    sourceText?: string;
    confidence?: number;
}
