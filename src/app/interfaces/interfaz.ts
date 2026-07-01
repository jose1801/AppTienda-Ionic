export interface Icliente {
  cli_id: number;
  cli_nombre: string;
  cli_cedula: string;
  cli_correo: string;
}

export interface Idetalle {
  pro_id: number;
  det_cantidad: number;
  det_precio: number;
  pro_nombre?: string; // 🌟 AGREGADO: Opcional para mostrar en la interfaz
}

export interface Ipedido {
  cli_id: number;
  usr_id: number;
  ped_estado: boolean;
  detalles: Idetalle[];
}