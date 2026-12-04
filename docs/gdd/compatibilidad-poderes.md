# Jokers y habilidades · compatibilidad de diseño

Fuentes [#18](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/18), [#19](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/19), [#35](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/35) y [#38](https://github.com/CamiloBarreraUCNV/Dando-Jugo-Web/issues/38). Se leyó la copia local Dando_Jugo_Alpha_0.8_Acta_GD.xlsx en Descargas. No se encontró una copia versionada en el repositorio. El catálogo de cinco jokers de Kamilo tampoco estuvo disponible. La ficha primaria de Cuarto Rey de WhatsApp no estuvo disponible. La tabla A–K usa el reporte reproducido en #22.

| Inventario reportado | Evidencia verificable | Pendiente de revisión |
| --- | --- | --- |
| 7 jokers de mesa de Sebastián | IDs M01–M07 en las hojas D-05 Jokers y Balance mesa. | Versionar o enlazar la fuente compartida y aprobar efectos, probabilidades, límites y momento de incorporación. |
| 13 habilidades personales de Sebastián | IDs P01–P13 en D-06 Habilidades. | Revisar redacción, usos, recargas, enfriamiento, prioridad, expiración, objetivos y compatibilidad. |
| 5 jokers de Kamilo | Recuento reportado. | Obtener fuente, identificar solapamientos y revisar con el equipo. |

Espejo/Regalito y Pilas aparecen como conflictos en #19 y #38. El Excel identifica Espejo, Regalito y Pilas como candidatos personales. Espejo describe un traspaso por joker, mientras Q07 exige que funcione con Regalito, habilidad personal. Resolver interacción, prioridad y límites de reacciones. Pilas dice «otro joker propio», pero los enfriamientos descritos son de habilidades personales. Resolver su objetivo y el caso de habilidad agotada Q17. La autoría de las habilidades es de Sebastián, con revisión de los tres. Jokers se coordinan entre Sebastián y Kamilo con revisión de Diego. Implementación individual por confirmar.

| Juego | Joker reportado | Adquisición/uso de habilidades reportados | Compatibilidad y revisión |
| --- | --- | --- | --- |
| Ruleta | Elegir 1 entre 3 en hitos x/3 de rondas. | Salida de baja probabilidad con elección de 1 entre 3. | Motor del Excel reportado para esta modalidad. Resolver contador, probabilidades, opciones elegibles, ofertas con menos de tres y persistencia de ofertas. |
| Cuarto Rey | Oferta con cada rey. | Carta adicional al mazo base de 52. | Motor del Excel no reportado para este juego. Decidir orden en cuarto rey, cantidad de extras, adquisición, reposición y conservación del conteo. |
| Trivia Bomba | Jokers específicos en hitos temporales x/4. | X turnos o respuestas sin error; opción antes de jugar si posee habilidad. | Requiere reglas propias. Definir unidad, hitos durante detenciones, umbral de racha, ventana, elegibilidad y efectos. |
| Carrera de Caballos | Cuando cuatro cartas alcanzan columna x/3. | Carta adicional al mazo base de 52. | Requiere reglas propias, sin recarga por turno personal. Resolver qué mide x, disparo único, conservación al reponer y cantidad de extras. |
| A la Carta | El motor del Excel la contempla según #35. | Recompensas o desbloqueos sujetos a su diseño original. | Sin entrada 1.0. El reporte del motor no amplía el catálogo vigente. |

**Pendiente de revisión.** Separar peso de rareza, probabilidad de activación y magnitud de efecto. Distinguir fichas virtuales de sorbos sin conversión automática. Diferenciar habilitar un desbloqueo de entregar una recompensa. Distinguir logro permanente de inventario y cargas reiniciados. Resolver límites de inventario, fusión, reemplazo, acumulación y expiración. Especificar valores, unidades, redondeos y umbrales de x/3 y x/4; validar con ejemplos acordados. Conservar sorteos, efectos y ofertas al recuperar para evitar premios dobles. El balance, porcentajes, fusiones y desbloqueos del Excel son propuestas reportadas. Sus ejemplos aritméticos no son QA ejecutado en aplicación.

## Catálogo provisional del Excel

Todos los parámetros siguientes son propuestas de Alpha 0.8. Constituyen insumos de simulación y balance.

### Siete jokers de mesa

| ID y nombre | Rareza y activación condicional | Evento elegible | Magnitud y control |
| --- | --- | --- | --- |
| M01 · Botella de agua | Común; 100 % | Cada 2 eventos base positivos cerrados; preparar bono para el siguiente. | Reducción fija: 1 ficha. Sortear al completar cada segundo evento; un bono máximo. Si falla, reinicia el contador. |
| M02 · Coquita de 3 L | Común; 65 % | Cada evento positivo, antes del reparto. | Reducción porcentual: 50 %. Redondear hacia arriba el saldo. |
| M03 · Jarra de mojito | Poco común; 40 % | Total tras tope ≥ 4 y hay otro jugador elegible. | Fracción transferida: 50 %. Redondear abajo la parte transferida; resto titular. |
| M04 · Botella de tequila | Raro; 25 % | Base exactamente 1. | Sustitución: 6 fichas. No es ×6 general; evaluar sobre base original. |
| M05 · Jarra de terremoto | Poco común; 50 % | Primera penitencia base positiva de la vuelta. | Multiplicador: 2 ×. Si falla, no reintenta en esa vuelta. |
| M06 · Vodka Black | Raro; 100 % | Primer evento positivo del turno secreto sorteado al inicio de vuelta. | Multiplicador: 3 ×. Si ese turno no tiene evento, se pierde. Revelar antes de acciones. |
| M07 · Bolsa de hielo | Poco común; 60 % | Solo si hay exceso sobre base tras multiplicadores. | Reducción porcentual: 50 %. Redondear hacia arriba el exceso restante. |

D-05 propone persistir efectos hasta reemplazo o fin, guardar estado/sorteo al pausar y reiniciar contadores con nueva partida. Botella de agua actúa después de Coquita. Hielo precede a Coquita. Mojito reparte tras el tope con suma conservada y reacción elegible. Tequila evalúa base original. Terremoto y Black se limitan a su evento o turno elegible de la vuelta.

### Trece habilidades personales

| ID y nombre | Efecto y desbloqueo | Uso, cargas y recarga | Duración y conflictos |
| --- | --- | --- | --- |
| P01 · Vaso de agua | Anula tu parte de la penitencia pendiente. Visible: ser quien completa la tercera omisión de penitencia virtual de la mesa, acumulativa. | Común · Propia / reacción. 3 usos/partida. 2 turnos propios posteriores completos. | Equipado hasta reemplazo/fusión; efecto según regla. No cancela penalizaciones ajenas. |
| P02 · Tijeras | Divide tu parte por 2, redondeo hacia arriba. Visible: resolver 3 penitencias virtuales de al menos 4 fichas base. | Común · Propia / reacción. 4 usos/partida. 2 turnos propios posteriores completos. | Equipado hasta reemplazo/fusión; efecto según regla. No consume si no modifica el valor. |
| P03 · Esponja | Absorbe hasta 2 fichas de tu parte. Visible: cerrar 5 eventos propios de penitencia base positiva. | Común · Propia / reacción. 5 usos/partida. 1 turnos propios posteriores completos. | Equipado hasta reemplazo/fusión; efecto según regla. Mínimo cero. |
| P04 · Comodín | Sortea una habilidad común elegible distinta y ejecútala con las reglas del efecto. Visible: completar 3 desafíos de categorías distintas. | Común · Propia / reacción. 2 usos/partida. 2 turnos propios posteriores completos. | Equipado hasta reemplazo/fusión; efecto según regla. No copia Comodín; solo opciones válidas; una activación. |
| P05 · Regalito | Traspasa tu parte pendiente a un jugador elegible. Visible: resolver 3 desafíos Versus. | Poco común · Propia / reacción. 3 usos/partida. 3 turnos propios posteriores completos. | Equipado hasta reemplazo/fusión; efecto según regla. Sin recalcular mesa; abre reacción al nuevo titular. |
| P06 · Cuerda / Vínculo | Vincula a otro jugador hasta el inicio de tu próximo turno; reparte cada nueva parte propia con él. Visible: completar 3 desafíos grupales. | Poco común · Antes del cierre propio. 2 usos/partida. 3 turnos propios posteriores completos. | Vínculo hasta inicio del próximo turno propio; equipado hasta reemplazo/fusión. No encadenar reparto personal; sobrante al origen. |
| P07 · Dado | Sortea 0, mitad (redondeo arriba), igual o doble sobre tu parte; 25% cada uno. Visible: resolver 3 desafíos con selección aleatoria. | Poco común · Propia / reacción. 4 usos/partida. 2 turnos propios posteriores completos. | Equipado hasta reemplazo/fusión; efecto según regla. Resultado definitivo para ese dado; aplica tope. |
| P08 · Ron | Agrega una opción elegible a tu oferta de recompensa. Visible: completar 3 acertijos o trivias sin ayudas. | Poco común · Recompensa. 3 usos/partida. 3 turnos propios posteriores completos. | Equipado hasta reemplazo/fusión; efecto según regla. No genera otra oferta ni más recompensas. |
| P09 · Espejo | Devuelve al remitente inmediato las fichas que te acaba de traspasar un joker. Secreto: recibir 3 traspasos de penitencias virtuales. | Raro · Reacción a traspaso. 2 usos/partida. 3 turnos propios posteriores completos. | Equipado hasta reemplazo/fusión; efecto según regla. El mismo evento solo puede reflejarse una vez. |
| P10 · Cartel STOP | Cancela un efecto personal pendiente que te afecte directamente. Secreto: ser objetivo de 3 efectos personales distintos. | Raro · Reacción antes de confirmar. 2 usos/partida. 3 turnos propios posteriores completos. | Equipado hasta reemplazo/fusión; efecto según regla. No cancela mesa ni STOP; carga atacante gastada si efecto válido declarado. |
| P11 · Calculadora | Duplica una parte pendiente de otro jugador dentro del tope virtual. Secreto: presenciar 3 eventos con multiplicador de mesa activo. | Raro · Reacción. 2 usos/partida. 3 turnos propios posteriores completos. | Equipado hasta reemplazo/fusión; efecto según regla. Solo una vez por evento; el objetivo puede defenderse. |
| P12 · Pilas | Lleva a cero el enfriamiento de otro joker propio. Secreto: completar 3 turnos propios con una habilidad en recarga. | Raro · Antes de resolución. 2 usos/partida. 4 turnos propios posteriores completos. | Equipado hasta reemplazo/fusión; efecto según regla. No repone cargas ni recarga Pilas; no en cadena. |
| P13 · Fotocopia | Copia el último efecto personal compatible confirmado; usa sus condiciones de objetivo. Secreto: presenciar 10 habilidades personales distintas confirmadas. | Legendario · Según efecto copiado. 2 usos/partida. 3 turnos propios posteriores completos. | Equipado hasta reemplazo/fusión; efecto según regla. No copia Fotocopia, Comodín, Pilas ni STOP; no recarga cargas. |

### Motor provisional y casos de prueba

Las hojas Acta, Rarezas y Flujo proponen empezar con inventario vacío, máximo tres efectos de mesa y tres personales por persona, sin duplicados. El anfitrión elige efectos de mesa por objetivos colectivos. La reunión menciona ofertas y recompensas por juego y no ratifica ese modelo. La hoja Rarezas propone pesos de aparición 55 %, 30 %, 12 % y 3 % para común, poco común, raro y legendario. Se redistribuyen si hay rarezas sin candidatos. Son distintos de p en el sorteo condicional u < p, y distintos de cada magnitud. El algoritmo propone base → Tequila → Terremoto/Black → Hielo → Coquita → agua → tope 12 → Mojito, luego acciones y reacciones. Mantener evento y azar únicos al guardar, permitir defensa y limitar a tres activaciones. El inventario agotado permanece equipado hasta reemplazo o fusión, cuya receta sigue pendiente. La vuelta propuesta en Excel exige turno completado por cada jugador elegible. Este significado no cierra la decisión de la reunión.

Las cargas son por partida y la recarga del Excel usa turnos propios posteriores completos. Nueva partida vacía el inventario, mientras los hitos o la colección pueden permanecer. El acceso por recompensa y el desbloqueo acumulativo deben conciliarse. Los ejemplos de Tequila/Coquita y reparto de Mojito son simulaciones aritméticas. QA contiene Q01–Q26 con estado «Por ejecutar». Usar casos compatibles, entre ellos conservación de reparto, efecto de redondeo, defensas, no duplicación al recuperar, límites de activación y participación sin beber. Reserva mantiene M08–M10 y P14–P17 como descartes históricos del Alpha, sin elevarlos al catálogo vigente.
