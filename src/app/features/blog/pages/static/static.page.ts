import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PageHeaderComponent } from '@shared/components';
import { NewsletterFormComponent } from '../../components';

/** Static about/contact/privacy/newsletter content keyed by route. */
@Component({
  selector: 'app-static-page',
  standalone: true,
  imports: [PageHeaderComponent, NewsletterFormComponent],
  templateUrl: './static.page.html',
  styleUrl: './static.page.css',
})
export class StaticPage {
  private readonly route = inject(ActivatedRoute);
  /** Route key used to select static copy. */
  readonly pageKey = this.route.snapshot.data['page'] as string;

  /** Heading rendered for the active static page. */
  get title(): string {
    return {
      about: 'About Kinetix',
      contact: 'Contact us',
      privacy: 'Privacy policy',
      terms: 'Terms of service',
      newsletter: 'Newsletter',
    }[this.pageKey] ?? 'Kinetix';
  }

  /** Body copy for the active static page. */
  get body(): string {
    return {
      about: 'Kinetix is a demo Angular blog that shows how a feature-based application, mock repositories and NgRx state fit together.',
      contact: 'This is a frontend-only demo. Use the admin area to explore the mock management screens.',
      privacy: 'The demo stores only a mock auth token and user profile in local storage. No analytics or tracking is performed.',
      terms: 'All content in this demo is fictional and provided for learning purposes. Do not redistribute it as real editorial work.',
      newsletter: 'Subscribe to receive occasional updates. Subscriptions are simulated locally in this demo.',
    }[this.pageKey] ?? '';
  }
}
