import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {

  // 🌟 Mantenemos la URL local para tus pruebas en PC
public baseUrl = 'https://apitienda-2026.onrender.com';
private apiUrl = `${this.baseUrl}/api/productos`;

  constructor(private http: HttpClient) { }

  // Configuración del token de seguridad obligatorio
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
      // Nota: No forzar Content-Type aquí para que FormData maneje sus boundaries automáticamente
    });
  }

  // 1. GET - Obtener todos los productos
  getProductos(): Observable<any> {
    return this.http.get<any>(this.apiUrl, { headers: this.getHeaders() });
  }

  // 2. POST - Insertar producto (Recibe FormData para la foto binaria)
  insertarProducto(formData: FormData): Observable<any> {
    return this.http.post<any>(this.apiUrl, formData, { headers: this.getHeaders() });
  }

  // 3. PUT - Actualizar producto (🌟 Agregado: Recibe el ID y el FormData modificado)
  actualizarProducto(id: number, formData: FormData): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, formData, { headers: this.getHeaders() });
  }

  // 4. DELETE - Eliminar producto (🌟 Agregado: Realiza el borrado físico usando el ID)
  eliminarProducto(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`, { headers: this.getHeaders() });
  }
}