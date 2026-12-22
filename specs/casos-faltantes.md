# Casos que faltaban en la tienda

## Application Overview

Tienda ficticia con catálogo, carrito, inicio de sesión y pago simulado. Este plan cubre comportamientos observados al explorar la tienda que las pruebas existentes no revisaban. Queda fuera descontar existencias entre pedidos: la tienda no lo hace, para que cada sesión sea independiente.

## Test Scenarios

### 1. Privacidad de la sesión

**Seed:** `tests/seed.spec.ts`

#### 1.1. cerrar sesión oculta el pedido

**File:** `tests/generated/cerrar-sesion-oculta-el-pedido.spec.ts`

**Steps:**
  1. Agregar la cafetera de goteo al carrito
    - expect: El carrito muestra la cafetera
  2. Continuar con el pago e iniciar sesión con la cuenta de prueba
    - expect: Se abre la página de pago
  3. Pagar con la tarjeta aprobada
    - expect: La confirmación muestra la dirección de envío
  4. Cerrar sesión
    - expect: La cabecera ofrece iniciar sesión
  5. Volver a abrir la dirección del pedido
    - expect: Aparece Página no encontrada
    - expect: La dirección de envío no se muestra

### 2. Cantidades del carrito

**Seed:** `tests/seed.spec.ts`

#### 2.1. agregar dos veces el mismo producto suma las unidades

**File:** `tests/generated/agregar-dos-veces-suma-unidades.spec.ts`

**Steps:**
  1. Agregar las mancuernas al carrito
    - expect: La cantidad es 1
  2. Volver al producto y agregarlo otra vez
    - expect: Hay una sola fila de mancuernas con cantidad 2
    - expect: El total es $84.00

#### 2.2. la cantidad cero no se guarda

**File:** `tests/generated/cantidad-cero-no-se-guarda.spec.ts`

**Steps:**
  1. Agregar las mancuernas al carrito
    - expect: La cantidad es 1
  2. Escribir 0 en la cantidad y pulsar Actualizar
    - expect: El navegador marca el campo como no válido
  3. Recargar el carrito
    - expect: La cantidad sigue siendo 1

### 3. Navegación

**Seed:** `tests/seed.spec.ts`

#### 3.1. una búsqueda nueva quita los filtros anteriores

**File:** `tests/generated/busqueda-nueva-quita-filtros.spec.ts`

**Steps:**
  1. Filtrar por la categoría Hogar con precio máximo 30
    - expect: Solo aparece la lámpara de escritorio
  2. Buscar botella en la cabecera
    - expect: Aparece la botella térmica, que es de Deportes
    - expect: La categoría vuelve a Todas

#### 3.2. un producto inexistente permite volver al catálogo

**File:** `tests/generated/producto-inexistente.spec.ts`

**Steps:**
  1. Abrir la dirección de un producto que no existe
    - expect: Aparece Página no encontrada
  2. Pulsar Ver productos
    - expect: Se abre el catálogo completo
