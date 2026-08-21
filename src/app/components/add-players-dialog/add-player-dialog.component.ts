import { Component, computed, inject, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatAutocomplete, MatOption, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { AppState } from '../../states/app.state';
import { combineLatest, map, startWith } from 'rxjs';
import { NamesState } from '../../states/names.state';
import { AsyncPipe } from '@angular/common';
import { MatMenu, MatContextMenuTrigger, MatMenuContent, MatMenuItem } from "@angular/material/menu";
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'sc-add-player-dialog',
  templateUrl: './add-player-dialog.component.html',
  styleUrl: './add-player-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatIcon,
    MatFormFieldModule,
    MatInputModule,
    MatAutocomplete,
    ReactiveFormsModule,
    MatOption,
    MatAutocompleteTrigger,
    MatAutocomplete,
    MatMenu,
    MatContextMenuTrigger,
    MatMenuContent,
    MatMenuItem
  ],
})
export class AddPlayerDialogComponent {
  private readonly _fb = inject(NonNullableFormBuilder);
  private readonly _dialogRef = inject(MatDialogRef);
  private readonly _state = inject(AppState);
  private readonly _namesState = inject(NamesState);

  readonly errorMessage = 'playerExists';
  readonly form = this._buildForm();

  readonly PLAYER_EXISTS_ERROR = 'playerExists';
  readonly INVALID_SCORE_ERROR = 'invalidScore';

  readonly playerNameInput = toSignal(this.form.controls.name.valueChanges.pipe(
    startWith(this.form.controls.name.value)
  ));

  readonly availableNames = computed(() => {
    const players = this._state.players();
    return this._namesState.names().filter((name) => !players.find((p) => p.name === name)).sort();
  });

  readonly nameOptions = computed(() => {
    const input = this.playerNameInput();
    if (!input) {
      return this.availableNames();
    }
    return this.availableNames()
      .filter((name) => name.toLowerCase().includes(input.toLowerCase()));
  });

  private _buildForm() {
    const players = this._state.rankedPlayers();
    const nameValidator: ValidatorFn = (ctr) => {
      if (players.find((p) => p.name === ctr.value)) {
        return { [this.PLAYER_EXISTS_ERROR]: true };
      }
      return null;
    };

    const scoreValidator: ValidatorFn = (ctr) => {
      if (typeof ctr.value === 'number' && Number.isSafeInteger(ctr.value)) {
        return null;
      }
      return {
        [this.INVALID_SCORE_ERROR]: true,
      };
    };

    return this._fb.group({
      name: this._fb.control('', [Validators.required, nameValidator]),
      score: this._fb.control(0, [Validators.required, scoreValidator]),
    });
  }

  onRemoveNameOptionClicked(nameOption: string) {
    this._namesState.removeName(nameOption);
  }

  submit() {
    if (this.form.invalid) {
      return;
    }

    const value = this.form.getRawValue();
    this._state.addPlayer(value.name, value.score);
    this._namesState.addName(value.name);
    this._dialogRef.close();
  }
}
