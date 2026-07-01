import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { ProductoService } from './producto'; 
import { Ipedido, Idetalle, Icliente } from '../interfaces/interfaz';

@Injectable({
  providedIn: 'root'
})
export class CarritoService { // 🌟 Aseguramos la exportación limpia de la clase
  private http = inject(HttpClient);
  private productoService = inject(ProductoService);

  public usuarioEmpleadoId: number = 2;

  private clientes: Icliente[] = [
    { cli_id: 1, cli_nombre: 'Consumidor Final', cli_cedula: '9999999999', cli_correo: 'js8754527@gmail.com' },
    { cli_id: 2, cli_nombre: 'Juan Pérez', cli_cedula: '2400112233', cli_correo: 'jdaniel.salinas03@gmail.com' }
  ];
  private clientes$ = new BehaviorSubject<Icliente[]>(this.clientes);
  public clienteSeleccionado: Icliente = this.clientes[0];

  private carritoDetalles: Idetalle[] = [];
  private carrito$ = new BehaviorSubject<Idetalle[]>(this.carritoDetalles);
  private historialPedidos: Ipedido[] = [];

  constructor() {}

  getClientes(): Observable<Icliente[]> {
    return this.clientes$.asObservable();
  }

  agregarNuevoCliente(nuevo: Omit<Icliente, 'cli_id'>): Icliente {
    const nuevoId = this.clientes.length + 1;
    const clienteCompleto: Icliente = { cli_id: nuevoId, ...nuevo };
    this.clientes.push(clienteCompleto);
    this.clientes$.next([...this.clientes]);
    this.clienteSeleccionado = clienteCompleto;
    return clienteCompleto;
  }

  getObtenerCarrito(): Observable<Idetalle[]> {
    return this.carrito$.asObservable();
  }

  agregarAlCarrito(producto: any): void {
    const idProducto = producto.pro_id || producto.prod_id;
    const nombreProducto = producto.pro_nombre || producto.prod_nombre;
    const precioProducto = producto.det_precio || producto.prod_precio || producto.pro_precio;

    const existe = this.carritoDetalles.find((d: Idetalle) => d.pro_id === idProducto);

    if (existe) {
      existe.det_cantidad += 1;
    } else {
      this.carritoDetalles.push({
        pro_id: idProducto,
        det_cantidad: 1,
        det_precio: Number(precioProducto),
        pro_nombre: nombreProducto
      });
    }
    this.carrito$.next([...this.carritoDetalles]);
  }

  // 🌟 RE-AGREGADO: Función para disminuir o quitar elementos desde el carrito
  removerDelCarrito(prodId: number): void {
    const existe = this.carritoDetalles.find((d: Idetalle) => d.pro_id === prodId);
    if (existe) {
      if (existe.det_cantidad > 1) {
        existe.det_cantidad -= 1;
      } else {
        this.carritoDetalles = this.carritoDetalles.filter((d: Idetalle) => d.pro_id !== prodId);
      }
      this.carrito$.next([...this.carritoDetalles]);
    }
  }

  limpiarCarrito(): void {
    this.carritoDetalles = [];
    this.carrito$.next([...this.carritoDetalles]);
  }

  calcularTotalGeneral(): number {
    return this.carritoDetalles.reduce((acc: number, item: Idetalle) => acc + (item.det_cantidad * item.det_precio), 0);
  }

  enviarPedido(): Observable<any> {
    const pedidoBody = {
      cli_id: this.clienteSeleccionado.cli_id,
      usr_id: this.usuarioEmpleadoId,
      ped_estado: true,
      carrito: this.carritoDetalles, 
      total: this.calcularTotalGeneral()
    };

    const urlDestino = `${this.productoService.baseUrl}/api/ventas/procesar`;
    
    this.historialPedidos.push({
      cli_id: this.clienteSeleccionado.cli_id,
      usr_id: this.usuarioEmpleadoId,
      ped_estado: true,
      detalles: [...this.carritoDetalles]
    });

    return this.http.post<any>(urlDestino, pedidoBody);
  }

  obtenerPedidosPorCliente(cli_id: number): Ipedido[] {
    return this.historialPedidos.filter((p: Ipedido) => p.cli_id === cli_id);
  }
  buscarClienteEnBaseDatos(cedula: string): Observable<any> {
  const url = `${this.productoService.baseUrl}/api/ventas/cliente/${cedula}`;
  return this.http.get<any>(url);
  }
  registrarClienteEnBaseDatos(cliente: any): Observable<any> {
    const url = `${this.productoService.baseUrl}/api/clientes`;
    return this.http.post<any>(url, cliente);
  }
}