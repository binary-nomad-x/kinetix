import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '@env/environment';

/**
 * Prepends `environment.apiUrl` to relative, non-asset URLs so API calls always
 * reach the configured backend. Requests to `assets/…` and absolute URLs pass through.
 */
export const baseUrlInterceptor: HttpInterceptorFn = (req, next) => {
  const isAbsolute = /^https?:\/\//i.test(req.url);
  const isAsset = req.url.startsWith('assets/');
  if (environment.useMockApi || isAbsolute || isAsset) {
    return next(req);
  }
  return next(req.clone({ url: `${environment.apiUrl}${req.url}` }));
};
