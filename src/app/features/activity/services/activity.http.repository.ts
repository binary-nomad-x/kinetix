import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpCollectionRepository } from '@core/data';
import { ApiConfigService } from '@core/services';
import { ActivityEntry } from '@features/activity/models';
import { ActivityRepository } from './activity.repository';

/** HTTP implementation for the read-only activity log. */
@Injectable()
export class ActivityHttpRepository
  extends HttpCollectionRepository<ActivityEntry>
  implements ActivityRepository
{
  constructor(http: HttpClient, config: ApiConfigService) {
    super(http, config, 'activity-log');
  }

  getEntries(): Observable<ActivityEntry[]> {
    return this.getAll({ sort: 'created_at', order: 'desc' });
  }
}
