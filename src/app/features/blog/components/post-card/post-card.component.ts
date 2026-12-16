import { DatePipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { RouterLink } from '@angular/router';
import { BlogPostView } from '../../models';

/** Summary card used on the home page and all list views. */
@Component({
  selector: 'app-post-card',
  standalone: true,
  imports: [DatePipe, RouterLink, MatButtonModule, MatCardModule, MatChipsModule],
  templateUrl: './post-card.component.html',
  styleUrl: './post-card.component.css',
})
export class PostCardComponent {
  /** Post shown by this card. */
  @Input({ required: true }) post!: BlogPostView;
}
