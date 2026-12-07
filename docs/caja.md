# Apertura y cierre de caja

Funcionalidad **opcional por restaurante**. Si está apagada no aparece en ningún lado: ni en el menú, ni en Pedidos, ni en el cobro.

## Flujo del operador

1. **Activar** (dueño / `cash_register.manage`): *Finanzas → Métodos de pago → Apertura y cierre de caja → Activar*.
   - Base sugerida (lo que normalmente queda para dar cambio).
   - Cierre a ciegas: quien cierra cuenta sin ver el efectivo esperado; la diferencia solo la ve quien configura la caja.
   - Para apagarla hay que cerrar antes el turno abierto.
2. **Abrir caja** (*Finanzas → Caja*): un solo campo, "¿Con cuánto efectivo empiezas?", precargado con la base. Atajos de montos y nota opcional.
3. **Durante el turno**:
   - Ventas por método, efectivo esperado y pedidos sin cobrar, en vivo.
   - **Entrada / Salida** de efectivo con motivos rápidos (sencillo, pago a proveedor, retiro a caja fuerte...).
   - En *Pedidos* se ve el estado de la caja: "Caja abierta" o "Caja cerrada · Abrir".
   - **Cobrar exige caja abierta**: el diálogo de pago muestra "La caja está cerrada" con un botón para abrirla. Cada cobro guarda `cashSessionId`.
   - Con la caja activada, el botón "Pendiente → Pagado" del pedido abre el diálogo de cobro (si no, ese dinero no entraría al cuadre).
4. **Cerrar caja** (asistente de 3 pasos):
   1. *Antes de cerrar*: lista los pedidos sin cobrar (se puede cerrar igual). Si no hay, se salta.
   2. *Cuenta el efectivo*: escribir el total o contar billete por billete (COP).
   3. *Confirma*: cuadra / sobrante / faltante. Si no cuadra, la nota es obligatoria.
5. **Historial** (*Cierres anteriores*): cada cierre con quién abrió y cerró, ventas por método, arqueo, conteo por billetes, entradas y salidas.

## Cálculo

```
efectivo esperado = base + cobros en efectivo del turno + entradas − salidas
diferencia        = contado − esperado     (positiva = sobra, negativa = falta)
```

- Los cobros del turno son los `order.payments[]` con `cashSessionId` del turno. Un pago anulado desaparece del pedido, así que sale solo del cuadre.
- Efectivo = `methodType === 'efectivo'` (pagos viejos sin tipo: etiqueta "Efectivo").
- Los pedidos del turno se leen con `updatedAt >= openedAt` (cada cobro actualiza `updatedAt`).
- Al cerrar se guarda una **foto** (`summary`): si después anulan un pago, el cierre conserva lo que se contó.

Lógica pura y tests: `src/features/cash-register/helpers/cash-register.helpers.ts`, `src/__tests__/cash-register/`.

## Datos (Firestore)

| Ruta | Qué es |
| --- | --- |
| `restaurants/{id}.cashRegister` | `{ isActive, defaultOpeningCash?, blindClose? }` |
| `restaurants/{id}/cashSessions/{sessionId}` | Turno (`CashSession`): apertura, movimientos, cierre y `summary`. Cerrado = inmutable. |
| `restaurants/{id}/cashRegister/state` | Candado `{ openSessionId }`: abrir y cerrar son transacciones que lo leen y escriben, así dos tablets no abren dos cajas. |

Índice compuesto: `cashSessions (status ASC, closedAt DESC)` para el historial (`firestore.indexes.json`).

## Permisos

| Permiso | Para |
| --- | --- |
| `cash_register.view` | Ver la caja y el historial |
| `cash_register.operate` | Abrir, entradas/salidas y cerrar |
| `cash_register.manage` | Activar/configurar; siempre ve el esperado y las diferencias |

La plantilla **Cajero** incluye `view` y `operate`.

> **Al desplegar:** los planes guardan su lista de permisos, así que hay que agregar los permisos de *Caja* a los planes que deban tenerla (Admin → Planes → guardar, eso sincroniza los usuarios). Los restaurantes sin plan ya los tienen. Desplegar también `firestore.rules` y `firestore.indexes.json`.

## Pendiente / ideas

- Imprimir el cierre (reporte Z) en la térmica con QZ Tray.
- Varias cajas por restaurante (una por punto de cobro).
- Reabrir un cierre para corregirlo (con auditoría).
