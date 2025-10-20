import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SearchService {
  private searchSubject = new BehaviorSubject<string>('');
  currentSearch$ = this.searchSubject.asObservable();

  updateSearch(term: string) {
    this.searchSubject.next(term);//next emet une nv valeur ds behavior
  }
}
