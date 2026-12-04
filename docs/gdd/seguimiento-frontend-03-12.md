# Selección e instrucciones de la build integrada

Referencia visual: [Trabajo Final - Referencias, 4. Selección de Juegos](https://www.figma.com/design/7ucg2Y0ojK5F813PCNuVeu/Dando-Jugo-Mockup?node-id=3057-358).
Base funcional: fichas de `docs/gdd/minijuegos/`, árbol integrado y acuerdos de [#21](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/21), [#22](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/22), [#23](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/23), [#24](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/24) y [#35](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/35).

| Tema | Qué comunica la build y qué queda pendiente |
| --- | --- |
| Ruleta | Las instrucciones muestran las cuatro categorías activas y Pasar desde la carta. Queda pendiente el paso antes de girar, duración por rondas, retiro, agotamiento y no repetición por sesión. |
| Trivia Bomba individual | El flujo compartido de preparación exige dos personas. Queda por definir el resultado individual y el caso sin supervivientes. La build muestra una explosión de fin de ronda, con posibilidad de volver a jugar. La eliminación en cadena y estadísticas de ganador siguen pendientes. |
| Mecha | La build muestra la mecha como señal de tensión y detiene el reloj durante el traspaso. Falta decidir si se revela el tiempo o se mantiene secreto y reconciliar la pausa del menú con la prohibición acordada de pausa libre durante respuesta. |
| Recompensas | Ruleta x/3, Caballos x/3 y Trivia x/4 requieren unidades, umbrales, redondeos y cantidad de ofertas. También quedan por definir probabilidades de habilidades, condiciones de rondas y recompensas de Caballos, e ingreso equitativo a carrera iniciada. |
| Jokers y habilidades | Cuarto Rey trae jokers para los reyes primero a tercero desde `develop`. Otras ofertas de jokers y habilidades, su adquisición, cartas extra y reposición quedan pendientes. Las fichas de entrada evitan prometer esas funciones. |
| Cuarto Rey | La build integrada trae la baraja A–K y un final al cuarto rey. La resolución simbólica o voluntaria de la copa concilia el texto de entrada con el juego actual. Revisar con el equipo la discrepancia del acta sobre copa al seco y retiro con penalización, además de las habilidades adicionales y el alcance de la verificación de mesa y resultados. |
| Música | No se encontró pista de fondo ni licencia de una pista en el proyecto. El control con nota tachada indica indisponibilidad; el canal de efectos conserva sus preferencias. Para habilitar música hace falta una pista con permisos verificables. |

Las instrucciones y la configuración son pasos separados para los cuatro juegos. Ruleta conserva el ajuste de intensidad de consumo. Cuarto Rey y Trivia Bomba usan valores predeterminados; Trivia enciende la mecha dentro del juego. Las opciones de rondas, visibilidad de mecha y frecuencia de recompensas acordadas para revisión todavía no existen como ajustes.

Caballos mantiene la Casa de Apuestas dentro de la sesión. El componente de carrera administra el borrador por participante y lo guarda con el estado de la carrera. La configuración previa explica esa transición sin pedir caballo ni monto. El mínimo es una persona en la build y en #24; la sección histórica de la ficha todavía indica dos. A la Carta, Mayor o Menor y Verdad o Reto conservan sus implementaciones y la compatibilidad con sesiones previamente guardadas, fuera del selector para partidas nuevas.

## Consentimiento informado · borrador del 04/12

El texto de la pantalla explica el carácter recreativo y voluntario de la actividad, la alternativa sin alcohol, los riesgos del consumo y la responsabilidad de cada participante por sus decisiones, preservando las obligaciones que puedan corresponder al equipo. La casilla registra una declaración de edad, lectura y aceptación durante la sesión del navegador. El texto requiere revisión jurídica antes de publicarse como definitivo.

Las novedades se contrastaron con [#21](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/21), [#22](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/22), [#23](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/23), [#24](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/24) y [#37](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/37). Actualizar el estado de la prueba cuando exista un resultado.

## Mesa sin género obligatorio

El guardado conserva el género válido de registros anteriores y deja el campo ausente en las altas nuevas. La edición conserva ID, posición y datos válidos anteriores. La mesa se puede guardar desde una persona. Carrera de Caballos admite una persona en esta build. La entrada de Ruleta, Cuarto Rey y Trivia Bomba conserva el mínimo anterior de dos.

La selección de parejas en Ruleta (`src/App.jsx`) y Verdad o Reto (`src/utils/verdadRetoData.js`) todavía compara el género para cartas que piden una persona de sexo contrario. Una comparación entre un valor conocido y uno ausente puede sugerir a la persona sin género registrado. También quedan indicadores de género en algunas pantallas de partida. Las reglas, cartas y presentaciones dentro de los juegos requieren una decisión aparte sobre cómo tratar el campo ausente.
