import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MockCollectionRepository } from '@core/data';
import { ApiConfigService } from '@core/services';
import { ActivityEntry } from '@features/activity/models';
import { ActivityRepository } from './activity.repository';

/** Reads the seeded activity log JSON. */
@Injectable()
export class ActivityMockRepository extends MockCollectionRepository<ActivityEntry> implements ActivityRepository {
  constructor(http: HttpClient, config: ApiConfigService) {
    super(http, config, 'activity-log');
  }

  getEntries(): Observable<ActivityEntry[]> {
    return this.getAll();
  }
}
