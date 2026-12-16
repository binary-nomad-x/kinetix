import { Observable } from 'rxjs';
import { ActivityEntry } from '@features/activity/models';

/** Read-only contract for the admin activity log. */
export abstract class ActivityRepository {
  /** All log entries, newest first. */
  abstract getEntries(): Observable<ActivityEntry[]>;
}
