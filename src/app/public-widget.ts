import { NgZone } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { createCustomElement, NgElementConstructor } from '@angular/elements';
import { CreateCustomWidgetFn } from '@v-one/canvas';
import { provideRouter, Router } from '@angular/router';
import { WidgetComponent } from './widget/widget.component';
import { SettingsComponent } from './settings/settings.component';

export const createCustomWidget: CreateCustomWidgetFn<
NgElementConstructor<unknown>
> = async ({ additionalProviders }) => {
  const app = await createApplication({
    providers: [
      provideRouter([]),
      ...additionalProviders,
    ],
  });

  const widgetComp = createCustomElement(WidgetComponent, {
    injector: app.injector,
  });

  const settingsComp = createCustomElement(SettingsComponent, {
    injector: app.injector,
  });

  return {
    widget: widgetComp
    // uncomment to use settings component
    // settings: settingsComp
  };
};