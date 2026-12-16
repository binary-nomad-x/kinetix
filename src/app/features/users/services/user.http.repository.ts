import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpCollectionRepository } from '@core/data';
import { ApiConfigService } from '@core/services';
import { User } from '@features/users/models';
import { UserRepository } from './user.repository';

/** HTTP implementation. TODO: enable when `/api/users` exists. */
@Injectable()
export class UserHttpRepository extends HttpCollectionRepository<User> implements UserRepository {
  constructor(http: HttpClient, config: ApiConfigService) {
    super(http, config, 'users');
  }

  getUsers(): Observable<User[]> {
    return this.getAll();
  }

  getUser(id: string): Observable<User> {
    return this.getById(id);
  }

  getUserByEmail(email: string): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/email/${email}`); // TODO: GET /api/users/email/:email
  }

  getUserBySlug(slug: string): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/slug/${slug}`); // TODO: GET /api/users/slug/:slug
  }

  createUser(user: User): Observable<User> {
    return this.create(user);
  }

  updateUser(user: User): Observable<User> {
    return this.update(user);
  }

  deleteUser(id: string): Observable<boolean> {
    return this.remove(id);
  }
}
