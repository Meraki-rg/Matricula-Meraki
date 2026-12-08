# Matrículas → hoja de cálculo en Google Drive

Cada vez que alguien termina la matrícula en la página, se agrega una fila a una hoja de cálculo de Google (se puede bajar como Excel). Hay una pestaña por sede (**Naranjo** y **San Ramón**) y una columna por pregunta.

Se configura una sola vez, con la cuenta de Google de la academia (la dueña de la hoja):

1. En Google Drive: **Nuevo → Hojas de cálculo de Google**. Póngale un nombre, por ejemplo *Matrículas Meraki 2026*.
2. En la hoja: **Extensiones → Apps Script**.
3. Borre lo que trae el editor y pegue todo el contenido de [`Codigo.gs`](Codigo.gs). Guarde (ícono del disquete).
   - Si quiere que le llegue un correo por cada matrícula, escriba el correo en `AVISAR_A` (arriba del archivo).
4. **Implementar → Nueva implementación**. En el engranaje escoja **Aplicación web** y llene:
   - *Ejecutar como*: **Yo** (la cuenta de la academia)
   - *Quién tiene acceso*: **Cualquier persona**
5. **Implementar**. Google pide permiso para que el script use la hoja: **Autorizar acceso**, escoger la cuenta, *Configuración avanzada → Ir a … (no seguro)* → **Permitir**. (Sale ese aviso porque el script es suyo y no está revisado por Google; es normal.)
6. Copie la **URL de la aplicación web** (termina en `/exec`).
7. Pegue esa URL en `js/config/constants.js`, en `HOJA_URL`:

   ```js
   export const HOJA_URL = 'https://script.google.com/macros/s/……/exec';
   ```

Para probar: abra la URL `/exec` en el navegador; debe decir `"Matrícula Meraki: listo"`. Después haga una matrícula de prueba en la página y revise que apareció la fila (luego bórrela).

## Si cambia el código del script

Hay que publicarlo otra vez: **Implementar → Gestionar implementaciones → ✏️ → Versión: Nueva versión → Implementar**. Así la URL sigue siendo la misma.

## Bueno saber

- La URL `/exec` no da acceso a la hoja: solo deja **agregar** filas. Nadie puede leer las matrículas con ella.
- Las columnas salen de `js/services/envio.js` (`filaDeMatricula`). Si se agrega una pregunta nueva, la columna aparece sola al final.
- Cédulas y teléfonos se guardan como texto (no pierden ceros).
- Mientras `HOJA_URL` esté vacía, la página sigue funcionando y las matrículas solo quedan en el navegador de quien la llenó.
