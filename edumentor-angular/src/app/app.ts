import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/navbar/navbar.component';
import { FooterComponent } from './shared/footer/footer.component';
import { ToastService } from './core/toast.service';
import { CommonModule } from '@angular/common';

@Component({
  imports: [RouterOutlet, NavbarComponent, FooterComponent, CommonModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly toastService = inject(ToastService);
}
