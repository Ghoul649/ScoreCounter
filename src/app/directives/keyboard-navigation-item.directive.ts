import { booleanAttribute, Directive, ElementRef, inject, Input, OnDestroy } from '@angular/core';
import { KeyboardNavigationListDirective } from './keyboard-navigation-list.directive';

@Directive({
  selector: '[keyboard-nav-item]',
  host: {
    '(keydown)': '_onKeydown($event)',
  },
  exportAs: 'keyboardNavItem'
})
export class KeyboardNavigationItemDirective implements OnDestroy {
  private readonly _list = inject(KeyboardNavigationListDirective, { optional: true });
  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef);

  @Input() navIndex?: number;

  constructor() {
    this._list?.addItem(this);
  }

  ngOnDestroy(): void {
    this._list?.removeItem(this);
  }

  focus() {
    this._host.nativeElement.focus();
  }

  blur() {
    this._host.nativeElement.blur();
  }

  moveFocus(dir: number) {
    this._list?.moveFocus(this, dir);
  }

  _onKeydown(e: KeyboardEvent) {
    if (!this._list) {
      return;
    }

    if (e.key === 'ArrowDown') {
      this._list.moveFocus(this, 1);
    } else if (e.key === 'ArrowUp') {
      this._list.moveFocus(this, -1);
    } else {
      return;
    }

    e.stopPropagation();
    e.preventDefault();
  }


}
