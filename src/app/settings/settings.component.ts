import { ChangeDetectionStrategy, Component } from '@angular/core';

import { BaseCanvasSettingsComponent } from '@v-one/canvas';
@Component({
  selector: 'settings-component',
  standalone: true,
  imports: [],
  template: ` <p>settings works!</p> `,
  styles: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent extends BaseCanvasSettingsComponent {}
