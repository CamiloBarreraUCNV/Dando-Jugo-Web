# Evaluación de DJ-01 al 03/12/2026

[#1](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/1) continúa abierto. Conservar como antecedente la evaluación de 0.1 al final de esta ficha. Esta consolidación entrega versión de trabajo 0.2. La revisión de Diego, Kamilo y Sebastián y la incorporación al historial de Git están pendientes.

| Criterio | Estado | Evidencia y pendiente |
| --- | --- | --- |
| Diseño y catálogo vigentes en Markdown y Word | Documentado | Cuatro juegos, mínimos reportados, fichas, sistemas, diferidos y trazabilidad. Verificación funcional pendiente. |
| Visión, preguntas y tercer pilar | Pendiente | La reunión preservó preguntas abiertas de producto. Revisar el 17/12. |
| Reglas, finales, turnos, pausas y persistencia | Parcial | Reporte integrado. Resolver ronda, retiro, fórmulas, ambigüedades de cartas, modo individual, reposición y recuperación. |
| Jokers, habilidades y distribución | Parcial | Integraciones por juego y conflictos registrados. Inventario nominal Alpha 0.8 integrado. Fuente de cinco jokers de Kamilo y balance por aprobar. |
| Voluntariedad | Parcial | Reporte y recomendaciones distinguidos. Copa y penalización por retiro abiertas. |
| Responsables y fecha por pendiente | Parcial | Kamilo confirmado para Trivia; asignaciones GitHub registradas. Revisión general agendada el 17/12, responsables individuales y fechas específicas por confirmar. |
| Futuras versiones | Documentado | Miro conserva horizontes previos; #36 separa diez fichas del lanzamiento. |
| Regresión, prueba y aprobación | Pendiente | Guía del 05/12 preparada; sin resultados ni revisión humana. |

| Integrante | Fecha | Observaciones | Aprobación |
| --- | --- | --- | --- |
| Diego | Por confirmar | | Pendiente |
| Kamilo (Camilo) | Por confirmar | | Pendiente |
| Sebastián Zapata | Por confirmar | | Pendiente |

**Veredicto: mantener abierto.** Cerrar definiciones y fuentes, registrar responsables por pendiente, versionar por el proceso del equipo y obtener revisión explícita. Mantener las evidencias de producto y salida en #33 y #34.

## Antecedente de evaluación 0.1

Los criterios y conclusiones que siguen pertenecen a la evaluación previa y se conservan como referencia histórica.


[Issue #1](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/1) · [GDD 0.1 y fichas](README.md) · [Decisiones](decisiones.md)

Corte documental del 2 de diciembre de 2026 sobre `develop-dieguito` y su árbol local. **Cumple** indica evidencia suficiente para la fila evaluada, **parcial** evidencia con brecha, **pendiente** condición por completar y **no verificable** evidencia insuficiente. La cobertura documental puede cumplir mientras la decisión o validación de producto sigue pendiente.

## Cobertura documental

| Requisito | Sección o archivo | Evidencia | Estado | Brecha | Acción | Responsable confirmado o propuesto |
| --- | --- | --- | --- | --- | --- | --- |
| Visión y público adulto | GDD §§2 y 9 | Miro, Visión; aviso 18+ | cumple | Revisión humana pendiente | Ratificar redacción | Diego, confirmado para el GDD |
| Tercer pilar | GDD §2 y D-01 | Tercera línea vacía en Miro | cumple | Se documentó como decisión abierta | Resolver D-01 | Diego, propuesto para coordinar; asignación por confirmar |
| Grupos 3+ y requisitos por juego | GDD §§4–5 y fichas §4 | Miro 3+; selector 2+; catálogo histórico | cumple | Mínimos, máximos o excepciones por aprobar | Resolver D-03 | Diego, propuesto para coordinar; asignación por confirmar |
| Catálogo existente | GDD §5 y fichas | Siete rutas, catálogo histórico y Werejuice | cumple | Ratificación de alcance independiente pendiente | Resolver D-04 | Diego, propuesto para coordinar; asignación por confirmar |
| Reglas y finales | Fichas §§7–15, 18–21 | Managers, paneles e issues #21–24 | cumple | Entradas editoriales incompletas y contradicciones explícitas | Ratificar fichas y completar reglas de catálogo aprobado | Diego, propuesto para coordinar; asignación por confirmar |
| Turnos, pausas y persistencia | GDD §§4, 6 y 7; fichas §§10, 16 y 17 | App, reductor, serialización y timers | cumple | Persistencia de estados transitorios por verificar | Ejecutar matriz por juego | Diego, propuesto para coordinar; asignación por confirmar |
| Definiciones de jokers, habilidades y distribución | GDD §7 y D-05 a D-07 | Miro corto plazo y #18–20 | parcial | Hay especificación de decisiones necesarias y propuestas, falta regla aprobada | Acordar catálogo, efectos, desbloqueo y datos antes de programar | Diego, propuesto para coordinar; asignación por confirmar |
| GDD 0.1 versionado | GDD §1 y archivos en docs/gdd | Cabecera 0.1, rama, base e historial | parcial | Versión documental guardada en árbol local; incorporación al historial Git pendiente | Incorporar al repositorio mediante el proceso del equipo cuando se autorice | Diego, confirmado para el GDD |
| Medio y largo plazo registrados | GDD §10 | Columnas de Alcance de Miro | cumple | Horizontes sin fechas comprometidas | Ratificar lectura y mantener trazabilidad | Diego, propuesto para coordinar; asignación por confirmar |

## Resolución de decisiones

| Requisito | Sección o archivo | Evidencia | Estado | Brecha | Acción | Responsable confirmado o propuesto |
| --- | --- | --- | --- | --- | --- | --- |
| Visión, particularidad 18+ y pilares | D-01 y D-09 | Dos pilares explícitos y público adulto | parcial | Tercer pilar y textos finales abiertos | Aprobar pilar, tono y alcance | Diego, propuesto para coordinar; asignación por confirmar |
| 3+ y excepciones | D-03 | Miro define enfoque 3+ | parcial | El umbral exacto por juego requiere acuerdo | Votar mínimos, máximos y retiro | Diego, propuesto para coordinar; asignación por confirmar |
| Reglas, finales, turnos, pausa y persistencia | D-08 y D-10 | Miro, #10–12 y #21–24 | parcial | Faltan reglas de cartas, salida, reloj y final por juego | Aprobar contrato por ficha | Diego, propuesto para coordinar; asignación por confirmar |
| Jokers antes de programarlos | D-05 | Corto plazo y #18/#22 | pendiente | Efectos, duración, objetivos y conflictos abiertos | Aprobar catálogo y reglas | Diego, propuesto para coordinar; asignación por confirmar |
| Habilidades antes de programarlas | D-06 | Corto plazo y #19 | pendiente | Desbloqueo, usos y reinicio abiertos | Aprobar condiciones y persistencia | Diego, propuesto para coordinar; asignación por confirmar |
| Distribución antes de programarla | D-07 | Corto plazo y #20 | pendiente | Datos, elegibilidad, repeticiones, consentimiento y borrado | Acordar política voluntaria | Diego, propuesto para coordinar; asignación por confirmar |
| Responsable y resolución o fecha por decisión | Registro de decisiones | Diego asignado al GDD y DJ-01; próxima revisión general en Miro | pendiente | No hay asignación ni resolución o fecha individual por decisión | Confirmar por escrito cada fila | Por confirmar |
| Revisión de Diego, Kamilo y Sebastián | Tabla de revisión | DJ-01 y Miro | pendiente | Aprobaciones individuales sin evidencia | Registrar fecha, observaciones y aprobación | Los tres, exigidos por DJ-01 |

## Cumplimiento del producto

| Requisito | Sección o archivo | Evidencia | Estado | Brecha | Acción | Responsable confirmado o propuesto |
| --- | --- | --- | --- | --- | --- | --- |
| Aviso adulto y participación | GDD §§6 y 9 | AgeWarning, CardModal y Arrugue | parcial | Declaración y texto de voluntariedad presentes; faltan salida visible del aviso y reglas uniformes | Probar aviso y reconciliar consecuencias | Diego, propuesto para coordinar; asignación por confirmar |
| Mesa 3+ y requisitos específicos | GDD §4 y fichas §4 | PlayerSetup acepta dos; selector anuncia 2+ | parcial | Diferencia con criterio general | Ajustar tras decidir excepciones | Diego, propuesto para coordinar; asignación por confirmar |
| Catálogo, reglas y finales | GDD §5 y fichas | Siete rutas; Cuarto Rey y Trivia Bomba muestran diferencias | parcial | Final por superviviente y reglas aprobadas pendientes | Ratificar y comparar mediante partidas completas | Diego, propuesto para coordinar; asignación por confirmar |
| Turnos y pausas | GDD §§6–7 | Reducer, sessionId y pausa en App | parcial | La pausa desmonta juegos y hay transiciones que requieren prueba | Ejecutar interrupciones y verificar turnos | Diego, propuesto para coordinar; asignación por confirmar |
| Persistencia, recuperación y cambio | GDD §7 y fichas §17 | sessionStorage.js, saveGameSessionSlice y fallback | parcial | Recarga, almacenamiento bloqueado y cambio de juego sin prueba funcional en esta revisión | Verificar #12/#13 y cada estado | Kamilo y Sebastián, propuestos en #12 |
| Jokers | D-05 | No hay motor de jokers enlazado en flujos activos | pendiente | Falta catálogo y lógica | Resolver dependencias de #18/#22 | Kamilo y Sebastián con Diego, propuestos en #18 |
| Habilidades | D-06 | Werejuice solo editorial | pendiente | Falta sistema de habilidades operativo | Resolver #19 | Los tres, propuestos en #19 |
| Distribución de desafíos | D-07 | Turnos y heurísticas de objetivo; mazos y descarte | parcial | Sin política individual aprobada ni historial asociado | Resolver #20 | Kamilo y Sebastián, propuestos en #20 |
| Regresión en ejecución de partidas | GDD §3; #33 | Inspección estática y verificación de compilación informada aquí | no verificable | Falta evidencia de partidas en dispositivos, con recarga y accesibilidad | Ejecutar pruebas y adjuntar resultados | Diego, propuesto para coordinar; asignación por confirmar |

## Revalidación de auditorías históricas

| Hallazgo histórico | Evidencia actual | Verificación pendiente |
| --- | --- | --- |
| Sale carta al menú tras abandonar giro | `4d354929`, `Roulette` y `App.handleSpinEnd` cancelan o invalidan por sesión, y el reductor protege transiciones | Interrumpir, reiniciar y cambiar de juego durante giro sin carta, gasto ni avance |
| Penalización se bloquea o muestra estado anterior | `06f31e9` corrige estado neutral de apertura. El modal actual mantiene controles, estado de resultado y temporizadores propios | Abrir, cerrar y reabrir repetidamente durante giro y resultado |
| Recargar vuelve al primer turno | `cbb7a657` introduce mesa y sesión versionadas. Hay slices por juego y recuperación de incompatibilidad | Recargar en cada fase de juego y comprobar carta, mazo, turno y reloj |
| Falta protección de mazos vacíos y de almacenamiento | `6531c43c` incorpora modo en memoria y `EmptyDeckModal`. `DeckManager` ofrece reciclaje y reset por categoría | Simular almacenamiento bloqueado, JSON inválido y mazo agotado |
| Falta ciclo explícito | `3e5b49d7` introduce el reductor. El árbol local añade pausa y fin común | Toques repetidos, navegación atrás, cambio de modalidad y limpieza al reiniciar |
| Carta larga y foco detrás de diálogos | El árbol local incorpora `ModalLayer` con diálogo nativo y retorno de foco en los diálogos que lo usan; convive con modales propios de juego | Carta larga a 320/360/390 px, teclado, lector de pantalla, zoom y áreas seguras |
| Tema claro y partidas completas pendientes | Preferencia de tema y estilos adaptativos presentes | Probar contraste y legibilidad por pantalla, cinco juegos completos, Android e iOS físicos |

Se contrastaron `e2174540` y `06f31e9` mediante Git y se revisó el estado de los módulos en el árbol de trabajo actual. Las pruebas históricas de Ruleta y Mímica citadas en Miro pertenecen a la auditoría anterior. No se inspeccionaron los informes íntegros.

## Comprobaciones de esta entrega

La compilación de producción con Vite 6.4.5 terminó correctamente en un directorio temporal, con un aviso por un bloque JavaScript superior a 500 kB. Se comprobó la correspondencia entre catálogo y fichas, las 25 secciones de cada ficha, los enlaces internos y las referencias de decisiones. La revisión estática identificó contradicciones entre fichas de interfaz, motores y catálogo editorial. Las partidas completas, los diálogos con teclado, la recarga, los dispositivos físicos y la revisión del equipo siguen pendientes.

## Revisión humana

| Integrante | Fecha | Observaciones | Aprobación |
| --- | --- | --- | --- |
| Diego | Por confirmar | Pendientes | Pendiente |
| Kamilo (Camilo) | Por confirmar | Pendientes | Pendiente |
| Sebastián Zapata | Por confirmar | Pendientes | Pendiente |

## Veredicto

**DJ-01 debe seguir abierto.** El borrador cubre visión, catálogo, comportamiento actual y horizontes de Miro. Quedan por aprobar el tercer pilar, los requisitos por juego y las reglas de jokers, habilidades y distribución. Faltan responsables y fecha o resolución por decisión, incorporación del GDD al historial del repositorio y revisión explícita de los tres. Las pruebas funcionales de 1.0 se registran aparte en #33 y #34. Cada brecha de producto detectada debe conservar su vínculo con el issue correspondiente.
