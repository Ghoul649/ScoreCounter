import { Directive } from "@angular/core";
import { KeyboardNavigationItemDirective } from "./keyboard-navigation-item.directive";

@Directive({
    selector: '[keyboard-nav-list]'
})
export class KeyboardNavigationListDirective {
    private readonly _listItems: KeyboardNavigationItemDirective[] = [];

    addItem(item: KeyboardNavigationItemDirective) {
        if (this._listItems.includes(item)) {
            throw new Error("The item is already in the navigation list");
        }
        this._listItems.push(item);
    }

    
    removeItem(item: KeyboardNavigationItemDirective) {
        const index = this._listItems.indexOf(item)
        if (index === -1) {
            throw new Error("The item is not in the navigation list");
        }
        this._listItems.splice(index, 1);
    }

    moveFocus(source: KeyboardNavigationItemDirective, dir: number) {
        const sorted = this._listItems.slice().sort((a, b) => (a.navIndex ?? 0) - (b.navIndex ?? 0));
        const index = sorted.indexOf(source);
        
        // Explanation for strange expression:
        // The first time we do MOD operation (%) the result value can be negative: (-sorted.length, sorted.length);
        // we need to shift the value and do mod one more time to achive this range [0, sorted.length).
        const nextIndex = ((index + dir) % sorted.length + sorted.length) % sorted.length;

        sorted[nextIndex].focus();
    }


}