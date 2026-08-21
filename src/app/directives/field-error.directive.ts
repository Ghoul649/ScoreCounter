import { computed, Directive, effect, EmbeddedViewRef, inject, input, TemplateRef, ViewContainerRef } from "@angular/core";
import { ReadonlyFieldState, ValidationError } from "@angular/forms/signals";

@Directive({
  selector: '[sc-field-error]',
})
export class FieldErrorDirective<T> {
  readonly #templateRef = inject(TemplateRef);
  readonly #viewContainerRef = inject(ViewContainerRef);

  readonly field = input.required<ReadonlyFieldState<T, any>>({alias: 'sc-field-error'});
  readonly displayedError = computed(() => {
    const field = this.field();
    if (!field.invalid()) {
      return null;
    }
    if (!field.touched() && !field.dirty()) {
      return null;
    }
    const errors = field.errors();
    if (!errors || errors.length == 0) {
      return null;
    }
    return errors[0];
  });

  #viewRef: EmbeddedViewRef<any> | null = null;

  constructor() {
    effect(() => {
      const error = this.displayedError();
      const context = { $implicit: error };

      if (error) {
        if (this.#viewRef) {
          this.#viewRef.context = context;
          this.#viewRef.detectChanges();
        } else {
          this.#viewRef = this.#viewContainerRef.createEmbeddedView(this.#templateRef, context);
        }
      } else if (this.#viewRef) {
        this.#viewRef.destroy();
        this.#viewRef = null;
      }
    })
  }

  static ngTemplateContextGuard<T>(
    dir: FieldErrorDirective<T>,
    ctx: unknown
  ): ctx is { $implicit: ValidationError.WithFieldTree } {
    return true;
  }
}
