# Mesero · Otoño
Aplicación personal para Android 8 o posterior. Funciona sin conexión y sin sistema de facturación. El registro de firma o pago es manual. Las imágenes son referencias externas de platos similares y pueden variar. Los precios se transcribieron de las cartas Origen y Sublime. Confirma los valores y las alergias con el hotel.

## Compilar
Con JDK 17, Android SDK 35 (ANDROID_HOME), Build Tools 35, Python 3 y Pillow, ejecuta `python3 photos.py && bash build.sh`. Conserva la clave local fuera del repositorio para actualizar sin desinstalar. Actions genera una firma de prueba nueva en cada ejecución.

## Durante el turno

1. En Nueva elige habitación o contado, completa los datos, escoge una mesa libre (1–29) e indica si faltan cubiertos.
2. Busca por nombre o ingrediente. En Ver pedido puedes duplicar, quitar o anotar unidades. El reloj arranca al confirmar. Los borradores sin confirmar no se guardan.
3. Toca cada entrega y marca la firma o el pago antes de cerrar. El menú de tres puntos permite modificar notas o quitar unidades. Añadir una ronda invalida el pago anterior.
4. Carta permite marcar agotados hasta el cambio de fecha. En Turno ajusta los avisos y borra el resumen al terminar.

Los avisos dependen del permiso de Android y de sus políticas de batería. Tras reiniciar el teléfono vuelve a abrir la app. El historial de cierres conserva mesa, hora, modalidad y total. No uses datos de clientes sin autorización del hotel.

## Pruebas
El flujo de Actions ejecuta test.cjs en Chrome con Playwright Core y verifica la firma con apksigner. Las pruebas del navegador usan almacenamiento local en lugar de la interfaz Android.
