import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Store } from '@ngrx/store';
import { NotificationService } from '@core/services';
import { PageHeaderComponent } from '@shared/components';
import { SiteSettings } from '@features/settings';
import { SettingsActions, selectSiteSettings } from '@features/settings';

/** Site settings editor. */
@Component({
  selector: 'app-admin-settings-page',
  standalone: true,
  imports: [AsyncPipe, ReactiveFormsModule, MatButtonModule, MatCheckboxModule, MatFormFieldModule, MatInputModule, PageHeaderComponent],
  templateUrl: './settings.page.html',
  styles: [
    `
      form { display: grid; gap: 1rem; max-width: 640px; }
      .row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    `,
  ],
})
export class AdminSettingsPage {
  private readonly store = inject(Store);
  private readonly notify = inject(NotificationService);
  private readonly settings$ = this.store.select(selectSiteSettings);
  /** Settings form; patched once the slice has loaded. */
  readonly form = new FormBuilder().nonNullable.group({
    site_title: ['', Validators.required],
    tagline: [''],
    posts_per_page: [9, [Validators.required, Validators.min(1)]],
    comments_enabled: [true],
    meta_title: [''],
    meta_description: [''],
  });
  /** Whether seeded settings have been loaded into the form. */
  patched = false;

  constructor() {
    this.store.dispatch(SettingsActions.loadSettings());
    this.settings$.subscribe((settings) => {
      if (!settings || this.patched) return;
      this.patched = true;
      this.form.patchValue({
        site_title: settings.site_title,
        tagline: settings.tagline,
        posts_per_page: settings.posts_per_page,
        comments_enabled: settings.comments_enabled,
        meta_title: settings.seo_defaults.meta_title,
        meta_description: settings.seo_defaults.meta_description,
      });
    });
  }

  /** Persists settings through the slice. */
  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const values = this.form.getRawValue();
    const fallback: SiteSettings = {
      site_title: 'Kinetix',
      tagline: '',
      logo_url: '',
      social_links: { twitter: '', facebook: '', instagram: '', youtube: '', linkedin: '', github: '' },
      seo_defaults: { meta_title: values.meta_title, meta_description: values.meta_description, og_image: '' },
      posts_per_page: values.posts_per_page,
      comments_enabled: values.comments_enabled,
    };
    this.store.dispatch(SettingsActions.updateSettings({ settings: fallback }));
    this.notify.success('Settings saved');
  }
}
