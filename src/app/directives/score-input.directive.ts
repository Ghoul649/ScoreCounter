import { Directive, ElementRef, forwardRef, inject, Renderer2 } from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";

@Directive({
  selector: 'input[score-input]',
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => ScoreInputDirective),
    multi: true,
  }],
  host: {
    '(change)': '_onInputChange($event)',
    '(focus)': '_onFocus($event)',
    '(blur)': '_onBlur($event)',
  }
})
export class ScoreInputDirective implements ControlValueAccessor {
  private readonly _renderer = inject(Renderer2);
  private readonly _host = inject<ElementRef<HTMLInputElement>>(ElementRef);

  private _onChange?: (_: any) => void;
  private _onTouched?: () => void;
  private _currentValue: number | null = null;

  writeValue(value: any): void {
    this._currentValue = value;
    let displayValue: string;
    if (typeof value === 'number' || value === null) {
      displayValue = this._formatScore(value);
    } else {
      displayValue = '';
    }
    this._renderer.setProperty(this._host.nativeElement, 'value', displayValue);
  }

  registerOnChange(fn: any): void {
    this._onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this._onTouched = fn;
  }

  private _formatScore(value: number | null): string {
    if (value === null) {
      return '';
    }
    if (value >= 0) {
      return '+' + value.toFixed();
    }
    return value.toFixed();
  }

  private _parseValue(value: any): number | null {
    if (typeof value === 'number' && Number.isSafeInteger(value)) {
      return value;
    }
    if (typeof value !== 'string') {
      return null;
    }
    const filtered = value.replaceAll(/[^\d +-]/g, '');

    const numbers = Array.from(filtered.matchAll(/-?[^\d-]*\d+/g))
      .map(item => +item[0].replaceAll(' ', ''))
      .filter(item => Number.isInteger(item));

      if (numbers.length === 0) {
        return null;
      }

    return numbers.reduce((sum, number) => sum + number, 0);
  }

  private _setValue(value: number | null) {
    if (this._currentValue === value) {
      return;
    }
    this._onChange?.(value);
    this.writeValue(value);
  }

  _onInputChange(e: Event) {
    const input = e.target as HTMLInputElement;

    if (typeof input.value !== 'string') {
      this._onChange?.(null);
      return;
    }

    const value = this._parseValue(input.value);
    this._setValue(value);
  }

  _onFocus(e: FocusEvent) {
    this._host.nativeElement.selectionStart = this._host.nativeElement.value.length;
  }

  _onBlur(e: FocusEvent) {
    this._onTouched?.();
  }

}
