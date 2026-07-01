import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton,
  IonButton, IonIcon, IonGrid, IonRow, IonCol, IonList, IonItemSliding,
  IonItem, IonLabel, IonItemOptions, IonItemOption, IonCard, IonCardHeader,
  IonCardTitle, IonCardContent, IonInput, IonSelect, IonAvatar, IonSelectOption,
  IonModal // 🌟 Importación agregada para controlar la ventana flotante encima
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  cubeOutline, barcodeOutline, cashOutline, layersOutline, 
  toggleOutline, createOutline, trashOutline, checkmarkCircleOutline, 
  informationCircleOutline, cameraOutline, imageOutline 
} from 'ionicons/icons';

// Importación de Capacitor Camera para soportar Galería y Almacenamiento local
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

// Importamos el servicio
import { ProductoService } from '../../services/producto';

@Component({
  selector: 'app-productos',
  templateUrl: './productos.page.html',
  styleUrls: ['./productos.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, HttpClientModule,
    IonContent, IonHeader, IonTitle, IonToolbar, IonButtons, IonBackButton,
    IonButton, IonIcon, IonGrid, IonRow, IonCol, IonList, IonItemSliding,
    IonItem, IonLabel, IonItemOptions, IonItemOption, IonCard, IonCardHeader,
    IonCardTitle, IonCardContent, IonInput, IonSelect, IonAvatar, IonSelectOption,
    IonModal // 🌟 Suministrado en los imports del componente Standalone
  ]
})
export class ProductosPage implements OnInit {

  listaProductos: any[] = [];

  producto: any = {
    prod_id: null,
    prod_codigo: '',
    prod_nombre: '',
    prod_precio: null,
    prod_stock: null,
    prod_activo: 1,
    prod_imagen: ''
  };

  mostrarFormulario: boolean = false; // Controlará la apertura y cierre del Modal flotante
  editando: boolean = false;
  mensaje: string = '';

  // Variables para la gestión de archivos binarios
  imagenSeleccionada: any = null;   // Guardará el Blob binario final para Multer
  previsualizacionImg: string = ''; // Guardará el path temporal para pintar en el HTML

  constructor(public productoService: ProductoService) {
    addIcons({
      cubeOutline, barcodeOutline, cashOutline, layersOutline,
      toggleOutline, createOutline, trashOutline, checkmarkCircleOutline, 
      informationCircleOutline, cameraOutline, imageOutline 
    });
  }

  ngOnInit() {
    this.cargarProductos();
  }

  cargarProductos() {
    this.productoService.getProductos().subscribe({
      next: (data: any) => {
        this.listaProductos = data;
      },
      error: (err: any) => {
        console.error('Error con la API:', err);
        this.mostrarMensaje('Error de conexión con el servidor.');
      }
    });
  }

  nuevoProducto() {
    this.editando = false;
    this.imagenSeleccionada = null; 
    this.previsualizacionImg = '';
    this.producto = {
      prod_id: null,
      prod_codigo: '',
      prod_nombre: '',
      prod_precio: null,
      prod_stock: null,
      prod_activo: 1,
      prod_imagen: ''
    };
    this.mostrarFormulario = true; // Abre la mini ventana del modal
  }

  // 📸 Función configurada para abrir el carrete/archivos multimedia directamente
  async tomarFoto() {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri, 
        source: CameraSource.Photos, // Redirecciona directo a la Galería en celular y a los archivos locales en la PC
        correctOrientation: true
      });

      // 1. Mostrar miniatura en el formulario de la app
      this.previsualizacionImg = image.webPath || '';

      // 2. Romper rutas 'file://' convirtiendo la URI temporal en datos binarios puros (Blob)
      const response = await fetch(image.webPath!);
      const blob = await response.blob();
      
      this.imagenSeleccionada = blob;

    } catch (error) {
      console.error('Selección de imagen cancelada o fallido:', error);
    }
  }

  // 🚀 Guardar adaptado con mapeo estricto desde el objeto 'this.producto'
  guardarProducto() {
    if (!this.producto.prod_codigo || !this.producto.prod_nombre || this.producto.prod_precio === null || this.producto.prod_stock === null) {
      this.mostrarMensaje('Por favor, llena todos los campos requeridos.');
      return;
    }

    // Convertimos el objeto a FormData para el middleware Multer
    const formData = new FormData();
    formData.append('prod_codigo', this.producto.prod_codigo);
    formData.append('prod_nombre', this.producto.prod_nombre);
    formData.append('prod_precio', this.producto.prod_precio.toString());
    formData.append('prod_stock', this.producto.prod_stock.toString());
    formData.append('prod_activo', this.producto.prod_activo.toString());

    // Si el usuario seleccionó una foto nueva, la inyectamos en el FormData
    if (this.imagenSeleccionada) {
      formData.append('prod_imagen', this.imagenSeleccionada, 'foto_producto.png');
    }

    if (this.editando) {
      // 🌟 Modo PUT: Enviamos el ID y los datos empaquetados
      this.productoService.actualizarProducto(this.producto.prod_id!, formData).subscribe({
        next: () => {
          this.mostrarMensaje('¡Producto actualizado con éxito!');
          this.cargarProductos();
          this.mostrarFormulario = false; // Cierra la ventana flotante automáticamente
          this.limpiarMultimedia();
        },
        error: (err: any) => {
          console.error('Error al actualizar:', err);
          this.mostrarMensaje('Error al actualizar el producto.');
        }
      });
    } else {
      // Modo POST: Crear artículo tradicional
      this.productoService.insertarProducto(formData).subscribe({
        next: () => {
          this.mostrarMensaje('¡Producto guardado exitosamente!');
          this.cargarProductos();
          this.mostrarFormulario = false; // Cierra la ventana flotante automáticamente
          this.limpiarMultimedia();
        },
        error: (err: any) => {
          console.error('Error al guardar:', err);
          this.mostrarMensaje('Error al guardar el producto.');
        }
      });
    }
  }

  editarProducto(prod: any, slidingItem: any) {
    this.editando = true;
    this.producto = { ...prod };
    
    // Si el producto ya tiene una foto en la BD, la previsualizamos uniendo la URL base
    if (this.producto.prod_imagen) {
      this.previsualizacionImg = `${this.productoService.baseUrl}/${this.producto.prod_imagen}`;
    } else {
      this.previsualizacionImg = '';
    }
    
    this.imagenSeleccionada = null; // Reiniciar por si se quiere subir otra distinta
    this.mostrarFormulario = true; // Levanta la ventana flotante con los datos cargados
    if (slidingItem) slidingItem.close();
  }

  eliminarProducto(prod: any, slidingItem: any) {
    this.productoService.eliminarProducto(prod.prod_id).subscribe({
      next: () => {
        this.mostrarMensaje('Producto eliminado correctamente.');
        this.cargarProductos();
        if (slidingItem) slidingItem.close();
      },
      error: (err: any) => {
        this.mostrarMensaje('Error al eliminar el producto.');
        if (slidingItem) slidingItem.close();
      }
    });
  }

  limpiarMultimedia() {
    this.imagenSeleccionada = null;
    this.previsualizacionImg = '';
  }

  mostrarMensaje(msg: string) {
    this.mensaje = msg;
    setTimeout(() => {
      this.mensaje = '';
    }, 3000);
  }
}