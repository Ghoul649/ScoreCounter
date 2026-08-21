import { Component, inject, signal, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { PlayersComponent } from './components/players/players.component';
import { AppState } from './states/app.state';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MainMenuComponent } from './components/main-menu/main-menu.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [PlayersComponent, MatButton, MatIconButton, MatIcon, MatMenuModule, MainMenuComponent],
})
export class AppComponent {
  private readonly _state = inject(AppState);
  @ViewChild(PlayersComponent, { static: true }) playersForm!: PlayersComponent;

  readonly updatingScores = signal(false);
  readonly players = this._state.rankedPlayers;
  readonly stage = this._state.stage;

  onStartClicked() {
    this._state.setStage('in-progress');
  }

  onUpdateScoresClicked() {
    this.updatingScores.set(true);
  }

  onCancelClicked() {
    this.updatingScores.set(false);
  }

  onSaveScoreClicked() {
    if (!this.playersForm.isValid()) {
      throw new Error('Form is invalid');
    }
    this.updatingScores.set(false);

    const playerUpdates = this.playersForm.formValue();
    const updates: Record<string, number> = {};
    playerUpdates.forEach((player) => updates[player.name] = player.score);
    this._state.addScores(updates);
    this.playersForm.reset();
  }
}
