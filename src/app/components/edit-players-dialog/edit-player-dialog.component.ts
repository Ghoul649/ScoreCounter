import { Component, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AppState, PlayerState } from '../../states/app.state';
import { NamesState } from '../../states/names.state';
import { form, FormField, required, validate } from '@angular/forms/signals';
import { FieldErrorDirective } from '../../directives/field-error.directive';

interface FormModel {
  name: string;
  score: number;
}

@Component({
  selector: 'sc-edit-player-dialog',
  templateUrl: './edit-player-dialog.component.html',
  styleUrl: './edit-player-dialog.component.scss',
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatIcon,
    MatFormFieldModule,
    MatInputModule,
    FormField,
    FieldErrorDirective,
  ],
})
export class EditPlayerDialogComponent {
  readonly #dialogRef = inject(MatDialogRef);
  readonly #state = inject(AppState);
  readonly #namesState = inject(NamesState);
  readonly #data = inject<PlayerState>(MAT_DIALOG_DATA);

  readonly model = signal<FormModel>({
    name: this.#data.name,
    score: this.#data.score,
  });
  readonly form = form(this.model, (schema) => {
    required(schema.name);
    required(schema.score);

    validate(schema.name, (ctx) => {
      const value = ctx.value();
      if (this.#state.players().find((p) => p.name === value && p.name !== this.#data.name)) {
        return {kind: 'playerExists', message: $localize`:@@add-player-dlg-player-in-use-error:Player name is in use`};
      }
      return null;
    })
    validate(schema.score, (ctx) => {
      const value = ctx.value();
      if (typeof value === 'number' && Number.isSafeInteger(value)) {
        return null;
      }
      return {
        kind: 'invalidScore',
        message: $localize`:@@add-player-dlg-invalid-score-error:Invalid score`
      };
    })
  }, {
    submission: {
      action: async (form) => {
        const value = form().value();
        this.#state.edtiPlayer(this.#data.name, value);
        if (this.#data.name !== value.name) {
          this.#namesState.addName(this.#data.name);
        }
        this.#dialogRef.close();
        return null;
      }
    }
  });

  onSave() {
    if (this.form().invalid()) {
      return;
    }

    const value = this.model();
    this.#state.edtiPlayer(this.#data.name, value);
    if (this.#data.name !== value.name) {
      this.#namesState.addName(this.#data.name);
    }
    this.#dialogRef.close();
  }
}
