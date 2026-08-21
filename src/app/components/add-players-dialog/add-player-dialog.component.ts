import { Component, computed, inject, signal } from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatAutocomplete, MatOption, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { AppState } from '../../states/app.state';
import { NamesState } from '../../states/names.state';
import { MatMenu, MatContextMenuTrigger, MatMenuContent, MatMenuItem } from "@angular/material/menu";
import { form, FormField, required, validate } from '@angular/forms/signals';
import { FieldErrorDirective } from '../../directives/field-error.directive';

interface FormModel {
  name: string;
  score: number;
}

@Component({
  selector: 'sc-add-player-dialog',
  templateUrl: './add-player-dialog.component.html',
  styleUrl: './add-player-dialog.component.scss',
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatIcon,
    MatFormFieldModule,
    MatInputModule,
    MatAutocomplete,
    FormField,
    MatOption,
    MatAutocompleteTrigger,
    MatAutocomplete,
    MatMenu,
    MatContextMenuTrigger,
    MatMenuContent,
    MatMenuItem,
    FieldErrorDirective
  ],
})
export class AddPlayerDialogComponent {
  readonly #dialogRef = inject(MatDialogRef);
  readonly #state = inject(AppState);
  readonly #namesState = inject(NamesState);

  readonly model = signal<FormModel>({
    name: '',
    score: 0,
  });
  readonly form = form(this.model, (schema) => {
    required(schema.name);
    required(schema.score);

    validate(schema.name, (ctx) => {
      const value = ctx.value();
      if (this.#state.players().find((p) => p.name === value)) {
        return {kind: 'playerExists', message: $localize`:@@add-player-dlg-player-in-use-error:Player name is in use`};
      }
      return null;
    });
    validate(schema.score, (ctx) => {
      const value = ctx.value();
      if (typeof value === 'number' && Number.isSafeInteger(value)) {
        return null;
      }
      return {
        kind: 'invalidScore',
        message: $localize`:@@add-player-dlg-invalid-score-error:Invalid score`
      };
    });
  });

  readonly availableNames = computed(() => {
    const players = this.#state.players();
    return this.#namesState.names().filter((name) => !players.find((p) => p.name === name)).sort();
  });
  readonly nameOptions = computed(() => {
    const input = this.form.name().value();
    if (!input) {
      return this.availableNames();
    }
    return this.availableNames()
      .filter((name) => name.toLowerCase().includes(input.toLowerCase()));
  });

  onRemoveNameOptionClicked(nameOption: string) {
    this.#namesState.removeName(nameOption);
  }

  submit() {
    if (this.form().invalid()) {
      return;
    }

    const value = this.model();
    this.#state.addPlayer(value.name, value.score);
    this.#namesState.addName(value.name);
    this.#dialogRef.close();
  }
}
