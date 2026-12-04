# Cuarto Rey

## Diseño reportado para 1.0

[#22](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/22) · [#35](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/35). Mínimo 2; orden por inscripción. Retiro permitido, con penalización reportada en conflicto con voluntariedad. Finaliza bajo mínimo, por agotamiento salvo excepción aprobada o al cuarto rey. Colaboran los tres, responsable individual por confirmar. Asignado en GitHub a CamiloBarreraUCNV.

| Carta | Regla reportada del 03/12 |
| --- | --- |
| A | Historia Encadenada. Empezar con una palabra. Cada persona repite la secuencia y agrega una palabra. Error o bloqueo: 2 sorbos. |
| 2 | Francotirador. Distribuir 3 sorbos entre una o varias personas. |
| 3 | Cinco Segundos. La persona a la izquierda propone categoría. Nombrar 3 elementos en 5 segundos. Fallo: 2 sorbos. |
| 4 | Estatua. Guardar el poder y quedarse inmóvil al usarlo. La última persona en imitar recibe 2 sorbos. |
| 5 | Cultura Chupística. Elegir tema y responder por turnos con un elemento nuevo en 5 segundos. Repetición o bloqueo: 2 sorbos. |
| 6 | Más Probable. Leer una frase y señalar simultáneamente. La persona más señalada recibe 2 sorbos. |
| 7 | PUM. Contar por turnos; sustituir múltiplos de siete y números que contienen 7 por PUM e invertir el sentido. Fallo: 2 sorbos. |
| 8 | Cómplice Secreto. Elegir persona y palabra secreta y hacer tres preguntas. Si la persona que sacó la carta dice la palabra, recibe 2 sorbos. Si no, recibe la consecuencia quien pregunta. Roles y conocimiento por aclarar. |
| 9 | Yo Nunca Nunca. Quienes sí realizaron la acción reciben 2 sorbos. |
| 10 | Dos Verdades y una Mentira. La mesa vota. Quienes fallen reciben 2 sorbos. Si nadie falla, los recibe quien sacó la carta. |
| J | Tararear. El primer acierto reparte 2 sorbos; tras 15 segundos sin acierto, los recibe quien tararea. |
| Q | Sin Nombres hasta la próxima reina. Se permite señalar o usar apodos. Infracción: 2 sorbos. |
| K | Los primeros tres reyes aportan a la copa central. El cuarto termina. Se reportó beber la copa al seco; sigue en conflicto con voluntariedad y queda excluido como exigencia del testing. |

Ofrecer joker con cada rey. La habilidad se incorpora mediante carta adicional a un mazo base de 52. Guardar reyes, turno, mazo, efectos y resultados al pausar o recargar. Mostrar reglas unificadas, variedad de feedback y desenlace.

**Pendiente de revisión.** Definir quién elige y quién conoce la palabra de Cómplice, ejemplo de tres preguntas, desempates, usos y acumulación de Estatua, duración y excepciones de Reina, orden del joker al cuarto rey y cantidad, adquisición y reposición de cartas extra. Resolver retiro y copa con el equipo. La alternativa voluntaria o simbólica es **propuesta para evaluación**. La tabla anterior reproduce el reporte de #22, no acredita su implementación ni la revisión de la fuente original de WhatsApp. Las reglas del motor y de la ficha anterior se conservan abajo como contraste.

## Comportamiento observado y antecedentes

El detalle que sigue describe el prototipo inspeccionado o criterios anteriores. Ante diferencias, prevalece el diseño reportado arriba.


## 1. Identificador y nombre

`cuarto-rey` · Cuarto Rey

## 2. Resumen y objetivo

Baraja y copa que cierra al cuarto rey

## 3. Estado de implementación y alcance

**Implementado** en el selector observado. Diseño vigente en el bloque superior.

## 4. Jugadores mínimos y máximos

Mínimo actual 2, máximo sin límite explícito. La comparación con el mínimo vigente figura arriba.

## 5. Preparación y configuración

Mesa, baraja virtual mezclada y copa vacía. La ficha cita variante física con baraja y vaso.

## 6. Componentes y recursos utilizados

Baraja de 52 cartas, cuatro palos, copa, CARD_RULES y modal de clímax.

## 7. Secuencia de una ronda

Sacar carta, resolver consigna y avanzar al cerrar. El cuarto rey conduce al desenlace.

## 8. Acciones disponibles

Revelar, cerrar, consultar reglas, reiniciar y terminar.

## 9. Reglas y restricciones

A Cascada, 2 Tú Tomas, 3 Yo Tomo, 4 Piso, 5 Cultura Chupística, 6 Hombres, 7 Cielo, 8 Compañero, 9 Yo Nunca Nunca, 10 Regla de la Casa, J Mujeres, Q Preguntón y K Copa según CARD_RULES. Varias reglas se ejecutan socialmente.

## 10. Turnos y selección de participantes

Orden circular. Cartas como 2 y 8 delegan selección en la mesa.

## 11. Azar, probabilidades y distribución

Fisher–Yates y extracción sin reemplazo. Inicialmente 4 de 52 son reyes.

## 12. Dificultades y variantes

Sin dificultad configurable. Variante física indicada como materiales alternativos.

## 13. Jokers y habilidades aplicables

Sin joker genérico operativo. #22 solicita incorporarlo sin alterar el conteo de reyes.

## 14. Condiciones de finalización

Cuarto rey o salida manual.

## 15. Ganadores, empates y resultados

Se identifica a quien extrae el cuarto rey; sin clasificación global.

## 16. Pausa, abandono y reinicio

El [ciclo común](../README.md) ofrece pausa y fin confirmado, conserva mesa y limpia la sesión al terminar. Se desmonta el visual. Clímax ofrece salida o reinicio según controles del juego.

## 17. Persistencia y reanudación

Serializa baraja, descartes, carta revelada, turno y clímax.

## 18. Casos límite y comportamientos inesperados

Diferencias entre ficha visible y carta. Revisar reapertura del clímax y conteo tras recarga.

## 19. Ejemplo concreto de partida

Ana revela tercer rey; Bruno revela cuarto y aparece identificado en el cierre.

## 20. Criterios de aceptación observables

Completar cuatro reyes, recargar con revelado abierto e iniciar nuevamente con 52 cartas y copa vacía.

## 21. Diferencias entre implementación y diseño acordado

Ficha asigna Cultura a 7, Rima a 9, Nunca Nunca a 10 y regla a J. CARD_RULES usa Cultura en 5, Cielo en 7, Nunca en 9, regla en 10 y Mujeres en J. Ficha dice un tercio y carta dice un chorro. #22 pide ratificar reglas y jokers.

## 22. Decisiones pendientes

D-03, D-05, D-08, D-09 y D-10.

## 23. Mecánicas adicionales por evaluar

| ID | Mecánica propuesta | Objetivo | Descripción | Interacción con reglas existentes | Impacto en UX y balance | Dependencias | Versión candidata | Estado | Responsable de validación |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CR-P01 | Joker en la baraja | Añadir efecto | Catálogo y activación pendientes | Preservar conteo de reyes | Mostrar efecto y expiración | D-05 y #18 | 1.0 | Propuesto para evaluación | Por confirmar |

## 24. Posibles extensiones futuras

Ampliar catálogo cuando se aprueben dinámicas por valor.

## 25. Fuentes

[CuartoReyGame.jsx](../../../src/components/CuartoReyGame.jsx) · [OtherGamesScreen.jsx](../../../src/components/OtherGamesScreen.jsx) · [cuartoReyDeck.js](../../../src/utils/cuartoReyDeck.js) · [catalogo_minijuegos.json](../../../data/catalogo_minijuegos.json) · [GDD y acuerdos](../README.md) · [Decisiones](../decisiones.md).
