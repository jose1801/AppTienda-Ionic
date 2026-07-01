import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
// 🌟 Importamos la configuración del entorno dinámico
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class Auth {

  // 🌟 Ahora las rutas se arman solas usando la URL del servidor activo (Render o Local)
  private apiLogin = `${environment.API_URL}/auth/login`; 
  private apiClientes = `${environment.API_URL}/clientes`;

  token: string = '';

  constructor(private http: HttpClient) { }

  // LOGIN - Modificado para coincidir con las variables de la API
  login(usuario: string, password: string): Observable<any> {
    return this.http.post<any>(this.apiLogin, {
      usr_usuario: usuario, 
      usr_clave: password   
    });
  }

  // GUARDAR TOKEN
  guardarToken(token: string) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  // OBTENER TOKEN
  getToken(): string {
    return this.token || localStorage.getItem('token') || '';
  }

  // CREAR HEADERS CON TOKEN
  getHeaders() {
    return new HttpHeaders({
      Authorization: 'Bearer ' + this.getToken()
    });
  }

  // LISTAR CLIENTES
  // Cambia la S mayúscula por s minúscula
  getClientes(): Observable<any[]> {
  return this.http.get<any[]>(this.apiClientes, {
    headers: this.getHeaders()
  });
}

  // AGREGAR CLIENTE
  postCliente(cliente: any): Observable<any> {
    return this.http.post<any>(this.apiClientes, cliente, {
      headers: this.getHeaders()
    });
  }

  // EDITAR CLIENTE COMPLETO
  putCliente(id: number, cliente: any): Observable<any> {
    return this.http.put<any>(`${this.apiClientes}/${id}`, cliente, {
      headers: this.getHeaders()
    });
  }

  // ELIMINAR CLIENTE
  deleteCliente(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiClientes}/${id}`, {
      headers: this.getHeaders()
    });
  }
}