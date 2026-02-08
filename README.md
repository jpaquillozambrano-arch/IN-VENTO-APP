# InventoManager - Sistema de Gestión para IN_VENTO

InventoManager es una plataforma integral diseñada para la gestión de proyectos de impresión 3D y corte láser. Permite coordinar el flujo de trabajo entre la tienda y el taller, gestionar cobros, emitir comprobantes y supervisar el progreso de fabricación en tiempo real.

## Características Principales

- **Gestión de Cotizaciones**: Creación y seguimiento de presupuestos con IA para sugerencia de precios.
- **Control de Contratos**: Seguimiento detallado de proyectos activos, incluyendo archivos, enlaces y fotos de progreso del taller.
- **Sistema Financiero**: Registro de adelantos y saldos finales con múltiples métodos de pago (Efectivo, Yape, Plin, Visa).
- **Cierre de Caja Diario**: Resumen automático de ingresos por vendedor y fecha, desglosado por método de pago.
- **Panel del Taller**: Calendario dinámico de entregas y gestión de estados de fabricación.
- **Documentación**: Generación de Facturas, Boletas y Tickets térmicos (formato 80mm).
- **Inventario**: Pedidos de stock internos entre tienda y taller.

## Stack Tecnológico

- **Framework**: Next.js 15 (App Router)
- **Lenguaje**: TypeScript
- **Estilos**: Tailwind CSS + ShadCN UI
- **IA**: Genkit para sugerencias de materiales.
- **Estado/Auth**: Context API de React con Mock Data (Listo para integración con Firebase).

## Instalación y Despliegue

1. Clona el repositorio:
   ```bash
   git clone https://github.com/jpaquillozambrano-arch/in-vento.git
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

4. Abre [http://localhost:9002](http://localhost:9002) en tu navegador.

---
Desarrollado para **IN_VENTO** - Innovación en Manufactura.
