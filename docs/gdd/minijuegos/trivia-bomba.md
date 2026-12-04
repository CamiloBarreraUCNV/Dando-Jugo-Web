# Trivia Bomba

## Diseño reportado para 1.0

[#23](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/23) · [#35](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/35). Kamilo es responsable confirmado y asignado en GitHub. Mínimo reportado 1; el modo individual y el caso de cero vivos requieren diseño. En multijugador, el turno sigue la inscripción y omite eliminados. La explosión elimina a la persona activa. Cuando quede una, mostrar ganador y estadísticas por definir. Al cambiar de persona, mostrar su tarjeta y detener el tiempo hasta que confirme estar lista. En respuesta activa no se ofrece pausa manual libre. Pausar por traspaso o recuperación es distinto de habilitar pausa libre.

Recargar vuelve al menú con sesión y tiempo guardados y mecha detenida. Continuar sin duplicar preguntas, tiempo sorteado ni recompensas. Jokers propios en hitos de tiempo x/4; habilitar habilidad tras X turnos/respuestas sin error y ofrecerla antes de jugar si está disponible. Efectos visuales y sonoros preservan pregunta, turno y señales de tiempo.

**Pendiente de revisión.** Modo individual, cero vivos, estadísticas, visibilidad de la mecha, unidades y detenciones de x/4, umbrales de racha, ventana y efectos. Se reportó que no se permite el retiro individual; debe decidirse cómo manejar un abandono conservando la salida de sesión. La explosión sin eliminación y el reloj descritos abajo reflejan el código observado, no la regla objetivo.

## Comportamiento observado y antecedentes

El detalle que sigue describe el prototipo inspeccionado o criterios anteriores. Ante diferencias, prevalece el diseño reportado arriba.


## 1. Identificador y nombre

`trivia-bomba` · Trivia Bomba

## 2. Resumen y objetivo

Preguntas con reloj secreto

## 3. Estado de implementación y alcance

**Implementado** en el selector observado. Diseño vigente en el bloque superior.

## 4. Jugadores mínimos y máximos

Mínimo actual 2, máximo sin límite explícito. La comparación con el mínimo vigente figura arriba.

## 5. Preparación y configuración

Preparar mesa y confirmar que la persona está lista para iniciar el reloj.

## 6. Componentes y recursos utilizados

Banco de trivia, TriviaBombaManager, mecha, sonido y contador de pozo.

## 7. Secuencia de una ronda

Comenzar, confirmar, responder. Fallar mantiene persona y muestra otra pregunta. Acertar suma al pozo y exige traspaso. Explosión cierra la ronda.

## 8. Acciones disponibles

Empezar, confirmar traspaso, responder, reanudar tras interrupción, repetir o terminar.

## 9. Reglas y restricciones

Pozo base 2 y +1 por acierto. Pregunta y opciones se ocultan cuando espera confirmación o está en pausa de reloj. Feedback y espera mínima al responder.

## 10. Turnos y selección de participantes

Acierto avanza circularmente; fallo mantiene el turno. Explosión no elimina del orden actual.

## 11. Azar, probabilidades y distribución

45 a 80 segundos enteros equiprobables. La mecha comunica tensión. Preguntas barajadas y reciclables.

## 12. Dificultades y variantes

Sin selector de dificultad; las preguntas tienen temas.

## 13. Jokers y habilidades aplicables

Sin jokers ni habilidades activas en este flujo. Véanse D-05 y D-06.

## 14. Condiciones de finalización

Explosión cierra ronda. Otra ronda o salida manual. Objetivo 1.0: un superviviente.

## 15. Ganadores, empates y resultados

La pantalla identifica a quien tiene la bomba al explotar y el pozo. Sin ganador por supervivencia actual.

## 16. Pausa, abandono y reinicio

El [ciclo común](../README.md) ofrece pausa y fin confirmado, conserva mesa y limpia la sesión al terminar. Al retomar o recibir el teléfono puede requerir confirmación específica.

## 17. Persistencia y reanudación

Guarda preguntas, índice, pozo, tiempo, preparación y traspaso.

## 18. Casos límite y comportamientos inesperados

Explosión cerca de una respuesta, traspaso demorado y recarga en transición. Validar reloj secreto.

## 19. Ejemplo concreto de partida

Ana acierta y el pozo sube de 2 a 3. Bruno confirma, falla y sigue en turno hasta acertar o recibir explosión.

## 20. Criterios de aceptación observables

Verificar acierto, fallo, traspaso, recarga y reloj. En 1.0, saltar eliminados y declarar al último activo.

## 21. Diferencias entre implementación y diseño acordado

Catálogo histórico dice 1–2 minutos y consecuencia por preguntas respondidas. Motor usa 45–80 y pozo base más aciertos. Miro y #23 piden supervivencia.

## 22. Decisiones pendientes

D-03, D-08, D-09 y D-10.

## 23. Mecánicas adicionales por evaluar

| ID | Mecánica propuesta | Objetivo | Descripción | Interacción con reglas existentes | Impacto en UX y balance | Dependencias | Versión candidata | Estado | Responsable de validación |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TB-P01 | Eliminación | Cerrar con superviviente | Excluir del orden tras explosión | Afecta traspaso y nueva ronda | Resultado claro y duración variable | D-08 y #23 | 1.0 | Acordado y pendiente de implementación; detalles abiertos | Por confirmar |

## 24. Posibles extensiones futuras

Concurso conectado es una iniciativa independiente posterior.

## 25. Fuentes

[TriviaBombaGame.jsx](../../../src/components/TriviaBombaGame.jsx) · [triviaBombaData.js](../../../src/utils/triviaBombaData.js) · [trivia.json](../../../src/data/trivia.json) · [catalogo_minijuegos.json](../../../data/catalogo_minijuegos.json) · [GDD y acuerdos](../README.md) · [Decisiones](../decisiones.md).
