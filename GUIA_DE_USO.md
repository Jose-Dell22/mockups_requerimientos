# Guía de uso — Mockup funcional (SGD)

Esta guía explica **todo lo que se puede hacer** en el mockup funcional del **Sistema de Gestión Documental** (SGD), implementado con **HTML/CSS/JavaScript** y persistencia en **localStorage**.

> Importante: Es un **prototipo** (sin backend real). Algunas partes se **simulan** (por ejemplo “estado del servidor”) para poder desplegar en **GitHub Pages**.

## 1) Acceso y cuentas

### Iniciar sesión (RF02)
- Entra a **Acceso**.
- Ingresa **correo** y **contraseña**.
- Si son correctos, se crea una sesión y se habilitan módulos según tu rol.

### Registro de usuarios (RF01)
- En **Registrarme**, completa:
  - **Nombre completo**
  - **Correo** (único)
  - **Contraseña** (mínimo 8 caracteres)
  - **Rol (demo)** (en un sistema real lo asigna un admin)
- El usuario queda guardado en `localStorage`.

### Cuentas demo
En la pantalla de acceso verás cuentas de ejemplo, por defecto:
- `admin@demo.com` / `admin1234`
- `archivista@demo.com` / `arch12345`
- `tecnico@demo.com` / `tecnico123`
- `usuario@demo.com` / `usuario123`

### Reiniciar demo
En el menú lateral:
- **Reiniciar demo**: borra los datos guardados (usuarios/documentos/préstamos/actividad) y restaura el estado inicial.
- **Cerrar sesión**: termina la sesión actual.

## 2) Roles, permisos y navegación (RF03, RNF03)

El mockup habilita módulos por **rol** (control de acceso demo):

- **Administrador**
  - Acceso total: usuarios, roles, inventario, préstamos, digitalización, reportes, actividad y servidor.
- **Archivista**
  - Inventario (CRUD), préstamos (gestión completa), reportes.
- **Técnico de digitalización**
  - Digitalización/archivos, reportes, y pestaña **Servidor**.
- **Usuario institucional**
  - Inventario (consulta/búsqueda), **solicitud de préstamos**, ver/descargar archivos (si existen).

## 3) Módulo: Inventario

### Consultar inventario (RF07)
- Entra a **Inventario**.
- Verás la tabla con documentos registrados.

### Búsqueda documental (RF08) y búsqueda avanzada (RF29)
Puedes filtrar por:
- Texto libre (código, título, categoría, serie, subserie, keywords).
- **Estado**: disponible / prestado.
- **Digitalización**: digitalizados / pendientes.

### Registrar documentos (RF04 + metadatos RF06)
Si tu rol lo permite:
- Clic en **+ Nuevo documento**
- Completa:
  - **Código** (único)
  - **Título**
  - Categoría, serie, subserie
  - Autor, palabras clave, descripción
  - Estado físico (RF11) y observaciones
  - Ubicación física (RF12): archivo, estante, caja, carpeta
- Guarda para registrar.

Reglas demo:
- No permite **código duplicado**.

### Actualizar y eliminar documentos (RF09, RF10)
Si tu rol lo permite:
- En la fila de un documento:
  - **Editar**: cambia datos y guarda.
  - **Eliminar**: pide confirmación y borra el documento.

### Exportar inventario (RF22 + mock RF30)
- En **Inventario**, clic **Exportar CSV**.
- Descarga un `.csv` con los resultados filtrados.

## 4) Módulo: Préstamos

Este módulo tiene dos niveles:

### A) Usuario institucional: solicitar préstamos
- Entra a **Préstamos**.
- Completa el formulario:
  - Documento disponible
  - Solicitante (por defecto tu nombre, editable)
  - Fechas (opcional)
- Clic **Registrar solicitud**.

Luego podrás ver:
- **Tus solicitudes** en el listado (historial).
- Exportar tus solicitudes a CSV.

> Nota: el usuario institucional **no** marca entrega/devolución; eso lo hace el **archivista**.

### B) Archivista / Admin: gestionar entrega y devolución
Además de solicitar:
- En el listado:
  - **Marcar entrega**: el documento queda en estado **Prestado**
  - **Registrar devolución**: el documento vuelve a **Disponible**

También puedes:
- Exportar el reporte de préstamos a CSV (RF23 + mock RF30).

## 5) Módulo: Digitalización y archivos

### Ver pendientes / estado (RF18, HU17)
En **Digitalización** puedes:
- Marcar un documento como **digitalizado** o **no digitalizado** (según permisos).

### Cargar archivos digitales (RF19, RF28)
Si tu rol lo permite:
- Clic **Cargar archivo**
- Selecciona PDF o imagen
- Regla demo: máximo **20MB**
- El archivo queda asociado al documento (se guarda en `localStorage` como DataURL).

### Consultar y descargar (RF20, RF21)
En la parte de consulta:
- Buscar documento digitalizado
- **Ver**: abre el archivo (demo)
- **Descargar**: descarga si tu rol tiene permiso

## 6) Módulo: Reportes

En **Reportes** (si tu rol lo permite):
- Elige **tipo**:
  - Inventario
  - Préstamos
  - Digitalización
- (Opcional) selecciona rango de fechas
- Clic **Generar y exportar CSV**

Incluye:
- Vista previa (primeras filas)
- Descarga del reporte en CSV

## 7) Módulo: Usuarios (solo Admin)

En **Usuarios**:
- Crear usuarios (nombre, correo, contraseña, rol)
- Cambiar rol desde el selector
- Activar/desactivar cuentas (no permite desactivar tu propia cuenta en la demo)

## 8) Módulo: Actividad (auditoría) (solo Admin)

En **Actividad**:
- Ver acciones registradas (login, CRUD, préstamos, archivos, exportaciones)
- Filtrar por texto (usuario/acción/detalle)

## 9) Pestaña: Servidor (Técnico y Admin)

En **Servidor**:
- Ver “estado” **simulado**:
  - Conectividad (navigator.onLine)
  - Tamaño aproximado de la “BD” en localStorage
  - “Uptime” del cliente (desde `performance.timeOrigin`)
  - Conteos: documentos, digitalizados y préstamos
  - Memoria JS (si el navegador lo expone)
- **Actualizar**: refresca indicadores
- **Exportar estado (TXT)**: descarga un `.txt` con el resumen

## 10) Responsive

La interfaz es responsive:
- Menú lateral colapsa en pantallas pequeñas (botón ☰).
- Tablas y cards se adaptan (scroll horizontal en tablas cuando es necesario).

