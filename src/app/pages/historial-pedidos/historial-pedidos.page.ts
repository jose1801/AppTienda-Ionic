import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { HttpClient } from '@angular/common/http';
import { addIcons } from 'ionicons';
import { downloadOutline, receiptOutline } from 'ionicons/icons';
import { jsPDF } from 'jspdf'; // 🌟 Conectado

addIcons({
  downloadOutline,
  receiptOutline
});

@Component({
  selector: 'app-historial-pedidos',
  templateUrl: './historial-pedidos.page.html',
  styleUrls: ['./historial-pedidos.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  providers: [DatePipe, DecimalPipe] // 🌟 Clave para formatear el ticket
})
export class HistorialPedidosPage implements OnInit {
  private http = inject(HttpClient);
  private datePipe = inject(DatePipe);

  listaPedidos: any[] = [];
  cargandoHistorial: boolean = false;

  ngOnInit() {
    this.cargarHistorialDesdeServidor();
  }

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

  // 🚀 GENERADOR DE TICKETS PDF
  descargarPDF(pedido: any) {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a6' // Formato ticket de caja comercial
    });

    // Encabezado principal
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(12);
    doc.text('TIENDA UPSE - COMPROBANTE', 10, 15);
    
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(8);
    doc.text(`Pedido N°: ${pedido.ped_id}`, 10, 22);
    const fechaFormateada = this.datePipe.transform(pedido.ped_fecha, 'dd/MM/yyyy') || '';
    doc.text(`Fecha: ${fechaFormateada}`, 10, 26);
    
    doc.line(10, 29, 95, 29);

    // Datos del Cliente
    doc.setFont("Helvetica", "bold");
    doc.text('CLIENTE:', 10, 34);
    doc.setFont("Helvetica", "normal");
    doc.text(`${pedido.cli_nombre}`, 10, 39);
    doc.text(`RUC/Cédula: ${pedido.cli_identificacion}`, 10, 44);

    doc.line(10, 47, 95, 47);

    // Encabezados de tabla
    doc.setFont("Helvetica", "bold");
    doc.text('DESCRIPCIÓN', 10, 52);
    doc.text('CANT', 60, 52);
    doc.text('TOTAL', 80, 52);
    doc.setFont("Helvetica", "normal");

    let y = 58;
    pedido.detalle.forEach((prod: any) => {
      const nombreCorto = prod.prod_nombre.substring(0, 20);
      doc.text(nombreCorto, 10, y);
      doc.text(`${prod.det_cantidad}`, 62, y);
      doc.text(`$${Number(prod.subtotal).toFixed(2)}`, 80, y);
      y += 5;
    });

    doc.line(10, y, 95, y);
    
    // Fila del total pagado
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(9);
    doc.text('TOTAL NETO:', 40, y + 6);
    doc.text(`$${Number(pedido.total_pedido).toFixed(2)}`, 80, y + 6);

    // Descarga directa
    doc.save(`Ticket_Venta_${pedido.ped_id}.pdf`);
  }
}