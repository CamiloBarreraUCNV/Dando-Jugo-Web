# Ruleta

## Diseño reportado para 1.0

[#21](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/21) · [#20](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/20) · [#35](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/35). Mínimo 2. Orden por inscripción, retiro permitido, cierre bajo mínimo. Hacer visibles las categorías y minijuegos en la ruleta, con prioridad al turno, la consigna y la acción. La persona en turno puede elegir **Pasar antes de girar**: avanza una vez sin animación ni carta. Si gira, resuelve una carta elegible; guardar el identificador del reto y evitar repetirlo durante la partida. Cambiar de juego o reiniciar limpia el historial de partida. Recargar lo conserva.

Configurar cantidad de rondas. Ofrecer un joker entre tres en hitos x/3; una salida de baja probabilidad ofrece una habilidad entre tres. Aplicar feedback y efectos sin alterar el sorteo. Verificar partida, resultados parciales, recarga, reinicio y cambio de juego.

**Pendiente de revisión.** Definir ronda/vuelta, contadores al pasar o retirarse, unidades, umbral, redondeo, cantidad de ofertas, porcentaje de habilidad, compatibilidad y agotamiento por categoría o mazo global. A la Carta aporta categorías potenciales y carece de acceso objetivo independiente. Colaboran los tres, responsable individual por confirmar. El Pasar de la carta y el reciclaje descritos abajo corresponden al código anterior a esta especificación.

## Comportamiento observado y antecedentes

El detalle que sigue describe el prototipo inspeccionado o criterios anteriores. Ante diferencias, prevalece el diseño reportado arriba.


## 1. Identificador y nombre

`ruleta` · Ruleta

## 2. Resumen y objetivo

Sortea categoría y entrega carta

## 3. Estado de implementación y alcance

**Implementado** en el selector observado. Diseño vigente en el bloque superior.

## 4. Jugadores mínimos y máximos

Mínimo actual 2, máximo sin límite explícito. La comparación con el mínimo vigente figura arriba.

## 5. Preparación y configuración

Configurar intensidad y preparar mesa.

## 6. Componentes y recursos utilizados

Slot de cuatro categorías, DeckManager, CardModal y Ruleta del Jugoso.

## 7. Secuencia de una ronda

Girar, revelar carta, resolver o pasar y entregar teléfono. Una rama de penitencia retiene el turno hasta cerrar.

## 8. Acciones disponibles

Girar, responder, usar cronómetro según carta, completar, pasar y abrir penitencia.

## 9. Reglas y restricciones

Pasar cierra la carta. Hay una acción separada para penitencia. El tipo de carta determina controles.

## 10. Turnos y selección de participantes

Orden circular. detectTargetPlayer elige otro jugador ante ciertas frases; algunas prefieren género distinto.

## 11. Azar, probabilidades y distribución

Cuatro categorías equiprobables: Trivia, Minijuego, Jugo y Reto. Mazo barajado con descarte reciclable; la probabilidad de cada carta depende del mazo.

## 12. Dificultades y variantes

Vasito, Caja, Chimbombo y Camión cambian cantidades. La selección de trivia no equivale a un selector de dificultad.

## 13. Jokers y habilidades aplicables

Sin jokers ni habilidades activas en este flujo. Véanse D-05 y D-06.

## 14. Condiciones de finalización

Fin manual confirmado.

## 15. Ganadores, empates y resultados

Resultado por carta o penitencia, sin ganador global.

## 16. Pausa, abandono y reinicio

El [ciclo común](../README.md) ofrece pausa y fin confirmado, conserva mesa y limpia la sesión al terminar. Cancela giro activo al pausar.

## 17. Persistencia y reanudación

Serializa turno, mazo, carta y estado de resolución.

## 18. Casos límite y comportamientos inesperados

Agotamiento, toque doble y salida durante giro. Los callbacks tardíos llevan ID de sesión.

## 19. Ejemplo concreto de partida

Ana gira y obtiene Trivia. Cierra al responder y Bruno recibe el turno.

## 20. Criterios de aceptación observables

Completar dos vueltas, pasar una vez, recargar carta y salir a mitad de giro sin cambio de mazo ni turno.

## 21. Diferencias entre implementación y diseño acordado

Miro prioriza esta modalidad. #21 pide decidir presentación de slot y unificar cierre.

## 22. Decisiones pendientes

D-03, D-04, D-07, D-09, D-10 y D-11.

## 23. Mecánicas adicionales por evaluar

| ID | Mecánica propuesta | Objetivo | Descripción | Interacción con reglas existentes | Impacto en UX y balance | Dependencias | Versión candidata | Estado | Responsable de validación |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| RUL-P01 | Ruleta interna | Variar resolución | Modificador para la carta activa | Debe coexistir con jokers | Aumenta decisiones y requiere consentimiento | D-05 y D-09 | Posterior a 1.0 | Propuesto para evaluación | Por confirmar |

## 24. Posibles extensiones futuras

Ruleta interna y Bonus Time figuran a medio plazo.

## 25. Fuentes

[Roulette.jsx](../../../src/components/Roulette.jsx) · [CardModal.jsx](../../../src/components/CardModal.jsx) · [PenaltyWheelModal.jsx](../../../src/components/PenaltyWheelModal.jsx) · [deckManager.js](../../../src/utils/deckManager.js) · [App.jsx](../../../src/App.jsx) · [GDD y acuerdos](../README.md) · [Decisiones](../decisiones.md).
