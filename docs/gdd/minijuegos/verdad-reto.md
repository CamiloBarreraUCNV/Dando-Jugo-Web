# Verdad o Reto

## Estado respecto de 1.0

Diferido según [#36](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/36). La ficha conserva comportamiento histórico o diseño editorial sin compromiso de implementación. La evidencia y los criterios de abajo pertenecen a la ficha original.

## 1. Identificador y nombre

`verdad-reto` · Verdad o Reto

## 2. Resumen y objetivo

Elección de consigna por nivel

## 3. Estado de implementación y alcance

**Implementado** en el selector del árbol local. Objetivo actual: diferido.

## 4. Jugadores mínimos y máximos

Mínimo actual 2, máximo sin límite explícito. Requisito futuro por ratificar si se retoma.

## 5. Preparación y configuración

Elegir Clásico, Hot o Extremo en la preparación.

## 6. Componentes y recursos utilizados

Mazos por nivel y tipo, revelado, contador de verdades y Arrugue.

## 7. Secuencia de una ronda

Elegir Verdad, Reto o Azar. Revelar y marcar Cumplido o Arrugó. Resolver antes de avanzar.

## 8. Acciones disponibles

Elegir tipo y nivel, revelar, completar, resolver Arrugue o finalizar desde pausa.

## 9. Reglas y restricciones

Bloquea elección directa de Verdad tras dos al hilo según contador compartido. Azar puede devolver otra verdad. Declinar puede activar penitencia.

## 10. Turnos y selección de participantes

Orden circular; puede seleccionar objetivo al azar y preferir género opuesto según consigna.

## 11. Azar, probabilidades y distribución

Azar reparte aproximadamente 50/50 entre tipos. Se baraja y recicla por tipo y nivel.

## 12. Dificultades y variantes

Clásico, Hot (picante) y Extremo filtran contenido y afectan penitencia.

## 13. Jokers y habilidades aplicables

Sin jokers ni habilidades activas en este flujo. Véanse D-05 y D-06.

## 14. Condiciones de finalización

Fin manual sin límite de rondas.

## 15. Ganadores, empates y resultados

Sin ganador ni empate global.

## 16. Pausa, abandono y reinicio

El [ciclo común](../README.md) ofrece pausa y fin confirmado, conserva mesa y limpia la sesión al terminar. El modal de Arrugue forma parte del estado que debe sobrevivir a la pausa.

## 17. Persistencia y reanudación

Guarda nivel, cartas, turno, racha y Arrugue. El gestor singleton requiere verificar reinicio de mazos.

## 18. Casos límite y comportamientos inesperados

Azar puede eludir límite de verdades, y el contador no es por persona. Validar salida voluntaria.

## 19. Ejemplo concreto de partida

Ana elige Verdad Clásico y completa. Bruno elige Reto. Si marca Arrugó, resuelve antes de pasar el teléfono.

## 20. Criterios de aceptación observables

Verificar nivel, dos verdades, una resolución por turno, pase y recarga.

## 21. Diferencias entre implementación y diseño acordado

#24 pide llevar nivel a preparación; también existen controles en partida. #15 exige poder declinar sin presión.

## 22. Decisiones pendientes

D-03, D-07, D-08, D-09 y D-10.

## 23. Mecánicas adicionales por evaluar

**Sin propuestas adicionales registradas.**

| ID | Mecánica propuesta | Objetivo | Descripción | Interacción con reglas existentes | Impacto en UX y balance | Dependencias | Versión candidata | Estado | Responsable de validación |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

## 24. Posibles extensiones futuras

Las variantes globales personalizadas de Miro son posteriores.

## 25. Fuentes

[VerdadRetoGame.jsx](../../../src/components/VerdadRetoGame.jsx) · [verdadRetoData.js](../../../src/utils/verdadRetoData.js) · [GamePreparation.jsx](../../../src/components/GamePreparation.jsx) · [GDD y acuerdos](../README.md) · [Decisiones](../decisiones.md).
