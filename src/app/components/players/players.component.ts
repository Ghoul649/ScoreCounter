import { Component, ElementRef, inject, Input, OnChanges, SimpleChanges, ChangeDetectionStrategy } from '@angular/core';
import { MatListModule } from '@angular/material/list';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { FormBuilder, FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ScoreInputDirective } from '../../directives/score-input.directive';
import { KeyboardNavigationItemDirective } from '../../directives/keyboard-navigation-item.directive';
import { KeyboardNavigationListDirective } from '../../directives/keyboard-navigation-list.directive';
import { RankedPlayer } from '../../states/app.state';
import { MatMenuModule } from '@angular/material/menu';
import { PlayerMenuComponent } from "../player-menu/player-menu.component";
import { MatRipple } from '@angular/material/core';

@Component({
  selector: 'sc-players',
  templateUrl: './players.component.html',
  styleUrl: './players.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    MatListModule,
    MatButtonModule,
    MatIconModule,
    ScoreInputDirective,
    KeyboardNavigationListDirective,
    KeyboardNavigationItemDirective,
    FormsModule,
    ReactiveFormsModule,
    MatMenuModule,
    PlayerMenuComponent,
    MatRipple,
],
})
export class PlayersComponent implements OnChanges {
  private readonly _fb = inject(FormBuilder);
  private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef);

  @Input({ required: true }) players!: RankedPlayer[];
  @Input() enableWriting = false;

  form?: ReturnType<typeof this._createForm>;

  get isValid() {
    return this.form?.valid ?? false;
  }

  private _createForm(prevValue?: Record<string, number | null>) {
    const controls: Record<string, FormControl<number | null>> = {};
    this.players.forEach(p => {
      controls[p.name] = this._fb.control(prevValue?.[p.name] ?? null, Validators.required);
    })
    return this._fb.group(controls);
  }

  getFormValue(): Record<string, number | null> {
    if (!this.form) {
      throw new Error("the form does not exist");
    }

    return this.form.getRawValue();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if(changes['enableWriting'] || changes['players']) {
      if (this.enableWriting) {
        const prevFormValue = this.form?.getRawValue();
        this.form = this._createForm(prevFormValue);
      } else if (this.form) {
        delete this.form;
      }
    }

    if (changes['enableWriting'] && this.enableWriting) {
      setTimeout(() => {
        this._host.nativeElement.querySelector<HTMLInputElement>('.player-input input')?.focus();
      });
    }
  }

  onPlayerRowClicked(e: MouseEvent) {
    if (!(e?.target instanceof HTMLElement)) {
      return;
    }

    e.target.querySelector('input')?.focus();
  }

}
