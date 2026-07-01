import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonItem,
  IonInput,
  IonButton,
  IonLabel, IonIcon, IonCardContent, IonCard } from '@ionic/angular/standalone';

import { Auth } from 'src/app/services/auth';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonCard, IonCardContent, IonIcon,
    CommonModule,
    FormsModule,
    IonContent,
    IonInput,
    IonButton]
})
export class LoginPage {

  usuario: string = '';
  password: string = '';
  token: string = '';
  mensaje: string = '';

  constructor(private auth: Auth, private router: Router) {}

  ingresar() {
    this.auth.login(this.usuario, this.password).subscribe({
    next: (respuesta: any) => {
  this.token = respuesta.token;
  this.auth.token = respuesta.token;

  localStorage.setItem('token', respuesta.token);
  localStorage.setItem('usuario', this.usuario);

  this.mensaje = 'Login correcto';

  this.router.navigate(['/home']);
},
      error: () => {
        this.mensaje = 'Usuario o contraseña incorrectos';
      }
    });
  }
}
