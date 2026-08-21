import {
  Component,
  ElementRef,
  inject,
  input,
  linkedSignal,
  computed,
  afterRenderEffect,
} from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ScoreInputDirective } from '../../directives/score-input.directive';
import { KeyboardNavigationItemDirective } from '../../directives/keyboard-navigation-item.directive';
import { KeyboardNavigationListDirective } from '../../directives/keyboard-navigation-list.directive';
import { RankedPlayer } from '../../states/app.state';
import { MatMenuModule } from '@angular/material/menu';
import { PlayerMenuComponent } from '../player-menu/player-menu.component';
import { MatRipple } from '@angular/material/core';
import { applyEach, form, FormField, readonly } from '@angular/forms/signals';

interface FormModel {
  players: {
    name: string;
    score: number | null;
  }[];
}

@Component({
  selector: 'sc-players',
  templateUrl: './players.component.html',
  styleUrl: './players.component.scss',
  imports: [
    MatListModule,
    MatButtonModule,
    MatIconModule,
    ScoreInputDirective,
    KeyboardNavigationListDirective,
    KeyboardNavigationItemDirective,
    FormField,
    MatMenuModule,
    PlayerMenuComponent,
    MatRipple,
  ],
})
export class PlayersComponent {
  readonly #host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly players = input.required<RankedPlayer[]>();
  readonly enableWriting = input<boolean>(false);

  readonly #model = linkedSignal<RankedPlayer[], FormModel>({
    source: this.players,
    computation: (source, previous) => this.#computeScores(source, previous?.value),
  });

  readonly form = form<FormModel>(this.#model, (form) => {
    applyEach(form.players, (playerForm) => {
      readonly(playerForm.name);
      readonly(playerForm.score, {
        when: () => !this.enableWriting(),
      });
    });
  });

  readonly isValid = computed(() => this.form().valid());
  readonly formValue = computed(() => this.#model().players.map((player) => ({...player, score: player.score ?? 0})));

  constructor() {
    afterRenderEffect(() => {
      if (this.enableWriting()) {
        this.#host.nativeElement.querySelector<HTMLInputElement>('.player-input input')?.focus();
      }
    });
  }

  #computeScores(players: RankedPlayer[], previousScores?: FormModel): FormModel {
    return {
      players: players.map((sourcePlayer) => ({
        name: sourcePlayer.name,
        score:
          previousScores?.players.find((player) => player.name === sourcePlayer.name)?.score ?? null,
      })),
    }
  }

  onPlayerRowClicked(e: MouseEvent) {
    if (!(e?.target instanceof HTMLElement)) {
      return;
    }

    e.target.querySelector('input')?.focus();
  }

  reset() {
    this.#model.set(this.#computeScores(this.players()));
  }
}
