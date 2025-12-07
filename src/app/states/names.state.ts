import { Injectable } from '@angular/core';
import { SavedState } from '../utils/saved-state';
import { LocalStorageEngine } from '../utils/storage-engine';

@Injectable({ providedIn: 'root' })
export class NamesState extends SavedState<string[]> {
  constructor() {
    super({
      storageEngine: new LocalStorageEngine('usedNames'),
      defaultState: () => [],
    });
  }

  readonly names$ = this.createSelector((state) => state);
  
  addName(name: string) {
    this.update(state => {
      if (state.includes(name)) {
        return state;
      }
      return [ ...state, name ];
    })
  }

  removeName(name: string) {
    this.update(state => {
      if (!state.includes(name)) {
        throw new Error("Player name not found");
      }
      return state.filter(value => value !== name);
    })
  }

}
