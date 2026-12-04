# Selección e instrucciones de la build integrada

Referencia visual: [Trabajo Final - Referencias, 4. Selección de Juegos](https://www.figma.com/design/7ucg2Y0ojK5F813PCNuVeu/Dando-Jugo-Mockup?node-id=3057-358).
Base funcional: fichas de `docs/gdd/minijuegos/`, árbol integrado y acuerdos de [#21](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/21), [#22](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/22), [#23](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/23), [#24](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/24) y [#35](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/35).

| Tema | Qué comunica la build y qué queda pendiente |
| --- | --- |
| Ruleta | Las instrucciones muestran las cuatro categorías activas y Pasar desde la carta. Queda pendiente el paso antes de girar, duración por rondas, retiro, agotamiento y no repetición por sesión. |
| Trivia Bomba individual | El flujo compartido de preparación exige dos personas. Queda por definir el resultado individual y el caso sin supervivientes. La build muestra una explosión de fin de ronda, con posibilidad de volver a jugar. La eliminación en cadena y estadísticas de ganador siguen pendientes. |
| Mecha | La build muestra la mecha como señal de tensión y detiene el reloj durante el traspaso. Falta decidir si se revela el tiempo o se mantiene secreto y reconciliar la pausa del menú con la prohibición acordada de pausa libre durante respuesta. |
| Recompensas | Ruleta x/3 y Trivia x/4 siguen pendientes. Caballos ya calcula dos hitos a partir de la longitud de pista y sortea un joker cuando los cuatro caballos llegan a cada hito. Quedan pendientes la cantidad de rondas por partida y un mecanismo para incorporar personas durante una carrera sin dar ventaja. |
| Jokers y habilidades | Los tres primeros reyes de Cuarto Rey ofrecen jokers de sorbos para la mesa. Las cartas extra del mazo ofrecen habilidades personales de un uso. Caballos tiene su propio catálogo de jokers y los sortea según el avance de la carrera. |
| Cuarto Rey | La build integrada trae la baraja A–K y un final al cuarto rey. La resolución simbólica o voluntaria de la copa concilia el texto de entrada con el juego actual. Revisar con el equipo la discrepancia del acta sobre copa al seco y retiro con penalización, además de las habilidades adicionales y el alcance de la verificación de mesa y resultados. |
| Música | No se encontró pista de fondo ni licencia de una pista en el proyecto. El control con nota tachada indica indisponibilidad; el canal de efectos conserva sus preferencias. Para habilitar música hace falta una pista con permisos verificables. |

Las instrucciones y la configuración son pasos separados para los cuatro juegos. Ruleta conserva el ajuste de intensidad de consumo. Cuarto Rey y Trivia Bomba usan valores predeterminados. Trivia enciende la mecha dentro del juego. Las opciones de rondas, visibilidad de mecha y frecuencia de recompensas acordadas para revisión todavía no existen como ajustes.

Caballos mantiene la Casa de Apuestas dentro de la sesión. Allí se eligen de 4 a 12 vallas, el caballo y el monto. La configuración previa explica la transición y muestra la mesa. El mínimo vigente es una persona, como en #24. La sección histórica de la ficha todavía indica dos. A la Carta, Mayor o Menor y Verdad o Reto quedan disponibles al recuperar una sesión guardada, fuera del selector de partidas nuevas.

## Integración del 04/12

- `origin/develop` entró por el merge `b5e04f9c`. Incorpora `3f3ce670` (jokers de sorbos y habilidades de Cuarto Rey) y `6e2e42cc` (vallas, mazo escalado, jokers de pista y gestión de jugadores en Caballos). `origin/develop-sz` (`830c3595`, temas y señales de color) y `origin/main` (`147343e1`) ya eran ancestros.
- Los conflictos estaban en `App.jsx` y `SettingsModal.jsx`. Se conservaron la navegación, el diálogo, los temas, la paleta y el audio del frontend. Las altas y los retiros durante la partida se ofrecen en Caballos, cuyo motor ajusta las apuestas y contempla el retiro del último participante. El bloqueo de altas se mantiene al pausar una carrera. Las nuevas altas usan el catálogo de animales sin pedir género. Otros juegos conservan la mesa con la que arrancaron.
- El mazo de Cuarto Rey admite teclado y bloquea la segunda activación hasta que se actualiza la carta u oferta. Caballos protege la largada y el avance frente a activaciones duplicadas y confirma únicamente el joker pendiente de la ruleta. La recuperación conserva los identificadores de cartas y el punto de la carrera de una sesión anterior.
- Se revalidó Trivia Bomba después del merge. El mínimo sigue en dos y la explosión finaliza la ronda sin eliminar a la persona del orden. Al acertar, el bloqueo de respuesta se mantiene durante el traspaso aunque se detenga el temporizador. El modo individual, el ganador por supervivencia y sus estadísticas siguen pendientes de #23.

## Consentimiento informado · borrador del 04/12

El texto de la pantalla explica el carácter recreativo y voluntario de la actividad, la alternativa sin alcohol, los riesgos del consumo y la responsabilidad de cada participante por sus decisiones, preservando las obligaciones que puedan corresponder al equipo. La casilla registra una declaración de edad, lectura y aceptación durante la sesión del navegador. El texto requiere revisión jurídica antes de publicarse como definitivo.

Las novedades se contrastaron con [#21](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/21), [#22](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/22), [#23](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/23), [#24](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/24) y [#37](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/37). Actualizar el estado de la prueba cuando exista un resultado.

## Mesa sin género obligatorio

El guardado conserva el género válido de registros anteriores y deja el campo ausente en las altas nuevas. La edición conserva ID, posición y datos válidos anteriores. La mesa se puede guardar desde una persona. Carrera de Caballos admite una persona en esta build. La entrada de Ruleta, Cuarto Rey y Trivia Bomba conserva el mínimo anterior de dos.

La selección de parejas en Ruleta (`src/App.jsx`) y Verdad o Reto (`src/utils/verdadRetoData.js`) todavía compara el género para cartas que piden una persona de sexo contrario. Una comparación entre un valor conocido y uno ausente puede sugerir a la persona sin género registrado. También quedan indicadores de género en algunas pantallas de partida. Las reglas, cartas y presentaciones dentro de los juegos requieren una decisión aparte sobre cómo tratar el campo ausente.
