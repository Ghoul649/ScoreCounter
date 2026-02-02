import { environment } from '../../environments/environment';
import { deepFreeze } from './deep-freeze';
import { signal, Signal, untracked, WritableSignal } from '@angular/core';

export class State<T> {
  private readonly _state: WritableSignal<T>;

  readonly state: Signal<T>;

  constructor(defaultState: T) {
    this._debuggingFreeze(defaultState);
    this._state = signal(defaultState);
    this.state = this._state.asReadonly();
  }

  set(state: T) {
    this._state.set(state);
    this._debuggingFreeze(state);
  }

  update(fn: (state: T) => T) {
    const state = untracked(() => this._state());
    const next = fn(state);
    if (next === state) {
      return false;
    }
    this.set(next);
    return true;
  }

  private _debuggingFreeze(state: T) {
    if (environment.isDevelopment && state != null && typeof state === 'object') {
      deepFreeze(state);
    }
  }
}
