# Carrera de Caballos

## Diseño reportado para 1.0

[#24](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/24) · [#35](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/35). Mínimo 1. La carrera es compartida, sin turnos personales. Retiro en cualquier momento; por debajo del mínimo se finaliza. El ingreso tardío requiere condiciones equitativas. Bloquearlo hasta acordar la regla o ensayarlo como simulación identificada. Definir cuántas rondas componen una partida y acordar victoria, apuestas y resultados con la ficha vigente. Al agotar mazo, reponer uno nuevo sin reiniciar la carrera por accidente. Persistir progreso, mazo, participantes y recompensas sin resorteo.

Ofrecer joker cuando cuatro cartas alcancen la columna x/3. Habilidades mediante carta adicional al mazo de 52. Integrar feedback y comprobar partida, liquidación y reinicio. Colaboran los tres, responsable individual por confirmar. Asignado en GitHub a CamiloBarreraUCNV.

**Pendiente de revisión.** Precisar qué mide x, redondeo, umbral y disparo único por hito, cantidad de cartas extra y reposición, además de mezcla, descartes y continuidad. No usar recargas por turno propio. Se conserva abajo el motor observado, que recicla descartes o reconstruye el mazo; el acceso común exige dos.

## Comportamiento observado y antecedentes

El detalle que sigue describe el prototipo inspeccionado o criterios anteriores. Ante diferencias, prevalece el diseño reportado arriba.


## 1. Identificador y nombre

`caballos` · Carrera de Caballos

## 2. Resumen y objetivo

Apuestas por palo y carrera de baraja

## 3. Estado de implementación y alcance

**Implementado** en el selector observado. Diseño vigente en el bloque superior.

## 4. Jugadores mínimos y máximos

Mínimo actual 2, máximo sin límite explícito. La comparación con el mínimo vigente figura arriba.

## 5. Preparación y configuración

Elegir caballo y apuesta por persona, entre 1 y 20 unidades o variante Al seco.

## 6. Componentes y recursos utilizados

Cuatro caballos por palo, baraja, seis vallas y meta en paso 7.

## 7. Secuencia de una ronda

Apostar, sacar cartas manual o automáticamente, avanzar palo, revelar obstáculos y liquidar al primer caballo en meta.

## 8. Acciones disponibles

Editar persona, caballo y apuesta, iniciar, sacar, alternar automático, cerrar valla, repetir o terminar.

## 9. Reglas y restricciones

Cruzar una valla con los cuatro caballos revela carta lateral y retrocede el caballo asociado. El valor de avance empieza en uno y aumenta por valla revelada.

## 10. Turnos y selección de participantes

Apuesta individual; la carrera es compartida, sin turno circular obligatorio de extracción.

## 11. Azar, probabilidades y distribución

Baraja mezclada. Los palos determinan movimientos y obstáculos.

## 12. Dificultades y variantes

Extracción manual o automática. Cuantía y Al seco son variantes de apuesta.

## 13. Jokers y habilidades aplicables

Sin jokers ni habilidades activas en este flujo. Véanse D-05 y D-06.

## 14. Condiciones de finalización

Primer caballo en meta o fin manual.

## 15. Ganadores, empates y resultados

Un caballo ganador. Varios apostadores pueden ganar o ninguno. Ganadores reparten el doble de la apuesta, perdedores reciben su consecuencia.

## 16. Pausa, abandono y reinicio

El [ciclo común](../README.md) ofrece pausa y fin confirmado, conserva mesa y limpia la sesión al terminar. Automático se inicializa apagado tras montar.

## 17. Persistencia y reanudación

Guarda borradores, apuestas, mazo, posiciones, vallas y resultado. Efectos y automático transitorios.

## 18. Casos límite y comportamientos inesperados

Vallas consecutivas, recarga durante valla y caballo sin apostadores. Revisar consecuencias de consumo.

## 19. Ejemplo concreto de partida

Ana apuesta a un palo y Bruno a otro. Si el caballo de Ana llega primero, el resumen clasifica las dos apuestas.

## 20. Criterios de aceptación observables

Verificar liquidación, vallas, meta, recarga y reinicio.

## 21. Diferencias entre implementación y diseño acordado

#24 pide simplificar apuesta y resumen y verificar resultados.

## 22. Decisiones pendientes

D-03, D-09 y D-10.

## 23. Mecánicas adicionales por evaluar

**Sin propuestas adicionales registradas.**

| ID | Mecánica propuesta | Objetivo | Descripción | Interacción con reglas existentes | Impacto en UX y balance | Dependencias | Versión candidata | Estado | Responsable de validación |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

## 24. Posibles extensiones futuras

Sin extensión específica registrada.

## 25. Fuentes

[CarreraCaballosGame.jsx](../../../src/components/CarreraCaballosGame.jsx) · [caballosData.js](../../../src/utils/caballosData.js) · [OtherGamesScreen.jsx](../../../src/components/OtherGamesScreen.jsx) · [GDD y acuerdos](../README.md) · [Decisiones](../decisiones.md).
