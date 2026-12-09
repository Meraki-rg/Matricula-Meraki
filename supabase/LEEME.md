# Matrículas en Supabase

Las matrículas y los comprobantes del SINPE se guardan en el proyecto de Supabase **matricula-meraki**.
La academia las ve, revisa y descarga en Excel desde la página de administración, que está en su propio repo (**Meraki-Admin**): https://yocxanychaves.github.io/Meraki-Admin/

## Cómo funciona

| Quién | Qué puede hacer |
|---|---|
| Una familia (la página de matrícula, sin cuenta) | Subir **un** comprobante (foto o PDF, máx. 5 MB) y registrar su matrícula con `registrar_matricula()`. **No** puede ver, cambiar ni borrar nada. |
| Cualquiera | Saber cuántos cupos van ocupados por grupo con `ocupacion()` (solo números, sin datos personales). |
| Una administradora (con cuenta, y anotada en la tabla `administradoras`) | Ver todas las matrículas y los comprobantes, cambiar el **estado** (por revisar · pago confirmado · anulada) y la **nota**. Lo que llenó la familia no se puede cambiar. |

- `registrar_matricula()` revisa que el comprobante exista, que no sea de otra matrícula y frena envíos seguidos (máx. 6 por correo en una hora).
- Las anuladas no cuentan para los cupos.
- La llave que va en `js/config/constants.js` es la **publicable** (`sb_publishable_…`): está hecha para ir en la página. **Nunca** ponga ahí la llave secreta (`sb_secret_…` o `service_role`).
- Todo el esquema está en `supabase/migrations/` (en orden).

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
- **Authentication → URL Configuration:** en **Site URL** poner `https://yocxanychaves.github.io/Meraki-Admin/`, y en **Redirect URLs** agregar esa misma dirección (y `http://localhost:5174/` para probar). Así los correos de invitación y de "olvidé mi contraseña" llegan a la página de administración.
- Opcional: en **Authentication → Emails** se pueden traducir al español los correos de invitación y recuperación.

## Pasar el proyecto a la cuenta de la academia

1. La academia crea su cuenta de Supabase e invita al correo dueño del proyecto como **Owner** de su organización.
2. En el proyecto: **Project Settings → General → Transfer project** → escoger la organización de la academia.
3. La dirección y la llave no cambian: la página sigue funcionando igual. Después la academia puede bajar ese acceso a **Developer** o quitarlo.

> El plan gratis pausa el proyecto si pasa **una semana sin uso** (manda un correo antes). Se reactiva con un clic en el panel. Con matrículas entrando y la academia entrando al panel, normalmente no pasa.
