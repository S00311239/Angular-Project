import { Component, inject, input, signal } from '@angular/core';
import { Car } from '../../models/car.model';
import { CarService } from '../../services/car.service';
import { LoadState, withLoadState } from '../../../../shared/load-state';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { Router, RouterLink } from '@angular/router';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthCustomService } from '../../../../core/auth/auth-custom.service';

@Component({
  selector: 'app-car-details',
  imports: [RouterLink, MatSnackBarModule],
  templateUrl: './car-details.html',
  styleUrl: './car-details.scss',
})

export class CarDetails{

  private authService = inject(AuthCustomService);
  isAuthenicated = this.authService.isAuthenticated;

  private carService = inject(CarService);
  private snackBar = inject(MatSnackBar);

  private readonly router = inject(Router);

  readonly id = input.required<string>();

  readonly deleting = signal(false);
  readonly deleteError = signal<string | null>(null);

  readonly initial: LoadState<Car> = { status: 'loading'};

  state = toSignal(
    toObservable(this.id).pipe(
    switchMap((id) => withLoadState(this.carService.getCarById(id))),
    ),
    { initialValue: this.initial },
  );

  deleteCar(car: Car): void {
    if (!confirm(`Delete ${car.make} ${car.model}?`)) return;

    this.deleting.set(true);
    this.deleteError.set(null);
    this.carService.deleteCar(car._id).subscribe({
      next: () => this.router.navigate(['/cars']),
      error: (err: Error) => {
        this.deleteError.set(err.message);

        this.snackBar.open(err.message, 'Dismiss', {
          duration: 5000
        });

        this.deleting.set(false);
      }
    });
  }
}