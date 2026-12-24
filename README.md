# NEXO LIFE PRO · v0.6

Juego web 3D (Ciudad Aurora) en HTML, CSS y JavaScript.

## Ejecutar
1. Instalar Node.js 18+.
2. `npm install` y `npm start`.
3. Abrir http://localhost:8080

## Nuevo en v0.5
Guardado automático en el navegador (cada 3 s y al salir): posición, dinero, camiseta y ropa. Botón "Guardar partida" en el teléfono.

## Falta
Registro e inicio de sesión, base de datos (Supabase/PostgreSQL), validación en servidor y publicación online.
El guardado actual NO pasa de un dispositivo a otro y el jugador puede modificarlo.

## Pruebas
Sintaxis de `index.html` y `server.js`; guardar/recuperar, datos dañados y límites (con objetos simulados).
No probado en un teléfono real ni con el servidor en marcha.

## v0.6: Mambo Coin ($MAMBO)
- La moneda del juego ahora se llama MAMBO. Son puntos de prueba: **no tienen valor real**.
- `contracts/Mambo.sol`: token BEP-20 de 1.000 millones, sin compilar ni desplegar. Probar primero en BSC Testnet (Remix + MetaMask).
- USDT BEP-20 (BSC): `0x55d398326f99059fF775485246999027B3197955` (referencia; el juego aún no lo usa).

## Antes de usar dinero real
Cuentas, saldo controlado solo por el servidor, verificación de depósitos en la cadena, auditoría y revisión legal.
Nunca guardar claves privadas ni frases semilla en el código.
