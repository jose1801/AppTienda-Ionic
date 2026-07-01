// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: true,
  API_URL: 'https://apitienda-2026.onrender.com/api' // Asegúrate de que esté en MAYÚSCULAS
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 * -------------------------------------------------------------------------------------------------------
 * solucionar lo de las imagenes lo peor q puede pasar es subirla a la base de datos 
 * en este caso seria mejor subirla en un servidor de archivos q tambien sirve par pdf
 * 
 * como subir un archivo desde url 
 * 
 * 
 * la carpeta upload donde se guardan las img, se añade en la api abajo de routes 
 * 
 * probar desde postman subir una img 
 * 
 * 
 * 
 * 
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
