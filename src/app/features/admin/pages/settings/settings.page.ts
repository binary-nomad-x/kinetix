import { AsyncPipe } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Actions, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { NotificationService } from '@core/services';
import { PageHeaderComponent } from '@shared/components';
import { SiteSettings } from '@features/settings';
import {
  SettingsActions,
  selectSettingsError,
  selectSettingsLoading,
  selectSiteSettings,
} from '@features/settings';

/** Site settings editor with validation and safe merge of loaded values. */
@Component({
  selector: 'app-admin-settings-page',
  standalone: true,
  imports: [
    AsyncPipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    PageHeaderComponent,
  ],
  templateUrl: './settings.page.html',
  styleUrl: './settings.page.css',
})
export class AdminSettingsPage {
  private readonly store = inject(Store);
  private readonly notify = inject(NotificationService);
  private readonly actions$ = inject(Actions);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);

  /** Settings from the store. */
  readonly settings$ = this.store.select(selectSiteSettings);
  /** Loading flag. */
  readonly loading$ = this.store.select(selectSettingsLoading);
  /** Error message. */
  readonly error$ = this.store.select(selectSettingsError);

  /** True while a save is in flight. */
  saving = false;
  /** True after a submit attempt. */
  submitted = false;
  /** Whether the form has been initialized from loaded settings. */
  private patched = false;
  /** Latest loaded settings, used to preserve fields not exposed in the form. */
  private currentSettings: SiteSettings | null = null;

  /** Settings form. Includes fields needed to preserve all SiteSettings values. */
  readonly form = this.fb.nonNullable.group({
    site_title: ['', [Validators.required, Validators.maxLength(120)]],
    tagline: ['', [Validators.maxLength(160)]],
    logo_url: [''],
    posts_per_page: [9, [Validators.required, Validators.min(1), Validators.max(100)]],
    comments_enabled: [true],
    social_links: this.fb.nonNullable.group({
      twitter: [''],
      facebook: [''],
      instagram: [''],
      youtube: [''],
      linkedin: [''],
      github: [''],
    }),
    seo_defaults: this.fb.nonNullable.group({
      meta_title: ['', [Validators.maxLength(120)]],
      meta_description: ['', [Validators.maxLength(300)]],
      og_image: [''],
    }),
  });

  constructor() {
    this.store.dispatch(SettingsActions.loadSettings());

    this.settings$.pipe(takeUntilDestroyed()).subscribe((settings) => {
      if (!settings) return;
      this.currentSettings = settings;
      if (this.patched) return;
      this.patchForm(settings);
      this.patched = true;
    });

    this.actions$
      .pipe(ofType(SettingsActions.updateSettingsSuccess), takeUntilDestroyed())
      .subscribe(({ settings }) => {
        this.saving = false;
        this.currentSettings = settings;
        // Re-patch with the canonical saved values but keep form stable.
        this.form.markAsPristine();
        this.notify.success('Settings saved.');
      });

    this.actions$
      .pipe(ofType(SettingsActions.updateSettingsFailure), takeUntilDestroyed())
      .subscribe(({ error }) => {
        this.saving = false;
        this.notify.error(error || 'Could not save settings.');
      });

    this.destroyRef.onDestroy(() => {
      this.saving = false;
    });
  }

  /** Patches the form by merging loaded settings with existing/default form values. */
  private patchForm(settings: SiteSettings): void {
    const current = this.form.getRawValue();
    this.form.patchValue({
      site_title: settings.site_title ?? current.site_title,
      tagline: settings.tagline ?? current.tagline,
      logo_url: settings.logo_url ?? current.logo_url,
      posts_per_page: settings.posts_per_page ?? current.posts_per_page,
      comments_enabled: settings.comments_enabled ?? current.comments_enabled,
      social_links: {
        twitter: settings.social_links?.twitter ?? current.social_links.twitter,
        facebook: settings.social_links?.facebook ?? current.social_links.facebook,
        instagram: settings.social_links?.instagram ?? current.social_links.instagram,
        youtube: settings.social_links?.youtube ?? current.social_links.youtube,
        linkedin: settings.social_links?.linkedin ?? current.social_links.linkedin,
        github: settings.social_links?.github ?? current.social_links.github,
      },
      seo_defaults: {
        meta_title: settings.seo_defaults?.meta_title ?? current.seo_defaults.meta_title,
        meta_description: settings.seo_defaults?.meta_description ?? current.seo_defaults.meta_description,
        og_image: settings.seo_defaults?.og_image ?? current.seo_defaults.og_image,
      },
    });
    this.form.markAsPristine();
    this.form.markAsUntouched();
  }

  /** Reloads settings from the store. */
  reload(): void {
    this.patched = false;
    this.store.dispatch(SettingsActions.loadSettings());
  }

  /** Returns true when a control should show errors. */
  showError(path: string): boolean {
    const control = this.form.get(path);
    return !!control && control.invalid && (control.touched || this.submitted);
  }

  /** Human-readable error for a control. */
  errorMessage(path: string): string {
    const control = this.form.get(path);
    if (!control) return '';
    if (control.hasError('required')) return 'This field is required.';
    if (control.hasError('min')) {
      const min = control.getError('min') as { min: number };
      return `Value must be at least ${min.min}.`;
    }
    if (control.hasError('max')) {
      const max = control.getError('max') as { max: number };
      return `Value must be ${max.max} or less.`;
    }
    if (control.hasError('maxlength')) {
      const err = control.getError('maxlength') as { requiredLength: number };
      return `Use ${err.requiredLength} characters or fewer.`;
    }
    return 'Invalid value.';
  }

  /** Persists settings through the slice, preserving any fields not in the form. */
  save(): void {
    this.submitted = true;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notify.warning('Please fix the highlighted fields before saving.');
      return;
    }
    if (this.saving) return;

    const values = this.form.getRawValue();
    const base: SiteSettings = this.currentSettings ?? {
      site_title: '',
      tagline: '',
      logo_url: '',
      social_links: { twitter: '', facebook: '', instagram: '', youtube: '', linkedin: '', github: '' },
      seo_defaults: { meta_title: '', meta_description: '', og_image: '' },
      posts_per_page: 9,
      comments_enabled: true,
    };

    // Merge: keep any existing values, then overlay form values.
    const merged: SiteSettings = {
      ...base,
      site_title: values.site_title,
      tagline: values.tagline,
      logo_url: values.logo_url || base.logo_url || '',
      posts_per_page: values.posts_per_page,
      comments_enabled: values.comments_enabled,
      social_links: {
        ...base.social_links,
        ...values.social_links,
      },
      seo_defaults: {
        ...base.seo_defaults,
        ...values.seo_defaults,
      },
    };

    this.saving = true;
    this.store.dispatch(SettingsActions.updateSettings({ settings: merged }));
  }
}
