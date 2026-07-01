import { Component, OnInit } from '@angular/core';
import {
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonButton, 
  IonItem, 
  IonHeader, 
  IonIcon, 
  IonCol, 
  IonGrid, 
  IonRow, 
  IonAvatar, 
  IonLabel, 
  IonTitle, 
  IonToolbar,
  IonButtons
} from '@ionic/angular/standalone';
import { Router } from '@angular/router';

// 🌟 IMPORTACIONES DE ICONOS (Añadimos logOutOutline)
import { addIcons } from 'ionicons';
import { peopleOutline, cubeOutline, bookOutline, cartOutline, logOutOutline,receiptOutline } from 'ionicons/icons';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    IonToolbar, 
    IonTitle, 
    IonLabel, 
    IonAvatar, 
    IonRow, 
    IonGrid, 
    IonCol, 
    IonIcon, 
    IonHeader, 
    IonItem, 
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonButton,
    IonButtons
  ]
})
export class HomePage implements OnInit {

  usuario: string = '';

  constructor(private router: Router) {
    // 🌟 REGISTRAMOS EL NUEVO ICONO DE LOG-OUT
    addIcons({ peopleOutline, cubeOutline, bookOutline, cartOutline, logOutOutline,receiptOutline });
  }

  ngOnInit() {
    this.usuario = localStorage.getItem('usuario') || '';
  }

  // 🌟 FUNCIÓN DE CERRAR SESIÓN
  cerrarSesion() {
    // 1. Limpiamos los datos del usuario en el navegador
    localStorage.removeItem('usuario'); 
    // Si usas tokens u otros datos, puedes usar localStorage.clear();

    // 2. Redirigimos a la página de login (Ajusta '/login' por la ruta real de tu login)
    this.router.navigate(['/login']); 
  }

  irClientes() {
    this.router.navigate(['/clientes']);
  }

  irProductos() {
    this.router.navigate(['/productos']);
  }

  irCatalogo() {
    this.router.navigate(['/catalogo']);
  }

  irCarrito() {
    this.router.navigate(['/carrito']);
  }

  irHistorial() {
    this.router.navigate(['/historial-pedidos']); // 🌟 Asegúrate de que coincida con la ruta en tu app.routes.ts
  }
}