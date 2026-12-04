# A la Carta

## Estado respecto de 1.0

Diferido según [#36](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/36). La ficha conserva comportamiento histórico o diseño editorial sin compromiso de implementación. Sus categorías pueden alimentar Ruleta. El acceso independiente queda fuera del lanzamiento. La evidencia y los criterios de abajo pertenecen a la ficha original.

## 1. Identificador y nombre

`a-la-carta` · A la Carta

## 2. Resumen y objetivo

Elección directa o aleatoria de mazo

## 3. Estado de implementación y alcance

**Implementado** en el selector del árbol local. Objetivo actual: diferido.

## 4. Jugadores mínimos y máximos

Mínimo actual 2, máximo sin límite explícito. Requisito futuro por ratificar si se retoma.

## 5. Preparación y configuración

Configurar intensidad, elegir tipo o Al Azar.

## 6. Componentes y recursos utilizados

FreePlaySelector, CategoryDeckView y mazos compartidos.

## 7. Secuencia de una ronda

Elegir categoría, sacar carta, resolver o pasar, avanzar. Cambiar de categoría desde el mazo.

## 8. Acciones disponibles

Elegir Trivia, Mímica, Cultura Chupística, Nunca Nunca, ¿Quién es más probable?, Versus, Retos Grupales, Jugo o Al Azar. Sacar y resolver.

## 9. Reglas y restricciones

Seleccionar y extraer son acciones distintas. Mímica y Cultura tienen resolución propia de carta, y Versus es duelo dentro de la mesa.

## 10. Turnos y selección de participantes

Turno circular. Objetivo adicional según texto y selección compartida.

## 11. Azar, probabilidades y distribución

Al Azar elige tipo y después carta. Cada mazo se baraja y recicla.

## 12. Dificultades y variantes

Cuatro intensidades de cantidades y elección de categoría.

## 13. Jokers y habilidades aplicables

Sin jokers ni habilidades activas en este flujo. Véanse D-05 y D-06.

## 14. Condiciones de finalización

Fin manual confirmado.

## 15. Ganadores, empates y resultados

Resultado local de cada dinámica, sin ganador global.

## 16. Pausa, abandono y reinicio

El [ciclo común](../README.md) ofrece pausa y fin confirmado, conserva mesa y limpia la sesión al terminar. Volver a partida conserva turno según el ciclo compartido.

## 17. Persistencia y reanudación

Persisten categoría, carta, turno y mazos.

## 18. Casos límite y comportamientos inesperados

Cambiar categoría sin consumir carta. Recuperación ante tipo vacío o Al Azar sin elegibles.

## 19. Ejemplo concreto de partida

Ana elige Mímica, saca carta y actúa. Bruno cambia a Trivia antes de extraer.

## 20. Criterios de aceptación observables

Confirmar cambio sin gasto, dos vueltas y recuperación de categoría y carta.

## 21. Diferencias entre implementación y diseño acordado

Agrupar con Ruleta sigue condicionado a aprobación en #7. #21 pide reglas de selección y extracción.

## 22. Decisiones pendientes

D-03, D-04, D-07, D-09, D-10 y D-11.

## 23. Mecánicas adicionales por evaluar

**Sin propuestas adicionales registradas.**

| ID | Mecánica propuesta | Objetivo | Descripción | Interacción con reglas existentes | Impacto en UX y balance | Dependencias | Versión candidata | Estado | Responsable de validación |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

## 24. Posibles extensiones futuras

Preguntas personales y Charada figuran a medio plazo.

## 25. Fuentes

[FreePlaySelector.jsx](../../../src/components/FreePlaySelector.jsx) · [CategoryDeckView.jsx](../../../src/components/CategoryDeckView.jsx) · [CardModal.jsx](../../../src/components/CardModal.jsx) · [deckManager.js](../../../src/utils/deckManager.js) · [App.jsx](../../../src/App.jsx) · [GDD y acuerdos](../README.md) · [Decisiones](../decisiones.md).
