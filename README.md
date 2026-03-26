# Mockups funcionales (HTML/CSS/JS) — Sistema de Gestión Documental

Este proyecto es un **mockup funcional** basado en `requerimientos.md` (RF01–RF30 + HU) y pensado para **desplegarse en GitHub Pages**.

## Qué incluye

- **Autenticación y registro** (RF01, RF02) con **roles y permisos** (RF03) en modo demo.
- **Inventario documental**: registrar, consultar, buscar, actualizar y eliminar (RF04–RF12, RF29).
- **Préstamos**: solicitud, entrega, devolución e historial (RF13–RF17).
- **Digitalización y archivos**: marcar digitalizado, cargar/visualizar/descargar (RF18–RF21, RF28).
- **Reportes**: inventario, préstamos, digitalización + exportación **CSV** (mock de RF30).
- **Bitácora / auditoría** de acciones (RF27, HU19).

Persistencia: **localStorage** (simula base de datos).

## Ejecutar localmente

Abre `index.html` con Live Server o cualquier servidor estático.

## Publicar en GitHub Pages


## Cuentas demo

En la pantalla de acceso se muestran automáticamente:

- `admin@demo.com` / `admin1234`
- `archivista@demo.com` / `arch12345`
- `tecnico@demo.com` / `tecnico123`
- `usuario@demo.com` / `usuario123`

## Nota

Esto es un **prototipo**: no implementa hashing real de contraseñas, ni backend, ni control de acceso en servidor.

pendiente

para los usuarios dale la opción de solicitar préstamos también y para el técnico una pestaña para ver el estado del servidor, hacerlo todo responsive