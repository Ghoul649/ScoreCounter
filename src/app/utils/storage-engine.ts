export interface StorageEngine<T> {
    get(): T | null;
    save(state: T): void;
}

export class LocalStorageEngine implements StorageEngine<any> {
    constructor(public readonly key: string) {}

    get() {
        const value = localStorage.getItem(this.key);
        if (!value) {
            return null;
        }
        try {
            return JSON.parse(value);
        } catch(e) {
            console.warn("Couldn't parse stored state", e);
            return null;
        }
    }
    save(state: any) {
        if (state == null) {
            return;
        }
        localStorage.setItem(this.key, JSON.stringify(state));
    }

}