import { Component, inject, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { MatMenu, MatMenuModule } from '@angular/material/menu';
import {
  AppState,
  AppStateModel,
  GameStage,
  PlayerSortBy,
  PlayerSorting,
  RankingCondition,
} from '../../states/app.state';
import { MatIcon } from '@angular/material/icon';
import { MatDivider } from '@angular/material/divider';
import { Subscription } from 'rxjs';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AddPlayerDialogComponent } from '../add-players-dialog/add-player-dialog.component';

@Component({
  selector: 'sc-main-menu',
  templateUrl: './main-menu.component.html',
  styleUrl: './main-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MatMenuModule, MatIcon, MatDivider, MatDialogModule],
})
export class MainMenuComponent {
  private readonly _state = inject(AppState);
  private readonly _dialog = inject(MatDialog);

  readonly sortOptions: { value: PlayerSortBy | null; display: string }[] = [
    { value: 'name', display: $localize`:@@main-menu-sort-by-name:Name` },
    { value: 'rank', display: $localize`:@@main-menu-sort-by-rank:Rank` },
    { value: null, display: $localize`:@@main-menu-sort-by-none:None` },
  ];

  readonly rankingConditionOptions: { value: RankingCondition; display: string }[] = [
    {
      value: 'highest-score',
      display: $localize`:@@main-menu-ranking-condition-highest:Highest score`,
    },
    {
      value: 'lowest-score',
      display: $localize`:@@main-menu-ranking-condition-lowest:Lowest score`,
    },
  ];

  readonly config = this._state.config;
  readonly stage = this._state.stage;

  @ViewChild(MatMenu, { static: true }) matMenu!: MatMenu;

  onWinByOptionClicked(value: RankingCondition) {
    this._state.updateConfig({ rankingCondition: value });
  }

  onSortByOptionClicked(value: (typeof this.sortOptions)[number]['value']) {
    const config = this.config();
    if (value === null) {
      this._state.updateConfig({ sort: null });
    } else if (config.sort !== null && value === config.sort.by) {
      const direction = config.sort.direction === 'asc' ? 'desc' : 'asc';
      this._state.updateConfig({ sort: { by: value, direction } });
    } else {
      this._state.updateConfig({ sort: { by: value, direction: 'asc' } });
    }
  }

  onAddPlayerClicked() {
    this._dialog.open(AddPlayerDialogComponent, {
      panelClass: 'dialog-auto-fullscreen',
    });
  }

  onResetGameClicked() {
    this._state.resetGame();
  }

  onResetAllClicked() {
    this._state.resetAll();
  }
}
