import { ChangeDetectionStrategy, Component } from '@angular/core';
import { WidgetComponent } from './widget/widget.component';
import { SettingsComponent } from './settings/settings.component';
import { node$ } from './app.config';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [WidgetComponent, SettingsComponent],
  template: `
    <div style="padding: 40px; font-family: sans-serif;">
      <h2>Star Rating Widget - Local Development</h2>
      
      <div style="margin: 20px 0; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
        <h3>Widget Preview</h3>
        <star-rating 
          nodeId="test-node-123" 
          [contextIds]="[]" 
          runtimeNodeId="test-node-123-runtime">
        </star-rating>
      </div>

      <div style="margin-top: 20px; color: #666; font-size: 14px;">
        <p>Click on stars to rate. Check browser console for events.</p>
        <p>Settings: 5 stars, allow clear, gold color (#facc15), 24px size</p>
      </div>
    </div>
  `,
  styles: ``,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent {
  public canvasNode$ = node$;
}
