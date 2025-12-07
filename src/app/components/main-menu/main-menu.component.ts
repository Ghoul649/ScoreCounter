import { Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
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
  imports: [MatMenuModule, MatIcon, MatDivider, MatDialogModule],
})
export class MainMenuComponent implements OnInit, OnDestroy {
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

  config!: AppStateModel['config'];
  stage!: GameStage;

  @ViewChild(MatMenu, { static: true }) matMenu!: MatMenu;

  private readonly subscription = new Subscription();

  ngOnInit(): void {
    {
      const sub = this._state.config$.subscribe((config) => (this.config = config));
      this.subscription.add(sub);
    }
    {
      const sub = this._state.stage$.subscribe((stage) => (this.stage = stage));
      this.subscription.add(sub);
    }
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  onWinByOptionClicked(value: RankingCondition) {
    this._state.updateConfig({ rankingCondition: value });
  }

  onSortByOptionClicked(value: (typeof this.sortOptions)[number]['value']) {
    if (value === null) {
      this._state.updateConfig({ sort: null });
    } else if (this.config.sort !== null && value === this.config.sort.by) {
      const direction = this.config.sort.direction === 'asc' ? 'desc' : 'asc';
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
