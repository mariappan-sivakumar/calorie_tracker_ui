
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CalorieTrackerService } from './services/calorie-tracker.service';
import { DisplayResult } from './models/nutrition.model';
import { lastValueFrom } from 'rxjs';

type ActiveTab = 'manual' | 'ai-text' | 'image';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule]
})
export class AppComponent {
  private calorieService = inject(CalorieTrackerService);

  activeTab = signal<ActiveTab>('manual');
  isLoading = signal(false);
  error = signal<string | null>(null);
  result = signal<DisplayResult | null>(null);

  // Manual form signals
  manualFoodName = signal('');
  manualQuantity = signal('');

  // AI text form signal
  aiPrompt = signal('');

  // Image form signals
  imageFile = signal<File | null>(null);
  imageQuantity = signal('');
  imagePreviewUrl = signal<string | null>(null);

  selectTab(tab: ActiveTab): void {
    this.activeTab.set(tab);
    this.resetState();
  }

  private resetState(): void {
    this.isLoading.set(false);
    this.error.set(null);
    this.result.set(null);
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      this.imageFile.set(file);

      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreviewUrl.set(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  async onManualSubmit(): Promise<void> {
    if (!this.manualFoodName() || !this.manualQuantity()) return;

    this.isLoading.set(true);
    this.error.set(null);
    this.result.set(null);

    try {
      const response = await lastValueFrom(
        this.calorieService.getManualNutrition(this.manualFoodName(), this.manualQuantity())
      );
      this.result.set({
        food: response.food,
        quantity: response.quantity_grams,
        calories: response.nutrients.calories,
        protein: response.nutrients.protein,
        carbs: response.nutrients.carbs,
        fat: response.nutrients.fat,
      });
    } catch (err) {
      this.error.set('Failed to fetch nutrition data. Please check your input and try again.');
      console.error(err);
    } finally {
      this.isLoading.set(false);
    }
  }

  async onAiTextSubmit(): Promise<void> {
    if (!this.aiPrompt()) return;
    
    this.isLoading.set(true);
    this.error.set(null);
    this.result.set(null);

    try {
      const response = await lastValueFrom(
        this.calorieService.getAiTextNutrition(this.aiPrompt())
      );
      this.result.set({
        food: response.food,
        quantity: response.quantity_grams,
        calories: response.nutrients.calories,
        protein: response.nutrients.protein,
        carbs: response.nutrients.carbs,
        fat: response.nutrients.fat,
        sourceText: response.input,
        confidence: response.confidence
      });
    } catch (err) {
      this.error.set('AI failed to process the request. Please try a different description.');
      console.error(err);
    } finally {
      this.isLoading.set(false);
    }
  }

  async onImageSubmit(): Promise<void> {
    const file = this.imageFile();
    if (!file || !this.imageQuantity()) return;

    this.isLoading.set(true);
    this.error.set(null);
    this.result.set(null);

    try {
      const response = await lastValueFrom(
        this.calorieService.getImageNutrition(file, this.imageQuantity())
      );
      this.result.set({
        food: response.food,
        quantity: response.quantity_grams,
        calories: response.nutrition.calories,
        protein: response.nutrition.protein,
        carbs: response.nutrition.carbs,
        fat: response.nutrition.fat,
        sourceText: `Image of ${response.food}`
      });
    } catch (err) {
      this.error.set('AI failed to identify the food from the image. Please try another image.');
      console.error(err);
    } finally {
      this.isLoading.set(false);
    }
  }
}
