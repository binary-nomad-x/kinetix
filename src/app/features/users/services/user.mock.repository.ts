import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { MockCollectionRepository } from '@core/data';
import { ApiConfigService } from '@core/services';
import { User } from '@features/users/models';
import { UserRepository } from './user.repository';

/** Reads seeded users JSON and keeps CRUD changes in memory. */
@Injectable()
export class UserMockRepository extends MockCollectionRepository<User> implements UserRepository {
  constructor(http: HttpClient, config: ApiConfigService) {
    super(http, config, 'users');
  }

  getUsers(): Observable<User[]> {
    return this.getAll();
  }

  getUser(id: string): Observable<User | undefined> {
    return this.getById(id);
  }

  getUserByEmail(email: string): Observable<User | undefined> {
    return this.findOne((user) => user.email.toLowerCase() === email.trim().toLowerCase());
  }

  getUserBySlug(slug: string): Observable<User | undefined> {
    return this.findOne((user) => user.slug === slug);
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
