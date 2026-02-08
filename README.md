# InventoManager - Sistema de Gestión para IN_VENTO

InventoManager es una plataforma integral diseñada para la gestión de proyectos de impresión 3D y corte láser. Permite coordinar el flujo de trabajo entre la tienda y el taller, gestionar cobros, emitir comprobantes y supervisar el progreso de fabricación en tiempo real.

## Características Principales

- **Gestión de Cotizaciones**: Creación y seguimiento de presupuestos con sugerencia de precios.
- **Control de Contratos**: Seguimiento detallado de proyectos activos, incluyendo archivos, enlaces y fotos de progreso del taller.
- **Sistema Financiero**: Registro de adelantos y saldos finales con múltiples métodos de pago (Efectivo, Yape, Plin, Visa).
- **Cierre de Caja Diario**: Resumen automático de ingresos desglosado por método de pago y tipo de cobro (adelanto o saldo final).
- **Panel del Taller**: Calendario dinámico de entregas y gestión de estados de fabricación con fotos de evidencia.
- **Documentación**: Generación de Facturas, Boletas y Tickets térmicos optimizados para formato 80mm.
- **Inventario**: Sistema de pedidos de stock internos entre tienda y taller.

## Stack Tecnológico

- **Framework**: Next.js 15 (App Router)
- **Lenguaje**: TypeScript
- **Estilos**: Tailwind CSS + ShadCN UI
- **IA**: Genkit para sugerencias inteligentes.
- **Estado**: React Context API (Listo para integración con Firebase).

## Cómo subir este código a tu repositorio

Para subir estos archivos a GitHub por primera vez, abre una terminal en la carpeta raíz del proyecto y ejecuta los siguientes comandos:

```bash
# 1. Inicializar el repositorio local
git init

# 2. Añadir todos los archivos al área de preparación
git add .

# 3. Realizar el primer commit
git commit -m "Initial commit: InventoManager completo"

# 4. Configurar la rama principal
git branch -M main

# 5. Vincular con tu repositorio de GitHub
git remote add origin https://github.com/jpaquillozambrano-arch/in-vento.git

# 6. Subir el código (necesitarás autenticarte en GitHub)
git push -u origin main
```

---
Desarrollado para **IN_VENTO** - Innovación en Manufactura.
