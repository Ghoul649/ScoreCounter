import { Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { PlayersComponent } from './components/players/players.component';
import { AppState, GameStage, PlayerSorting, RankedPlayer, RankingCondition } from './states/app.state';
import { Subscription } from 'rxjs';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MainMenuComponent } from './components/main-menu/main-menu.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  imports: [PlayersComponent, MatButton, MatIconButton, MatIcon, MatMenuModule, MainMenuComponent],
})
export class AppComponent implements OnInit, OnDestroy {
  private readonly _state = inject(AppState);
  @ViewChild(PlayersComponent, { static: true }) playersForm!: PlayersComponent;

  players!: RankedPlayer[];
  stage!: GameStage;
  updatinScores: boolean = false;
  sortBy!: PlayerSorting;
  rankingCondition!: RankingCondition;

  private readonly _subscription = new Subscription();

  ngOnInit(): void {
    {
      const sub = this._state.state$.subscribe((state) => {
        this.stage = state.stage;
        this.sortBy = state.config.sort;
        this.rankingCondition = state.config.rankingCondition;
      });
      this._subscription.add(sub);
    }
    {
      const sub = this._state.rankedPlayers$.subscribe((players) => {
        this.players = players;
      });
      this._subscription.add(sub);
    }
  }

  ngOnDestroy(): void {
    this._subscription.unsubscribe();
  }

  onStartClicked() {
    this._state.setStage('in-progress');
  }

  onUpdateScoresClicked() {
    this.updatinScores = true;
  }

  onCancelClicked() {
    this.updatinScores = false;
  }

  onSaveScoreClicked() {
    if (!this.playersForm.isValid) {
      throw new Error('Form is invalid');
    }
    this.updatinScores = false;

    const updates = this.playersForm.getFormValue();
    this._state.addScores(updates);
  }
}
