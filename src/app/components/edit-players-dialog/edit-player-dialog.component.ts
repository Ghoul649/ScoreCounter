import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { AppState, PlayerState } from '../../states/app.state';
import { NamesState } from '../../states/names.state';

@Component({
  selector: 'sc-edit-player-dialog',
  templateUrl: './edit-player-dialog.component.html',
  styleUrl: './edit-player-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatIcon,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
  ],
})
export class EditPlayerDialogComponent {
  private readonly _fb = inject(NonNullableFormBuilder);
  private readonly _dialogRef = inject(MatDialogRef);
  private readonly _state = inject(AppState);
  private readonly _namesState = inject(NamesState);
  private readonly _data: PlayerState = inject(MAT_DIALOG_DATA);

  readonly errorMessage = 'playerExists';
  readonly form = this._buildForm();

  readonly PLAYER_EXISTS_ERROR = 'playerExists';
  readonly INVALID_SCORE_ERROR = 'invalidScore';

  private _buildForm() {
    const players = this._state.rankedPlayers();
    const nameValidator: ValidatorFn = (ctr) => {
      if (players.find((p) => p.name === ctr.value && p.name !== this._data.name)) {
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
      name: this._fb.control(this._data.name, [Validators.required, nameValidator]),
      score: this._fb.control(this._data.score, [Validators.required, scoreValidator]),
    });
  }

  submit() {
    if (this.form.invalid) {
      return;
    }

    const value = this.form.getRawValue();
    this._state.edtiPlayer(this._data.name, value);
    if (this._data.name !== value.name) {
      this._namesState.addName(this._data.name);
    }
    this._dialogRef.close();
  }
}
