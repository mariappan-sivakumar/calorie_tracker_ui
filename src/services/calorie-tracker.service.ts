
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ManualInputResponse, AiTextInputResponse, ImageInputResponse } from '../models/nutrition.model';

@Injectable({
  providedIn: 'root'
})
export class CalorieTrackerService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://calorie-tracker-1rfg.onrender.com';

  getManualNutrition(foodName: string, quantity: string): Observable<ManualInputResponse> {
    const url = `${this.baseUrl}/api/food/manual_input`;
    const body = { food_name: foodName, quantity: quantity };
    return this.http.post<ManualInputResponse>(url, body);
  }

  getAiTextNutrition(prompt: string): Observable<AiTextInputResponse> {
    const url = `${this.baseUrl}/api/food/ai_input`;
    const body = { prompt };
    return this.http.post<AiTextInputResponse>(url, body);
  }

  getImageNutrition(image: File, quantity: string): Observable<ImageInputResponse> {
    const url = `${this.baseUrl}/api/food/from-image`;
    const formData = new FormData();
    formData.append('image', image, image.name);
    formData.append('quantity', quantity);
    return this.http.post<ImageInputResponse>(url, formData);
  }
}
