import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonButton,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonIcon, IonGrid, IonCol, IonCardHeader, IonCardTitle, IonCard, IonCardContent, IonChip, IonRow } from '@ionic/angular/standalone';

import { Auth } from 'src/app/services/auth';

@Component({
  selector: 'app-clientes',
  templateUrl: './clientes.page.html',
  styleUrls: ['./clientes.page.scss'],
  standalone: true,
  imports: [IonRow, IonChip, IonCardContent, IonCard, IonCardTitle, IonCardHeader, IonCol, IonGrid, 
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonBackButton,
    IonButton,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonIcon
  ]
})
export class ClientesPage implements OnInit {

  listaClientes: any[] = [];
  mensaje: string = '';

  mostrarFormulario: boolean = false;
  editando: boolean = false;
  idClienteEditar: number = 0;

  cliente = {
    cli_identificacion: '',
    cli_nombre: '',
    cli_telefono: '',
    cli_correo: '',
    cli_direccion: '',
    cli_pais: '',
    cli_ciudad: ''
  };

  constructor(private auth: Auth) { }

  ngOnInit() {
    this.cargarClientes();
  }

  cargarClientes() {
    this.auth.getClientes().subscribe({
      next: (respuesta: any) => {
        this.listaClientes = respuesta;
      },
      error: (error) => {
        console.error(error);
        this.mensaje = 'Error al cargar clientes';
      }
    });
  }

  nuevoCliente() {
    this.mostrarFormulario = true;
    this.editando = false;
    this.idClienteEditar = 0;
    this.limpiarCampos();
  }

  editarCliente(cli: any, sliding: any) {
    sliding.close();

    this.mostrarFormulario = true;
    this.editando = true;
    this.idClienteEditar = cli.cli_id;

    this.cliente = {
      cli_identificacion: cli.cli_identificacion,
      cli_nombre: cli.cli_nombre,
      cli_telefono: cli.cli_telefono,
      cli_correo: cli.cli_correo,
      cli_direccion: cli.cli_direccion,
      cli_pais: cli.cli_pais,
      cli_ciudad: cli.cli_ciudad
    };
  }

  guardarCliente() {
    if (this.editando) {
      this.actualizarCliente();
    } else {
      this.agregarCliente();
    }
  }

  agregarCliente() {
    this.auth.postCliente(this.cliente).subscribe({
      next: () => {
        this.mensaje = 'Cliente registrado correctamente';
        this.cargarClientes();
        this.limpiarCampos();
        this.mostrarFormulario = false;
      },
      error: (error) => {
        console.error(error);
        this.mensaje = 'Error al guardar cliente';
      }
    });
  }

  actualizarCliente() {
    this.auth.putCliente(this.idClienteEditar, this.cliente).subscribe({
      next: () => {
        this.mensaje = 'Cliente actualizado correctamente';
        this.cargarClientes();
        this.limpiarCampos();
        this.mostrarFormulario = false;
        this.editando = false;
        this.idClienteEditar = 0;
      },
      error: (error) => {
        console.log(error);
        this.mensaje = 'Error al actualizar cliente';
      }
    });
  }

  eliminarCliente(cli: any, sliding: any) {
    sliding.close();

    this.auth.deleteCliente(cli.cli_id).subscribe({
      next: () => {
        this.mensaje = 'Cliente eliminado correctamente';
        this.cargarClientes();
      },
      error: (error) => {
        console.log(error);
        this.mensaje = 'Error al eliminar cliente';
      }
    });
  }

  limpiarCampos() {
    this.cliente = {
      cli_identificacion: '',
      cli_nombre: '',
      cli_telefono: '',
      cli_correo: '',
      cli_direccion: '',
      cli_pais: '',
      cli_ciudad: ''
    };
  }

}