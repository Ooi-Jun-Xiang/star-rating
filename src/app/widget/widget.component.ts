import { BaseCanvasComponent } from "@v-one/canvas";
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Subject, takeUntil } from "rxjs";

type Settings = {
  maxStars: number;
  allowHalf: boolean;
  allowClear: boolean;
  disabled: boolean;
  starColor: string;
  emptyColor: string;
  size: number;
};

type State = {
  value: number;
};

@Component({
  selector: "star-rating",
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="star-rating" [class.disabled]="settings.disabled">
      <span
        *ngFor="let star of stars; trackBy: trackByStar"
        class="star-wrapper"
        [style.font-size.px]="settings.size || 24"
        [style.cursor]="settings.disabled ? 'default' : 'pointer'"
        (click)="onStarClick(star)"
        (mouseenter)="onStarHover(star)"
        (mouseleave)="onStarLeave()"
      >
        <!-- Empty star (background) -->
        <span class="star empty" [style.color]="settings.emptyColor">★</span>
        <!-- Filled star (overlay) -->
        <span 
          class="star filled" 
          [style.color]="settings.starColor"
          [style.width.%]="getStarFillPercent(star)"
        >★</span>
      </span>
    </div>
  `,
  styles: [`
    .star-rating {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      user-select: none;
    }
    
    .star-rating.disabled {
      opacity: 0.6;
      pointer-events: none;
    }
    
    .star-wrapper {
      position: relative;
      display: inline-block;
      line-height: 1;
      transition: transform 0.15s ease;
    }
    
    .star-wrapper:hover {
      transform: scale(1.1);
    }
    
    .star {
      display: block;
    }
    
    .star.empty {
      position: relative;
    }
    
    .star.filled {
      position: absolute;
      top: 0;
      left: 0;
      overflow: hidden;
      white-space: nowrap;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WidgetComponent extends BaseCanvasComponent<Settings, State> implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private cdr = inject(ChangeDetectorRef);

  settings: Settings = {
    maxStars: 5,
    allowHalf: true,
    allowClear: true,
    disabled: false,
    starColor: '#facc15',
    emptyColor: '#d1d5db',
    size: 24,
  };

  value = 0;
  hoverValue: number | null = null;
  stars: number[] = [];

  ngOnInit() {
    // Subscribe to settings changes
    this.settings$.pipe(takeUntil(this.destroy$)).subscribe(settings => {
      this.settings = { ...this.settings, ...settings };
      this.stars = Array.from(
        { length: this.settings.maxStars },
        (_, i) => i + 1
      );
      this.cdr.detectChanges();
    });

    // Subscribe to state changes
    this.state$.pipe(takeUntil(this.destroy$)).subscribe(state => {
      this.value = state?.value ?? 0;
      this.cdr.detectChanges();
    });

    // Register setRating action
    this.eventsUtils.registerAction({
      actionId: 'setRating',
      nodeId: this.nodeId,
      callback: async (args: { value: number }) => {
        const newValue = Math.max(0, Math.min(args.value, this.settings.maxStars));
        this.updateRating(newValue);
        return { success: true, value: newValue };
      },
    });

    // Register clearRating action
    this.eventsUtils.registerAction({
      actionId: 'clearRating',
      nodeId: this.nodeId,
      callback: async () => {
        this.updateRating(0);
        return { success: true };
      },
    });
  }

  trackByStar(index: number, star: number): number {
    return star;
  }

  getStarFillPercent(star: number): number {
    const displayValue = this.hoverValue !== null ? this.hoverValue : this.value;
    
    if (star <= displayValue) {
      return 100; // Fully filled
    } else if (this.settings.allowHalf && star - 0.5 <= displayValue) {
      return 50; // Half filled
    }
    return 0; // Empty
  }

  onStarClick(star: number) {
    if (this.settings.disabled) return;

    let newValue: number;

    if (this.settings.allowHalf) {
      // If allowHalf, first click = half, second click = full, third = clear (if allowClear)
      if (star - 0.5 === this.value) {
        newValue = star;
      } else if (star === this.value && this.settings.allowClear) {
        newValue = 0;
      } else {
        newValue = star - 0.5;
      }
    } else {
      // Allow clearing by clicking same star
      newValue = (this.settings.allowClear && star === this.value) ? 0 : star;
    }

    this.updateRating(newValue);
  }

  onStarHover(star: number) {
    if (this.settings.disabled) return;
    this.hoverValue = star;
    this.cdr.detectChanges();
  }

  onStarLeave() {
    this.hoverValue = null;
    this.cdr.detectChanges();
  }

  private updateRating(newValue: number) {
    const previousValue = this.value;
    
    // Update ephemeral state
    this.setState({ value: newValue });

    // Dispatch event
    this.eventsUtils.dispatchEvent({
      eventName: 'onRatingChange',
      runtimeNodeId: this.runtimeNodeId,
      data: { value: newValue, previousValue },
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
