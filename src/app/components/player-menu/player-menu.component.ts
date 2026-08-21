import { Component, inject, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MatMenu, MatMenuModule } from '@angular/material/menu';
import { AppState, RankedPlayer } from '../../states/app.state';
import { MatIcon } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { EditPlayerDialogComponent } from '../edit-players-dialog/edit-player-dialog.component';

@Component({
  selector: 'sc-player-menu',
  templateUrl: './player-menu.component.html',
  styleUrl: './player-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MatMenuModule, MatIcon, MatDialogModule]
})
export class PlayerMenuComponent {
  private readonly _state = inject(AppState);
  private readonly _dialog = inject(MatDialog);

  @ViewChild(MatMenu, {static: true}) matMenu!: MatMenu;

  onEditClicked(player: RankedPlayer) {
    this._dialog.open(EditPlayerDialogComponent, {
      panelClass: 'dialog-auto-fullscreen',
      data: player
    });
  }

  onDeleteClicked(player: RankedPlayer) {
    this._state.removePlayer(player.name);
  }
}
