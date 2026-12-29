# Matrículas en Supabase

Las matrículas y los comprobantes del SINPE se guardan en el proyecto de Supabase **matricula-meraki**.
La academia las ve, revisa y descarga en Excel desde la página de administración, que está en su propio repo (**Meraki-Admin**): https://admin.meraki-rg.com/

## Cómo funciona

| Quién | Qué puede hacer |
|---|---|
| Una familia (la página de matrícula, sin cuenta) | Subir **un** comprobante (foto o PDF, máx. 5 MB) y registrar su matrícula con `registrar_matricula()`. **No** puede ver, cambiar ni borrar nada. |
| Una familia con varias hermanas | Registrarlas juntas (de 2 a 4, con un solo comprobante) con `registrar_hermanas()`: una fila por atleta, con el mismo valor en `familia`. La beca de hermanas queda «por revisar». |
| Cualquiera | Saber cuántos cupos van ocupados por grupo, y el máximo, con `ocupacion()` (solo números, sin datos personales). |
| Una administradora (con cuenta, y anotada en la tabla `administradoras`) | Ver todas las matrículas y los comprobantes, cambiar el **estado** (por revisar · pago confirmado · anulada) y la **nota**, y decir si las que se matricularon juntas sí son hermanas (`beca_estado`). Puede cambiar a una atleta de grupo con `mover_de_grupo()`; lo demás que llenó la familia no se puede cambiar. |

- `registrar_matricula()` revisa que el comprobante exista, que no sea de otra matrícula y frena envíos seguidos (máx. 6 por correo en una hora).
- El porcentaje de la beca de hermanas se cambia en el panel (**Promociones → Beca de hermanas**); se guarda en la tabla `beca_hermanas` y la página de matrícula lo toma de ahí.
- Las becas y ofertas con código se crean en el panel (**Promociones y becas → Con código**) y quedan en la tabla `codigos`. El público no la puede leer: solo pregunta por un código que ya tiene con `validar_codigo()`. Los descuentos no se suman (en la matrícula, y aparte en la mensualidad, queda el que más rebaja) y las anuladas devuelven el uso del código.
- Solo cuando el total es ₡0 (un código que cubre todo) la matrícula entra sin comprobante.
- **Los precios los pone la base** (`privado.precios` y `privado.precio_matricula`). Si cambian, hay que cambiarlos ahí **y** en la página (`js/data/grupos.js` y `MATRICULA` en `js/config/constants.js`); si no calzan, la matrícula no entra (`PR004`).
- Cada envío lleva su número (`envio`): si se cae el internet y la familia reintenta, no se guarda dos veces. Si reintenta con otros datos, se le avisa que ya había una recibida (`PR005`).
- El máximo de cada grupo está en la tabla `cupos` y se cambia en el panel (**Cupos**). La página lo lee con `ocupacion()` y la base no deja entrar una matrícula nueva en un grupo lleno (`PR003`). Las anuladas no cuentan.
- En el panel (**Reiniciar**) una administradora puede borrar para siempre todas las matrículas o las de un grupo, con `borrar_matriculas()`. Un comprobante solo se puede borrar cuando ya no es de ninguna matrícula.
- La llave que va en `js/config/constants.js` es la **publicable** (`sb_publishable_…`): está hecha para ir en la página. **Nunca** ponga ahí la llave secreta (`sb_secret_…` o `service_role`).
- Todo el esquema está en `supabase/migrations/` (en orden).

## Los Excel de Google de la academia

`google/matriculas-a-excel.gs` corre en Google Apps Script. Los Excel son de la academia; la cuenta que lo corre solo tiene que ser editora de la carpeta del año (si le quitan el acceso, dejan de caer). Cada 5 minutos pide las matrículas nuevas con `matriculas_para_excel()` y las agrega al Excel de su sede. Las instrucciones están arriba en ese archivo.

- Entra con una clave propia que solo sirve para **leer**; aquí se guarda nada más su huella (`privado.claves_lectura`).
- Si después se anula una matrícula, la fila **no** se quita sola del Excel. Lo que cambien en el Excel tampoco cambia el panel.
- Cada año: enlaces nuevos en un proyecto nuevo de Apps Script. Si cambian los grupos, hay que actualizar la lista `GRUPOS` del archivo.

## Agregar una administradora

1. En Supabase: **Authentication → Users → Add user → Send invitation**, con el correo de la persona.
   Le llega un correo; al tocar el enlace llega a la página de administración y crea su contraseña.
   (O **Create new user** con una contraseña temporal y **Auto Confirm User** marcado.)
2. En **SQL Editor**, anotarla como administradora (cambie el correo y el nombre):

   ```sql
   insert into public.administradoras (user_id, nombre)
   select id, 'Joseline' from auth.users where email = 'correo@ejemplo.com';
   ```

Para quitarle el acceso: `delete from public.administradoras where user_id = (select id from auth.users where email = 'correo@ejemplo.com');`

## Ajustes que se hacen una sola vez en el panel de Supabase

- **Authentication → Sign In / Providers → Email:** desactivar **Allow new users to sign up** (las cuentas solo las crea la academia).
- **Authentication → URL Configuration:** en **Site URL** poner `https://admin.meraki-rg.com/`, y en **Redirect URLs** agregar esa misma dirección (y `http://localhost:5174/` para probar). Así los correos de invitación y de "olvidé mi contraseña" llegan a la página de administración.
- Opcional: en **Authentication → Emails** se pueden traducir al español los correos de invitación y recuperación.

## Pasar el proyecto a la cuenta de la academia

1. La academia crea su cuenta de Supabase e invita al correo dueño del proyecto como **Owner** de su organización.
2. En el proyecto: **Project Settings → General → Transfer project** → escoger la organización de la academia.
3. La dirección y la llave no cambian: la página sigue funcionando igual. Después la academia puede bajar ese acceso a **Developer** o quitarlo.

> El plan gratis pausa el proyecto si pasa **una semana sin uso** (manda un correo antes). Se reactiva con un clic en el panel. Con matrículas entrando y la academia entrando al panel, normalmente no pasa.
