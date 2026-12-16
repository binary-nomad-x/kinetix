import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { toErrorMessage } from '@shared/utils';
import { CategoryRepository } from '@features/categories/services';
import { CategoriesActions } from './categories.actions';

/** Effects that call the categories repository and emit result actions. */
@Injectable()
export class CategoriesEffects {
  private readonly actions$ = inject(Actions);
  private readonly repository = inject(CategoryRepository);

  /** Loads the collection. */
  readonly loadCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.loadCategories),
      switchMap(() =>
        this.repository.getCategories().pipe(
          map((items) => CategoriesActions.loadCategoriesSuccess({ items })),
          catchError((error: unknown) =>
            of(CategoriesActions.loadCategoriesFailure({ error: toErrorMessage(error, 'Failed to load categories') })),
          ),
        ),
      ),
    ),
  );

  /** Creates one item. */
  readonly createCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.createCategories),
      switchMap(({ item }) =>
        this.repository.createCategory(item).pipe(
          map((created) => CategoriesActions.createCategoriesSuccess({ item: created })),
          catchError((error: unknown) =>
            of(CategoriesActions.createCategoriesFailure({ error: toErrorMessage(error, 'Failed to create categories') })),
          ),
        ),
      ),
    ),
  );

  /** Updates one item. */
  readonly updateCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.updateCategories),
      switchMap(({ item }) =>
        this.repository.updateCategory(item).pipe(
          map((updated) => CategoriesActions.updateCategoriesSuccess({ item: updated })),
          catchError((error: unknown) =>
            of(CategoriesActions.updateCategoriesFailure({ error: toErrorMessage(error, 'Failed to update categories') })),
          ),
        ),
      ),
    ),
  );

  /** Deletes one item. */
  readonly deleteCategories$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CategoriesActions.deleteCategories),
      switchMap(({ id }) =>
        this.repository.deleteCategory(id).pipe(
          map(() => CategoriesActions.deleteCategoriesSuccess({ id })),
          catchError((error: unknown) =>
            of(CategoriesActions.deleteCategoriesFailure({ error: toErrorMessage(error, 'Failed to delete categories') })),
          ),
        ),
      ),
    ),
  );
}
