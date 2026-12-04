# Dando Jugo · GDD 0.2

## 1. Control documental

| Campo | Valor |
| --- | --- |
| Nombre de trabajo | Dando Jugo |
| Versión documental / objetivo de producto | 0.2 / 1.0 |
| Fecha | 3 de diciembre de 2026, Santiago de Chile |
| Rama y commit base | develop-dieguito · 6531c43c575df94ff943762c468e1d06817e11b8 |
| Superficie observada | Árbol local con cambios preexistentes. Lectura estática, sin partidas ejecutadas en esta revisión. |
| Revisión | Borrador para Diego, Kamilo (Camilo) y Sebastián Zapata; aprobaciones pendientes. |
| Trazabilidad | DJ-01 · [#1](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/1) · [#35](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/35) · [Matriz del 03/12](trazabilidad-03-12.md) |
| Historial | 0.1 · Consolidación inicial. 0.2 · Acta del 03/12, cuatro juegos en 1.0, fichas actualizadas y seguimiento. |

Las secciones vigentes del 03/12 prevalecen sobre antecedentes. Se contrastó el Word corregido y se conservó su diseño editorial para la nueva copia. Se consultaron GitHub y las fuentes locales de código y datos. Se revisó el Excel Alpha 0.8 desde una copia local en Descargas. Los cinco jokers de Kamilo y la ficha primaria de WhatsApp no estuvieron disponibles. La tabla A–K procede del reporte de [#22](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/22). La [matriz de compatibilidad](compatibilidad-poderes.md) distingue información reportada y propuestas del Excel.

**Estados de lectura.** Reportado por el equipo, propuesto para evaluación, observado en código, probado en ejecución y pendiente de revisión o en conflicto. La observación de código no acredita una prueba funcional.

## 2. Visión del juego

Dando Jugo nació como prototipo en Unity y tiene una versión web. Es un juego social presencial para personas de 18 años o más que se reúnen en fiestas, juntas o carretes. La mesa comparte un teléfono o navegador y alterna consignas, trivias y juegos breves. La propuesta de valor se desprende de la visión del tablero: facilitar que el grupo empiece a jugar con poca preparación y pueda repetir la experiencia en otras reuniones. El tablero identifica la Ruleta como el juego más representativo.

1. Experiencia de fiesta, junta o carrete con varias personas. El enfoque histórico de tres o más del tablero orienta la visión. Los mínimos del alcance actual son específicos por juego.
2. Aplicación intuitiva, fácil de usar y de fácil acceso.
3. **Pendiente de revisión.** La tercera línea quedó vacía en la nota de pilares. La referencia separada del tablero al alcohol describe un contexto y requiere conciliación con participación voluntaria y una vía sin alcohol.

**Propuesto para evaluación.** «Participación a elección» haría observable el tercer pilar mediante un pase claro, alternativas y salidas disponibles. «Variedad para volver a jugar» priorizaría diversidad de dinámicas y repetición controlada. Ambas alternativas están abiertas. [Visión en Miro](https://miro.com/app/board/uXjVEJAE_KQ=/?moveToWidget=3458764691674561485) · [D-01](decisiones.md).

La reunión del 03/12 dejó abiertas la visión, las preguntas de producto y la redacción del tercer pilar.

## 3. Alcance de la versión 1.0

El lanzamiento incluye Ruleta, Cuarto Rey, Trivia Bomba y Carrera de Caballos. Ver [diseño vigente y flujo objetivo](alcance-vigente.md) para mínimos, responsabilidades, exclusiones y criterios de validación. El catálogo de lanzamiento tiene cuatro entradas. La regresión integral y el lanzamiento conservan sus propios criterios.

## 4. Experiencia y estructura general

Preparar mesa, seleccionar juego, leer reglas y opciones, jugar, pausar o cerrar y revisar resultados. Ruleta, Cuarto Rey y Trivia Bomba usan orden de inscripción. Caballos comparte una carrera. El objetivo de un dispositivo y cero BD en 1.0 se mantiene.

**Observado en el prototipo:** la preparación exige dos, el selector tiene siete entradas, y los juegos se pueden recuperar localmente. Las preferencias de tema, volumen y pantalla encendida son distintas de configuración de partidas. Ver [flujo y divergencias](alcance-vigente.md).

## 5. Catálogo completo

### Catálogo de lanzamiento

| Entrada | ID documental | Descripción | Mínimo reportado | Acceso observado | Alcance 1.0 |
| --- | --- | --- | --- | --- | --- |
| [Ruleta](minijuegos/ruleta.md) | `ruleta` | Sortea categoría y entrega carta | 2 | Accesible | Entra · #21 |
| [Cuarto Rey](minijuegos/cuarto-rey.md) | `cuarto-rey` | Baraja y copa que cierra al cuarto rey | 2 | Accesible | Entra · #22 |
| [Trivia Bomba](minijuegos/trivia-bomba.md) | `trivia-bomba` | Preguntas con reloj secreto | 1, modo individual pendiente | Accesible | Entra · #23 |
| [Carrera de Caballos](minijuegos/caballos.md) | `caballos` | Apuestas por palo y carrera de baraja | 1 | Accesible | Entra · #24 |

### Fichas futuras e históricas

| Entrada | ID documental | Descripción | Mínimo observado o editorial | Acceso observado | Alcance 1.0 |
| --- | --- | --- | --- | --- | --- |
| [A la Carta](minijuegos/a-la-carta.md) | `a-la-carta` | Elección directa o aleatoria de mazo | 2+ | Accesible | Diferido. Categorías reutilizables en Ruleta |
| [Mayor o Menor](minijuegos/mayor-menor.md) | `mayor-menor` | Predicción de rango y pozo | 2+ | Accesible | Diferido |
| [Verdad o Reto](minijuegos/verdad-reto.md) | `verdad-reto` | Elección de consigna por nivel | 2+ | Accesible | Diferido |
| [Concurso](minijuegos/concurso.md) | `concurso` | Trivia por siete rondas | 2 en datos | Incompleto | Diferido |
| [Pirámide](minijuegos/piramide.md) | `piramide` | Coincidencias de cartas por nivel | 2 en datos | Experimental | Diferido |
| [Reloj](minijuegos/reloj.md) | `reloj` | Entrada histórica sin reglas detalladas | 2 en datos | Deshabilitado en catálogo histórico | Diferido |
| [American Top Juice](minijuegos/american-top-juice.md) | `american-top-juice` | Actuación con jurado que adivina | 3 en datos | Deshabilitado en catálogo histórico | Diferido |
| [Juego de la moneda](minijuegos/moneda.md) | `moneda` | Entrada sin reglas | Sin definir | Incompleto | Diferido |
| [Charada](minijuegos/charada.md) | `charada` | Entrada independiente sin reglas en catálogo | Sin definir | Experimental | Diferido |
| [Werejuice](minijuegos/werejuice.md) | `werejuice` | Deducción y expulsión con roles | Sin definir | Experimental | Diferido |

Los mazos y subtipos se conservan como material de contenido, incluida la Mímica. La Ruleta del Jugoso es una resolución secundaria. [Plantilla](plantilla-minijuego.md).

## 6. Flujo de pantallas

### Actual según código

```mermaid
flowchart TD
  A[Advertencia 18+] -->|Declarar y continuar| M[Menú]
  M -->|Nueva sin sesión| P[Jugadores]
  M -->|Nueva con sesión| X{Confirmar reemplazo}
  X -->|Sí| P
  X -->|Cancelar| M
  M -->|Continuar| J[Partida recuperada]
  P -->|Guardar con dos o más| S[Selector]
  S --> F[Ficha, reglas y ajustes pertinentes]
  F -->|Empezar| C{Juego}
  C -->|Ruleta o A la Carta| R[Carta y resolución]
  C -->|Caballos| H[Apuestas y carrera]
  C -->|Trivia Bomba| B[Preparado, preguntas y traspaso]
  C -->|Otros| J
  R --> J
  H --> J
  B --> J
  J -->|Menú de partida o atrás| U[Pausa]
  U -->|Reanudar| J
  U -->|Terminar y confirmar| T[Cierre común]
  J -->|Final propio de juego| V[Resultado específico]
  V -->|Otra ronda o reinicio| J
  V -->|Terminar si está disponible| T
  T -->|Repetir| C
  T -->|Otro juego| S
```

| Pantalla | Propósito e información | Acciones, validaciones y navegación actuales |
| --- | --- | --- |
| Advertencia | Público adulto, juego responsable y declaración | Checkbox habilita continuar. Declaración conservada en `sessionStorage` cuando está disponible |
| Menú | Inicio, mesa disponible, sesión y ajustes | Nueva partida abre jugadores. Con sesión activa pide confirmación para reemplazar. Continuar intenta recuperar el juego. Ajustes abren diálogo |
| Jugadores | Apodos, género, avatares y lista de mesa | Alta, edición, eliminación y guardar con al menos dos. Apodo acotado a 20 caracteres. Cancelar vuelve al menú |
| Selector | Siete juegos con descripción o requisito | Elegir abre ficha. Volver permite editar jugadores |
| Ficha | Reglas iniciales y opciones pertinentes | Ruleta/A la Carta eligen intensidad, Verdad o Reto nivel. Empezar prepara una sesión limpia. Volver regresa al selector |
| Partida | Acciones, participante y feedback según juego | Sorteo, cartas, apuestas o respuestas según ficha. Atrás y menú abren pausa. Un mazo vacío ofrece recuperación |
| Pausa | Control de partida, reglas y ajustes | Reanudar vuelve al juego. Finalizar pide confirmación. Un giro principal se cancela. La pausa desmonta el juego activo |
| Resultados y cierre | Resultado específico donde existe y cierre común | Repetir conserva mesa y reinicia estado. Elegir otro juego vuelve al selector. Los juegos continuos terminan por decisión de mesa |
| Recuperación | Sesión compatible, incompatible o almacenamiento degradado | Continuar desde menú cuando corresponde. Una sesión incompatible muestra opciones de recuperación o reinicio. Con almacenamiento bloqueado, el aviso explica el uso de memoria |


### Objetivo del 03/12

Ver la [tabla de flujo objetivo y recuperación](alcance-vigente.md#flujo-objetivo-y-sistemas-comunes). El esquema anterior corresponde al prototipo e incluye modalidades fuera de 1.0.

## 7. Sistemas compartidos

[Turnos, pausas, mazos y recuperación](alcance-vigente.md#flujo-objetivo-y-sistemas-comunes). [Matriz de compatibilidad de jokers y habilidades](compatibilidad-poderes.md). [Acuerdos y contraste en código](trazabilidad-03-12.md).

## 8. Identidad y presentación

La identidad observable usa logotipo, avatares animales, paneles contrastados y efectos de giro, sonido y celebración. La interfaz local combina `BrandFrame` y CSS de marca con pantallas de juego anteriores. El jugador activo, la consigna y las acciones deben conservar prioridad visual. El código usa variantes para ancho, áreas seguras y vistas móviles; verificar desbordes, texto largo, lista de nueve y diálogos a 320, 360 y 390 px, además de escritorio. La retroalimentación incluye estados visuales de acierto, error, turno y efectos sonoros controlables.

Requisitos registrados: foco dentro de diálogos y devolución al cerrar, semántica y nombres accesibles, teclado, zoom, áreas táctiles, contraste en ambos temas y señales que acompañen al color. La aprobación de avatares, fuentes y recursos está en [#28](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/28). Bar virtual y escena 3D son propuestas exploratorias aportadas en el encargo. [Estilos](../../src/brand.css) · [Avatares](../../src/assets/animales-ebrios/) · [Sonido](../../src/utils/soundEffects.js) · [#25](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/25) · [#26](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/26) · [#27](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/27).

Revisión de feedback, juicy, audio y énfasis del turno el 17/12. Los efectos deben conservar visibles la consigna y la acción y respetar el sorteo.

## 9. Participación responsable

Consultar [participación voluntaria y conflictos](alcance-vigente.md#participación-voluntaria-y-conflictos). El aviso 18+ y las alternativas sin alcohol figuran en la interfaz observada. Las reglas reportadas de copa al seco y penalización por retirarse siguen en conflicto con la participación voluntaria. Las alternativas simbólicas o voluntarias requieren revisión. Los asuntos de publicación y responsabilidad quedan pendientes de validación especializada.

## 10. Futuras versiones

#36 difiere diez fichas independientes sin fecha comprometida. Se preservan los horizontes históricos de Miro.

La fuente de las filas de medio y largo plazo es el marco [Elegir el alcance](https://miro.com/app/board/uXjVEJAE_KQ=/?moveToWidget=3458764691674561488). Son iniciativas diferidas según su columna, con diseño, aprobación de entrega y fechas pendientes. Las dependencias de esta tabla son inferencias funcionales.

| Iniciativa | Objetivo | Horizonte y estado | Dependencias y motivo de exclusión |
| --- | --- | --- | --- |
| Ruleta interna de modificadores | Variar cómo se resuelve una carta | Medio · Futuro / fuera de versión 1.0 | Definir límites, consentimiento y colisiones. Es adicional a los jokers base |
| Bonus Time | Interrumpir el ritmo con un evento especial | Medio · Futuro / fuera de versión 1.0 | Diseñar eventos y cuándo se disparan. Prioridad actual en el bucle base |
| Preguntas personales editables | Permitir que la mesa se conozca | Medio · Futuro / fuera de versión 1.0 | Editor, visibilidad y moderación. Extiende fuente de contenido |
| Estado entre juegos | Mantener un rol o logro al cambiar de juego | Medio · Futuro / fuera de versión 1.0 | Modelo de progreso y reinicio. Contrasta con limpiar el estado específico al cambiar |
| Bonificaciones al cierre | Dar reconocimiento según la partida | Medio · Futuro / fuera de versión 1.0 | Métricas válidas y resultados por juego. Los resultados base siguen en revisión |
| Pirámide | Introducir coincidencias y niveles de tablero | Medio · Futuro / fuera de versión 1.0 | Tablero jugable y reglas. Solo existe ficha editorial |
| Charadas | Tener juego independiente de actuación | Medio · Futuro / fuera de versión 1.0 | Reglas, roles y límites. Mímica actual es un mazo |
| Difusión con centro de alumnos | Conseguir exposición y retroalimentación | Medio · Futuro / fuera de versión 1.0 | Acuerdo de difusión y versión aprobada. Corresponde a promoción posterior |
| Sistema tipo concurso conectado | Incorporar participación interactiva mediante dispositivos | Largo · Descartado por ahora | Definir conexión, sincronía y alojamiento. 1.0 usa teléfono compartido |
| Dibujo y adivinanza | Añadir creación y reconocimiento visual | Largo · Descartado por ahora | Captura táctil, ronda, accesibilidad y contenido. Juego nuevo |
| Juego por equipos | Añadir dinámicas de cooperación y rivalidad | Largo · Descartado por ahora | Roles, composición y resultados de equipo. Extiende modelo de mesa |
| Modos personalizados, +18 y Hardcore | Diversificar variantes globales | Largo · Descartado por ahora | Edición y filtros. Se distingue de intensidades existentes |
| Foto grupal | Personalizar la mesa mediante foto | Largo · Descartado por ahora | Consentimiento, almacenamiento y borrado. Extiende datos personales |
| Juego físico | Trasladar el juego a cartas y empaque | Largo · Descartado por ahora | Reglas físicas, recursos y producción |
| Venta interna de variantes | Distribuir variantes comerciales de la aplicación | Largo · Descartado por ahora | Oferta, titularidad, publicación y pagos |
| Tiendas digitales | Distribuir en plataformas como Steam o itch.io | Largo · Descartado por ahora | Empaquetado, revisión y convenios de publicación |
| Bar virtual y escenario 3D | Explorar ambientación de la mesa | Sin horizonte · Propuesto para evaluación, fuente: encargo | Dirección de arte, rendimiento y validación de UX. Ausente del alcance elegido |

## 11. Glosario

- **Mesa:** conjunto de jugadores, reutilizable entre sesiones. **Sesión:** estado local de la partida en curso.
- **Turno:** oportunidad de actuar asignada a una persona. **Ronda:** ciclo con inicio y cierre definidos por el minijuego.
- **Mazo:** conjunto extraíble de cartas. **Categoría:** agrupación de selección. **Desafío:** consigna a resolver por una o más personas.
- **Pozo:** unidades acumuladas que el juego usa para resolver un resultado. **Sorbos:** unidad de las reglas actuales, visible en textos de consumo.
- **Intensidad:** escala de cantidades. **Nivel de contenido:** filtro de consignas. **Dificultad:** exigencia mecánica de la acción.
- **Joker:** modificador de reglas aún por especificar. **Habilidad:** acción desbloqueable que requiere reglas propias.
- **Pasar:** declinar una consigna en las modalidades con carta. **Plantarse:** acción competitiva de Mayor o Menor para transferir turno y pozo.

**Ronda/vuelta:** significado operativo pendiente; de esta definición dependen contadores y ofertas en Ruleta y Caballos.

## 12. Decisiones y seguimiento

- [Registro de decisiones](decisiones.md)
- [Evaluación actual de DJ-01](evaluacion-dj-01.md)
- [Guía de prueba del 05/12](prueba-05-12.md)
- [Agenda del 17/12](agenda-17-12.md)
