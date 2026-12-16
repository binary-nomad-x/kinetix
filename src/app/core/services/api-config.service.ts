import { Injectable } from '@angular/core';
import { environment } from '@env/environment';

/** Exposes the mock/HTTP switch and endpoint roots to repositories. */
@Injectable({ providedIn: 'root' })
export class ApiConfigService {
  /** True while repositories should read seeded JSON instead of HTTP. */
  readonly useMockApi = environment.useMockApi;
  /** Root URL for the planned REST API. */
  readonly apiUrl = environment.apiUrl;
  /** Root path for seeded JSON datasets. */
  readonly mockAssetPath = environment.mockAssetPath;
}
