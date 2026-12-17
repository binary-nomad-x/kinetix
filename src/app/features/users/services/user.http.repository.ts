import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpCollectionRepository } from '@core/data';
import { ApiConfigService } from '@core/services';
import { User } from '@features/users/models';
import { UserRepository } from './user.repository';

/** HTTP implementation against the endpoints documented in `.ai/API_CONTRACT.md`. */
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
    return this.http.get<User>(this.endpoints.users.byEmail(email));
  }

  getUserBySlug(slug: string): Observable<User> {
    return this.http.get<User>(this.endpoints.users.bySlug(slug));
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
