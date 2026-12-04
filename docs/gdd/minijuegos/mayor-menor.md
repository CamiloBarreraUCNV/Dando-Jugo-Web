# Mayor o Menor

## Estado respecto de 1.0

Diferido según [#36](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/36). La ficha conserva comportamiento histórico o diseño editorial sin compromiso de implementación. La evidencia y los criterios de abajo pertenecen a la ficha original.

## 1. Identificador y nombre

`mayor-menor` · Mayor o Menor

## 2. Resumen y objetivo

Predicción de rango y pozo

## 3. Estado de implementación y alcance

**Implementado** en el selector del árbol local. Objetivo actual: diferido.

## 4. Jugadores mínimos y máximos

Mínimo actual 2, máximo sin límite explícito. Requisito futuro por ratificar si se retoma.

## 5. Preparación y configuración

Mostrar carta inicial. Pozo empieza en uno.

## 6. Componentes y recursos utilizados

Baraja inglesa, pozo, historial y modal de carta gemela.

## 7. Secuencia de una ronda

Predecir Mayor, Menor o Mismo, revelar y resolver. Acierto aumenta pozo; fallo pasa turno; plantarse transfiere pozo.

## 8. Acciones disponibles

Predecir, plantarse después de acertar, consultar reglas, reiniciar o terminar.

## 9. Reglas y restricciones

As=1 y Rey=13. Acierto asigna recompensa por riesgo y +1 al pozo. Fallo reinicia pozo y pasa turno. Igual sin predecir duplica la consecuencia.

## 10. Turnos y selección de participantes

Misma persona al acertar. Orden circular al fallar o plantarse.

## 11. Azar, probabilidades y distribución

Probabilidades teóricas sobre 51 cartas: mayor 4×(13−rango), menor 4×(rango−1), mismo 3. Mazo restante puede diferir; recicla descartes.

## 12. Dificultades y variantes

Riesgo por rango, sin ajuste de dificultad. Mismo acierto da ocho unidades.

## 13. Jokers y habilidades aplicables

Sin jokers ni habilidades activas en este flujo. Véanse D-05 y D-06.

## 14. Condiciones de finalización

Salida manual, sin número fijo de cartas.

## 15. Ganadores, empates y resultados

Resultado por predicción sin ganador global. Igual de rango tiene resolución según opción elegida.

## 16. Pausa, abandono y reinicio

El [ciclo común](../README.md) ofrece pausa y fin confirmado, conserva mesa y limpia la sesión al terminar. La animación transitoria se cancela al desmontar.

## 17. Persistencia y reanudación

Guarda mazo, descartes, carta, historial, pozo, racha, turno y estado de gemela.

## 18. Casos límite y comportamientos inesperados

As y Rey dan una dirección de probabilidad teórica cero. Ayuda dice 52 y motor usa 51. Probar borde de reciclaje.

## 19. Ejemplo concreto de partida

Ana ve un 7, predice Mayor y sale 10. El pozo llega a 2. Al plantarse, Bruno recibe el pozo y el 10.

## 20. Criterios de aceptación observables

Probar extremos, gemela, fallo, bloqueo inicial de Plantarse, transferencia y reinicio.

## 21. Diferencias entre implementación y diseño acordado

Catálogo histórico aumenta cantidades cada diez cartas. Motor usa riesgo y aciertos. #24 pide aclarar reglas.

## 22. Decisiones pendientes

D-03, D-08, D-09 y D-10.

## 23. Mecánicas adicionales por evaluar

**Sin propuestas adicionales registradas.**

| ID | Mecánica propuesta | Objetivo | Descripción | Interacción con reglas existentes | Impacto en UX y balance | Dependencias | Versión candidata | Estado | Responsable de validación |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

## 24. Posibles extensiones futuras

Sin extensión específica registrada.

## 25. Fuentes

[JuegoApuestasGame.jsx](../../../src/components/JuegoApuestasGame.jsx) · [apuestasData.js](../../../src/utils/apuestasData.js) · [OtherGamesScreen.jsx](../../../src/components/OtherGamesScreen.jsx) · [catalogo_minijuegos.json](../../../data/catalogo_minijuegos.json) · [GDD y acuerdos](../README.md) · [Decisiones](../decisiones.md).
