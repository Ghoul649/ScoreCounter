import { State } from './state';
import { StorageEngine } from './storage-engine';

export interface SavedStateOptions<T> {
  defaultState: () => T;
  storageEngine: StorageEngine<T>;
}

export class SavedState<T> extends State<T> {
  private readonly _storageEngine: StorageEngine<T>;
  protected _defaultState: () => T;

  constructor({ storageEngine, defaultState }: SavedStateOptions<T>) {
    const state = storageEngine.get();
    super(state == null ? defaultState() : state);
    this._defaultState = defaultState;
    this._storageEngine = storageEngine;
  }

  override set(newState: T): void {
    this._storageEngine.save(newState);
    super.set(newState);
  }
}
