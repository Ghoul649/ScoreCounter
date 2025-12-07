import { Injectable } from '@angular/core';
import { SavedState } from '../utils/saved-state';
import { LocalStorageEngine } from '../utils/storage-engine';

export type RankingCondition = 'highest-score' | 'lowest-score';
export type PlayerSortBy = 'rank' | 'name';
export type PlayerSorting = {
  by: PlayerSortBy,
  direction: 'desc' | 'asc'
} | null;
export type GameStage = 'new' | 'in-progress';
export interface PlayerState {
  name: string;
  score: number;
}

export interface AppStateModel {
  players: PlayerState[];
  config: {
    sort: PlayerSorting;
    rankingCondition: RankingCondition;
  };
  stage: GameStage;
}

export interface RankedPlayer extends PlayerState {
  rank: number;
}

@Injectable({ providedIn: 'root' })
export class AppState extends SavedState<AppStateModel> {
  constructor() {
    super({
      storageEngine: new LocalStorageEngine('lastState'),
      defaultState: () => ({
        players: [],
        config: {
          rankingCondition: 'highest-score',
          sort: {
            by: 'rank',
            direction: 'asc'
          },
        },
        stage: 'new',
      }),
    });
  }

  //Selectors
  readonly stage$ = this.createSelector((state) => state.stage);
  readonly config$ = this.createSelector((state) => state.config);
  readonly players$ = this.createSelector((state) => state.players);
  readonly rankedPlayers$ = this.createSelector((state) => {
    const rankedPlayers = this._rankPlayers(state.players, state.config.rankingCondition);

    if (state.config.sort) {
      this._sortPlayers(rankedPlayers, state.config.sort)
    }

    return rankedPlayers;
  });

  //Actions

  addPlayer(playerName: string, score?: number) {
    this.update((state) => {
      if (state.players.find((p) => p.name === playerName)) {
        throw new Error('Players must have unique names');
      }

      return {
        ...state,
        players: [...state.players, { name: playerName, score: score ?? 0 }],
      };
    });
  }

  edtiPlayer(playerName: string, updates: Partial<PlayerState>) {
    this.update((state) => {
      if (!state.players.find((p) => p.name === playerName)) {
        throw new Error('Player not found');
      }

      return {
        ...state,
        players: state.players.map((player) =>
          player.name === playerName ? { ...player, ...updates } : player
        ),
      };
    });
  }

  removePlayer(playerName: string) {
    this.update((state) => {
      const playerIndex = state.players.findIndex((player) => player.name === playerName);
      if (playerIndex === -1) {
        throw new Error('Player not found');
      }

      return {
        ...state,
        players: state.players.filter((_, i) => i !== playerIndex),
      };
    });
  }

  addScores(updates: Record<string, number | null>) {
    this.update((state) => {
      return {
        ...state,
        players: state.players.map((player) => {
          const addScore = updates[player.name];
          if (addScore == null) {
            return player;
          }
          return { ...player, score: player.score + addScore };
        }),
      };
    });
  }

  setStage(stage: GameStage) {
    this.update((state) => ({ ...state, stage }));
  }

  updateConfig(updates: Partial<AppStateModel['config']>) {
    this.update((state) => ({
      ...state,
      config: { ...state.config, ...updates },
    }));
  }

  resetAll() {
    this.set(this._defaultState());
  }

  resetGame() {
    this.update((state) => ({
      ...state,
      stage: 'new',
      players: state.players.map((p) => ({ ...p, score: 0 })),
    }));
  }

  private _rankPlayers(players: PlayerState[], config: RankingCondition): RankedPlayer[] {
    const rankedPlayers = players.map<RankedPlayer>((player) => ({
      ...player,
      rank: 0,
    }));

    //Sorting items temporarily using built-in methods
    const orderedPlayers = rankedPlayers.slice().sort((a, b) => a.score - b.score);
    if (config === 'highest-score') {
      orderedPlayers.reverse();
    }

    //Setting rank considering the possibility for players to share same ranks
    let rank = 1;
    let prev: RankedPlayer | undefined;
    orderedPlayers.forEach((player) => {
      if (!prev) {
        player.rank = rank;
      } else if (prev.score !== player.score) {
        player.rank = ++rank;
      } else {
        player.rank = rank;
      }
      prev = player;
    });

    return rankedPlayers;
  }

  private _sortPlayers(players: RankedPlayer[], config: PlayerSorting) {
    if (config) {
      const dir = config.direction === 'desc' ? -1 : 1;
      if (config.by === 'rank') {
        players.sort((a, b) => (a.rank - b.rank) * dir);
      } else {
        players.sort((a, b) => a.name.localeCompare(b.name) * dir);
      }
    }
  }
}
