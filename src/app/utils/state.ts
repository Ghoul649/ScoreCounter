import { BehaviorSubject, distinctUntilChanged, map, Observable, shareReplay } from 'rxjs';
import { environment } from '../../environments/environment';
import { deepFreeze } from './deep-freeze';

type Selector<T> = Observable<T> & { value: T };

export class State<T> {
  private readonly _state$: BehaviorSubject<T>;

  readonly state$: Observable<T>;

  constructor(defaultState: T) {
    this._debuggingFreeze(defaultState);
    this._state$ = new BehaviorSubject(defaultState);
    this.state$ = this._state$.asObservable();
  }

  destroy() {
    this._state$.complete();
  }

  set(state: T) {
    this._state$.next(state);
    this._debuggingFreeze(state);
  }

  update(fn: (state: T) => T) {
    const state = this._state$.value;
    const next = fn(state);
    if (next === state) {
      return false;
    }
    this.set(next);
    return true;
  }

  select<R>(fn: (state: T) => R): Observable<R> {
    return this._state$.pipe(
      map(fn),
      distinctUntilChanged(),
      shareReplay({
        refCount: true,
        bufferSize: 1,
      })
    );
  }

  selectSnapshot<R>(fn: (state: T) => R): R {
    return fn(this._state$.getValue());
  }

  createSelector<R>(fn: (state: T) => R): Selector<R> {
    const stream$ = this.select(fn);
    let lastState: T | undefined = undefined;
    let chache: R | undefined = undefined;
    Object.defineProperty(stream$, 'value', {
      get: () => {
        const state = this._state$.value;
        if (lastState === undefined || lastState !== state) {
          lastState = state;
          chache = fn(state);
        }
        return chache;
      },
    });
    return stream$ as any;
  }

  private _debuggingFreeze(state: T) {
    if (environment.isDevelopment && state != null && typeof state === 'object') {
      deepFreeze(state);
    }
  }
}
