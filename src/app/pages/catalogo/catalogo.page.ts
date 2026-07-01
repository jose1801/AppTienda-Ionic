import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { CarritoService } from '../../services/carrito'; 
import { ProductoService } from '../../services/producto'; 
import { Idetalle } from '../../interfaces/interfaz'; 
import { RouterModule } from '@angular/router'; // 🌟 IMPORTANTE AQUÍ

import { addIcons } from 'ionicons';
import { cartOutline, addOutline, basketOutline, arrowForwardOutline } from 'ionicons/icons';

addIcons({
  cartOutline,
  addOutline,
  basketOutline,
  arrowForwardOutline
});

@Component({
  selector: 'app-catalogo',
  templateUrl: './catalogo.page.html',
  styleUrls: ['./catalogo.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, RouterModule] // 🌟 AÑADIDO AQUÍ
})
export class CatalogoPage implements OnInit {
  public carritoService = inject(CarritoService);
  public productoService = inject(ProductoService);

  listaProductos: any[] = [];
  cantidadItemsCarrito: number = 0; 

  ngOnInit() {
    // 1. Cargar tus productos desde tu servicio base
    this.productoService.getProductos().subscribe({
      next: (res: any) => {
        this.listaProductos = res;
      },
      error: (err: any) => console.error('Error al cargar catálogo:', err)
    });

    // 2. Escuchar el Observable del carrito de forma reactiva
    this.carritoService.getObtenerCarrito().subscribe((detalles: Idetalle[]) => {
      this.cantidadItemsCarrito = detalles.reduce((sum: number, item: Idetalle) => sum + item.det_cantidad, 0);
    });
  }

  // Función principal del catálogo para añadir artículos
  agregarAlCarrito(producto: any) {
    this.carritoService.agregarAlCarrito(producto);
  }

  // ==========================================
  // 🌟 MÉTODOS PUENTE PARA EVITAR ERRORES HTML
  // ==========================================
  
  // Satisface las llamadas de las líneas 11 y 13 del HTML
  getContadorCarrito(): number {
    return this.cantidadItemsCarrito;
  }

  // Satisface el evento clic de la línea 46 del HTML
  agregarItem(producto: any): void {
    this.agregarAlCarrito(producto);
  }
}