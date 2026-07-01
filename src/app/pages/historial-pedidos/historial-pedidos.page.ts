import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-historial-pedidos',
  templateUrl: './historial-pedidos.page.html',
  styleUrls: ['./historial-pedidos.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class HistorialPedidosPage implements OnInit {
  private http = inject(HttpClient);

  listaPedidos: any[] = [];
  cargandoHistorial: boolean = false;

  ngOnInit() {
    this.cargarHistorialDesdeServidor();
  }

  // Se ejecuta al entrar para traer siempre los datos frescos
  ionViewWillEnter() {
    this.cargarHistorialDesdeServidor();
  }

  cargarHistorialDesdeServidor() {
    this.cargandoHistorial = true;
    const urlApi = 'https://apitienda-2026.onrender.com/api/pedidos';

    this.http.get(urlApi).subscribe({
      next: (res: any) => {
        if (res.ok) {
          this.listaPedidos = res.pedidos;
        }
        this.cargandoHistorial = false;
      },
      error: (err: any) => {
        console.error('❌ Error al obtener el historial:', err);
        this.cargandoHistorial = false;
        alert('No se pudo sincronizar el historial de pedidos.');
      }
    });
  }
}