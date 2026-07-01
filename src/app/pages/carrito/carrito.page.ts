import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { CarritoService } from '../../services/carrito'; 
import { Idetalle, Icliente } from '../../interfaces/interfaz';
import { addIcons } from 'ionicons';
import { removeOutline, addOutline } from 'ionicons/icons'; 
import { HttpClient } from '@angular/common/http'; 

addIcons({
  removeOutline,
  addOutline
});

@Component({
  selector: 'app-carrito',
  templateUrl: './carrito.page.html',
  styleUrls: ['./carrito.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule] 
})
export class CarritoPage implements OnInit {
  public carritoService = inject(CarritoService);
  private http = inject(HttpClient); 

  itemsCarrito: Idetalle[] = [];
  listaClientes: Icliente[] = [];
  total: number = 0;

  cedulaBusqueda: string = '';
  clienteEncontrado: boolean = true;
  mostrarFormNuevoCliente: boolean = false;

  nuevoCliNombre: string = '';
  nuevoCliCorreo: string = '';

  // VARIABLES PARA SIMULACIÓN DE TARJETA
  modalPagoAbierto: boolean = false;
  procesandoPago: boolean = false;
  tarjetaNumero: string = '';
  tarjetaExpira: string = '';
  tarjetaCvv: string = '';

  ngOnInit() {
    this.carritoService.getObtenerCarrito().subscribe((detalles: Idetalle[]) => {
      this.itemsCarrito = detalles;
      this.total = this.carritoService.calcularTotalGeneral();
    });

    this.carritoService.getClientes().subscribe((clientes: Icliente[]) => {
      this.listaClientes = clientes;
    });
  }

  buscarClientePorCedula() {
    if (!this.cedulaBusqueda.trim()) {
      alert('Por favor, ingresa un número de cédula.');
      return;
    }

    this.carritoService.buscarClienteEnBaseDatos(this.cedulaBusqueda.trim()).subscribe({
      next: (res: any) => {
        if (res.encontrado) {
          this.carritoService.clienteSeleccionado = res.cliente;
          this.clienteEncontrado = true;
          this.mostrarFormNuevoCliente = false;
        } else {
          this.clienteEncontrado = false;
          this.mostrarFormNuevoCliente = true;
          this.nuevoCliNombre = '';
          this.nuevoCliCorreo = '';
        }
      },
      error: (err: any) => {
        console.error('Error al conectar con la API de clientes:', err);
        alert('No se pudo conectar con el servidor para verificar la cédula.');
      }
    });
  }

  registrarClienteExpress() {
    if (!this.nuevoCliNombre.trim()) {
      alert('El nombre del cliente es obligatorio.');
      return;
    }

    const nuevoClienteBody = {
      cli_identificacion: this.cedulaBusqueda.trim(),
      cli_nombre: this.nuevoCliNombre.trim(),
      cli_telefono: '0999999999',
      cli_correo: this.nuevoCliCorreo.trim() || 'jdaniel.salinas03@gmail.com',
      cli_direccion: 'Santa Elena',
      cli_pais: 'Ecuador',
      cli_ciudad: 'La Libertad'
    };

    this.carritoService.registrarClienteEnBaseDatos(nuevoClienteBody).subscribe({
      next: (res: any) => {
        this.carritoService.clienteSeleccionado = {
          cli_id: res.cli_id,
          cli_nombre: nuevoClienteBody.cli_nombre,
          cli_cedula: nuevoClienteBody.cli_identificacion,
          cli_correo: nuevoClienteBody.cli_correo
        };

        this.clienteEncontrado = true;
        this.mostrarFormNuevoCliente = false;
        this.nuevoCliNombre = '';
        this.nuevoCliCorreo = '';
        alert('¡Cliente registrado en MySQL y asignado a la factura!');
      },
      error: (err: any) => {
        console.error('Error al registrar cliente:', err);
        alert('No se pudo guardar el cliente en el servidor.');
      }
    });
  }

  removerProducto(id: number) {
    this.carritoService.removerDelCarrito(id);
  }

  incrementarProducto(item: Idetalle) {
    this.carritoService.agregarAlCarrito({
      pro_id: item.pro_id,
      pro_nombre: item.pro_nombre,
      pro_precio: item.det_precio
    });
  }

  abrirPasarelaPago() {
    if (this.itemsCarrito.length === 0) return;
    this.tarjetaNumero = '';
    this.tarjetaExpira = '';
    this.tarjetaCvv = '';
    this.procesandoPago = false;
    this.modalPagoAbierto = true;
  }

  simularProcesamientoBancario() {
    if (!this.tarjetaNumero.trim() || !this.tarjetaExpira.trim() || !this.tarjetaCvv.trim()) {
      alert('Por favor, completa todos los datos de la tarjeta de crédito.');
      return;
    }

    this.procesandoPago = true;

    setTimeout(() => {
      this.ejecutarDespachoPedidoReal();
    }, 2500);
  }

  private ejecutarDespachoPedidoReal() {
    const fechaActual = new Date().toISOString().split('T')[0];

    const detallePedido = this.itemsCarrito.map(item => {
      return {
        prod_id: item.pro_id,
        det_cantidad: item.det_cantidad,
        det_precio: item.det_precio
      };
    });

    const pedidoJSON = {
      cli_id: this.carritoService.clienteSeleccionado?.cli_id || 0,
      cli_identificacion: this.cedulaBusqueda.trim() || this.carritoService.clienteSeleccionado?.cli_cedula,
      cli_nombre: this.carritoService.clienteSeleccionado?.cli_nombre || this.nuevoCliNombre.trim(),
      cli_telefono: '0986213',
      cli_correo: this.carritoService.clienteSeleccionado?.cli_correo || 'ptorres@upse.edu.ec',
      cli_direccion: 'av 10 y la 13', 
      cli_pais: 'Ecuador',
      cli_ciudad: 'la libertad',
      ped_fecha: fechaActual,
      usr_id: 1,              
      ped_estado: 1,          
      detalle: detallePedido  
    };

    console.log('📦 Objeto JSON construido en Ionic listo para salir:', pedidoJSON);

    const urlApi = 'https://apitienda-2026.onrender.com/api/pedidos'; 
    
    this.http.post(urlApi, pedidoJSON).subscribe({
      next: (res: any) => {
        this.procesandoPago = false;
        this.modalPagoAbierto = false; 
        
        if (res.ok) {
          alert(`💳 ¡Pago Autorizado Exitosamente!\n\nPedido N° ${res.ped_id} registrado en MySQL con éxito.`);
          this.carritoService.limpiarCarrito();
          this.cedulaBusqueda = '';
        }
      },
      error: (err: any) => {
        this.procesandoPago = false;
        console.error('❌ Error al insertar el pedido en el servidor:', err);
        alert('Error en el servidor: ' + (err.error?.mensaje || 'No se pudo guardar la venta.'));
      }
    });
  }
}