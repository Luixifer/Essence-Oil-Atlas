# Essence Oil Atlas · LUSAN STUDIOS

Prototipo en desarrollo para Android (API 26+, target/compile 36), interfaz HTML local empaquetada en WebView, sin permiso INTERNET, con favoritos, notas, inventario, comparador, búsqueda, filtros y calculadora matemática. Ningún dato se envía a servidores. Los enlaces a fuentes se abren en navegador externo. El catálogo actual incorpora 150 aceites esenciales, 30 portadores y 181 recreaciones editoriales generadas por IA (180 fichas y portada), optimizadas como WebP. Incluye 200 composiciones conceptuales, 30 lecciones y 300 preguntas. No son referencias verificadas para identificar especies.

## 0.1.74 · Primera refinación de experiencia
El catálogo se mantiene en 150 aceites esenciales y 30 portadores. Inicio editorial organizado por tareas, búsqueda directa, tarjetas de catálogo táctiles completas, filtros desplegables, vistas lista/cuadrícula persistentes y retorno a la posición del catálogo al volver de una ficha. Se comprueba diseño adaptable a anchuras de 320–768 px y se mantienen las advertencias editoriales. Las imágenes e información botánica no se modifican en esta versión.

## 0.1.75 · Documentación química de fichas existentes
Se revisan siete perfiles ya incluidos: eucalipto globulus, naranja dulce, bergamota, neroli, petitgrain bigarade, alcaravea y enebro común. Cuatro perfiles incorporan selección de valores de análisis publicados, con parte vegetal, extracción, contexto y localización de los datos; tres incorporan identificación cualitativa de informes EMA, sin convertir rangos en mediciones. La cobertura pasa a 120/150 (32 cuantitativos, 88 exclusivamente cualitativos, 30 pendientes). Las referencias y limitaciones quedan registradas en `editorial/quality-chemistry-175.json`. Sin ampliación del catálogo ni cambios de imágenes. Revisión profesional botánica y seguridad aún pendiente.

## 0.1.76 · Segunda revisión documental
Ocho perfiles existentes incorporan composición de muestras específicas publicadas: hierba limón, palmarosa, pimienta negra, cardamomo, salvia esclarea, mejorana, jengibre y geranio. Se distinguen partes vegetales, origen, preparación y método analítico de cada estudio; las muestras de hojas no representan todas las partes aéreas. Se amplía el glosario químico con cinco componentes. Cobertura: 128/150 (40 cuantitativos, 88 exclusivamente cualitativos, 22 pendientes). Trazabilidad en `editorial/quality-chemistry-176.json`. Sin nuevos aceites ni imágenes. Los datos no constituyen una revisión profesional de seguridad.

## 0.1.77 · Coníferas y maderas
Diez fichas existentes revisadas: cuatro aceites de madera llamados cedro (tres Cedrus y un Juniperus), pino silvestre, abeto y alerce siberianos, pícea común, alerce europeo y Douglas. Siete incorporan datos cuantitativos publicados, tres identificación cualitativa; se distinguen órganos, preparación, origen e incertidumbre documental. Siete componentes se añaden al glosario. Cobertura: 138/150 (47 cuantitativos, 91 exclusivamente cualitativos, 12 pendientes). Manifiesto `editorial/quality-chemistry-177.json`. Se corrige una ruta errónea del manifiesto 0.1.76 en las pruebas UI para cubrir realmente sus ocho fichas, además de las diez nuevas. No se modifica la biblioteca de imágenes ni se añaden aceites. Revisión profesional de seguridad y botánica pendiente.

## Ejecutar
Abre `app/src/main/assets/index.html` en un navegador moderno para probar la interfaz. Para Android, instala JDK 17, Android SDK 36 y Gradle 8.13; ejecuta `gradle :app:assembleDebug`. La acción incluida genera APK debug y ejecuta lint. No hay Gradle wrapper; el flujo CI instala Gradle. GitHub Actions registra las compilaciones Android y las pruebas de integridad; Mobile UI previews valida la interfaz con Playwright y Chromium. Consulta el estado de cada commit antes de considerarlo validado. Verificar los requisitos Play vigentes antes de publicar.

## Publicación
Precio propuesto: 4,95 € pago único, aplicación de pago en Play Console; no requiere facturación interna si todo está incluido. No hay garantía de ventas. La tarea bundleRelease está bloqueada deliberadamente hasta revisión editorial profesional y botánica, referencias específicas, derechos fotográficos, pruebas Android y aprobación de producto. No comercializar esta demo. Las referencias enlazadas sirven como punto de partida; no validan por sí solas identidad, composición o seguridad de cada aceite. No se ofrecen dosis, recetas terapéuticas ni diagnósticos. Antes de liberar la calculadora, validar alcance y advertencias con experto y verificar políticas de salud de Play.

## Próximos hitos
1. Fotografías originales/licenciadas y trazabilidad por especie. 2. Catálogo revisado y monografías con fuente por campo, método y quimiotipo. 3. Aceites portadores, diario aromático, comparación y academia con contenido revisado. 4. Pruebas de accesibilidad, modo oscuro, pantallas y persistencia en Android real. 5. Política de privacidad, ficha Play, derechos y revisión comercial.

## 0.1.78 · Cierre de cobertura química
Se documentan las doce fichas existentes restantes (ocho con valores cuantitativos publicados y cuatro con identificación cualitativa). Cobertura documental: 150/150 (55 cuantitativos, 95 exclusivamente cualitativos, 0 pendientes). Se añaden 18 términos al glosario (109 en total). La mirra utiliza cuantificación HPLC-DAD en masa; los tres inciensos distinguen muestras individuales de un mismo estudio; los perfiles de niaouli y M. ericifolia advierten de la variabilidad. Se mantiene la distinción entre cáscara expresada y destilada, y hoja frente a fruto. Manifiesto `editorial/quality-chemistry-178.json`. No se amplía el catálogo ni se modifica la fotografía. Cobertura documental no equivale a validación profesional de identidad, seguridad o eficacia.

## 0.1.79 · Lector botánico premium
Cabecera compartida por los 150 aceites esenciales y 30 portadores: fotografía editorial, identidad, advertencias, acciones compactas y datos de parte vegetal y extracción/tipo. Índice de secciones persistente con foco accesible y retorno al inicio; al consultar un componente, seguridad o glosario se recupera la posición de la ficha. Acceso directo al comparador de portadores y a la nota privada. Resultados químicos con distinción visual y contexto completo, sin modificar cifras ni fuentes. Nuevas pruebas de navegación, retorno, comparación y tamaños táctiles en 320, 360, 393, 480 y 768 px. No se modifican las imágenes ni el catálogo.

## 0.1.80 · Comparación y aprendizaje
Comparación de esenciales y portadores con controles compactos, tarjetas fotográficas parejas y propiedades alineadas. Las composiciones conservan los porcentajes, intervalos y fuentes originales; se distingue la identificación cualitativa y se muestra su contexto documental. Academia con progreso de lectura y preguntas, búsqueda sin distinción de acentos, filtros de estado, continuidad y módulos compactos con acciones táctiles. Lecciones con mejor jerarquía tipográfica. No se amplía el catálogo ni se cambian datos ni imágenes. Nuevas comprobaciones automatizadas de filtros, retorno, contexto, alineación y tamaño táctil.

## 0.1.81 · Espacio creativo y colección
Laboratorio con cuaderno propio antes de las 200 ideas, acceso compacto a creación y perfumería, fotografías de todos los componentes y selector buscable con chips removibles, filtro de seleccionados y límite de cuatro aceites. Diario más compacto con selección visible y detección de duplicados antes de guardar. Colección con accesos y contadores de datos locales; inventario con controles y tarjetas reorganizados. Se conservan las advertencias, todos los perfiles y datos, las fórmulas conceptuales sin cantidades y el almacenamiento privado existente. Nuevas pruebas de búsqueda, selección, persistencia, duplicados, disposición y tamaño táctil.

## 0.1.82 · Apariencia y rendimiento
Tema claro, oscuro y del sistema, con estilos nativos nocturnos para WebView y sin inversión automática de las fotografías. Ajustes locales de lectura (normal o grande), diálogo que conserva la pantalla y los filtros, foco visible, contraste y controles táctiles. Índices normalizados de búsqueda de perfiles e ideas, membresías químicas y glosario estático, sin alterar los resultados ni la información. Comparación offline de 162 búsquedas, incluyendo todos los nombres científicos, perfiles químicos y coincidencias de mezclas, sin diferencias. Nuevas pruebas de persistencia, tema del sistema, contraste, tamaños 320/393/768 px y capturas reales. Sin nuevos aceites, permisos, dependencias ni servicios externos.

## 0.1.83 · Estabilidad Android y almacenamiento privado
Validación independiente de registros locales al iniciar: conserva los válidos, aísla los incompletos/duplicados y avisa sin reescribir los datos hasta una operación explícita del usuario. Navegación Atrás protegida frente a pulsaciones simultáneas; liberación de WebView y recuperación limitada a un intento ante terminación del renderizador. Pruebas instrumentadas sobre APK en emulador Android 15 (API 35), con modo avión comprobado, arranque/navegación/imágenes, registros guardados tras recrear la Activity y terminar el renderizador, y registros locales dañados. Flujo de CI con diagnóstico y capturas nativas de la ventana visible de Atlas, protección ante superposiciones del emulador y fondo uniforme en las barras del sistema. Dependencias de pruebas solo en androidTest; sin nuevos permisos ni cambios de catálogo. La validación en dispositivos físicos, revisión editorial y publicación comercial siguen pendientes.

## 0.1.84 · Redacción y accesibilidad de interacción
Contadores coherentes en singular y plural (colección, inicio, selección y glosario). Foco explícito en el título de la pantalla nueva, retorno al control de origen tras cerrar el visor o los ajustes, conservación del foco al cambiar opciones de ambos comparadores y familia de mezclas, y navegación por teclado de los cuestionarios con foco en la respuesta, la retroalimentación y la siguiente pregunta. Mensajes de estado en una región accesible persistente, sin duplicar el aviso visual. Comprobaciones Playwright de 0/1/2 registros, foco, diálogos, teclado y mensajes de estado. Sin cambios en el catálogo, las imágenes ni las referencias; la compatibilidad con tecnologías de asistencia en teléfonos físicos continúa pendiente.

## 0.1.85 · Biblioteca de portadores
Las 30 fichas de portadores comparten el sistema visual editorial del catálogo esencial: tarjetas completamente pulsables, lista y cuadrícula adaptables, preferencia de vista independiente y persistente, filtros plegables con contador, orden por nombre o tipo y estado vacío que permite limpiar la búsqueda. La búsqueda contempla los campos documentados de identidad, parte vegetal, tipo, estado orientativo y nombres de ácidos grasos. Al volver de una ficha se restablecen la búsqueda, los filtros, el desplazamiento y el foco de la tarjeta si sigue disponible; al retirar un favorito de una vista filtrada, se vuelve al encabezado. La biblioteca regresa al inicio, colección o esenciales según su entrada. Incluye regresión Chromium a cinco anchuras y comprobación nativa offline de búsqueda y retorno. No cambia ninguna ficha, imagen, referencia o permiso.

## 0.1.86 · Monografías editoriales ampliadas · primera tanda
Primera tanda: ocho esenciales (lavanda, menta piperita, eucalipto globulus, árbol del té, limón, naranja dulce, bergamota y romero) y cuatro portadores (jojoba, almendra dulce, coco y Rosa canina). Más de 3.100 palabras de redacción original distribuidas en 60 apartados, con fuentes específicas accesibles desde cada apartado y recopiladas en la ficha. Las monografías distinguen identidad, origen/material vegetal y obtención, composición, interés sensorial o cosmético, investigación y riesgos. Nuevo filtro «Con monografía ampliada» en ambas bibliotecas; índice de secciones adaptado a la disponibilidad. Registro editorial y fuentes en `editorial/monographs-186.json`; cobertura inicial de monografías ampliadas: 12/180, sin nuevos aceites, imágenes, modificaciones a las mediciones, permisos ni dependencias. Los perfiles restantes conservan su información previa. Todas las fichas continúan como borradores pendientes de revisión botánica, toxicológica y profesional. La ampliación documental no autoriza la publicación comercial.

## 0.1.87 · Monografías editoriales ampliadas · segunda tanda
Doce fichas existentes ampliadas: lavandín, espliego, tomillo, orégano, clavo, jengibre, incienso (Boswellia sacra), salvia esclarea, argán, oliva, girasol convencional y aguacate. Se añaden 3.046 palabras en 60 apartados, con 13 referencias nuevas y fuentes específicas por apartado. Se distinguen especies próximas, órgano vegetal, muestra analítica y quimiotipo, resina frente a destilado, e ingredientes vegetales frente a sus formulaciones. Cobertura acumulada: 24/180 monografías ampliadas (16 esenciales y 8 portadores); 120 apartados. Manifiesto `editorial/monographs-187.json`. Sin nuevos perfiles, imágenes, cambios en las mediciones, permisos ni dependencias. Se mantiene el bloqueo comercial y la revisión profesional pendiente.

## 0.1.88 · Monografías editoriales ampliadas · tercera tanda
Doce fichas existentes ampliadas: geranio, palmarosa, neroli, petitgrain bigarade, rosa de Damasco, ylang-ylang, pachulí, vetiver, pepita de uva, sésamo, cártamo y karité. 3.077 palabras nuevas, 60 apartados y 14 fuentes específicas nuevas. Se diferencian flores, hojas y cáscara del naranjo, destilados y absolutos, fracciones de ylang-ylang, secado de pachulí y composición de vetiver, y grasas vegetales según variedad y procesado. Los estudios humanos breves se contextualizan, sin indicaciones terapéuticas ni dosis. Cobertura acumulada: 36/180 monografías ampliadas (24 esenciales y 12 portadores), 180 apartados y 9.274 palabras originales. Manifiesto `editorial/monographs-188.json`. Sin nuevos perfiles, imágenes, cambios en mediciones, permisos ni dependencias. Se mantiene la revisión profesional pendiente y el bloqueo comercial.

## 0.1.89 · Monografías editoriales ampliadas · cuarta tanda
Doce fichas existentes ampliadas: manzanilla romana, manzanilla alemana, helicriso italiano, melisa, hierba luisa, hierba limón, citronela de Java, hierba limón de India oriental, borraja, onagra, semilla de calabaza y salvado de arroz. 3.027 palabras nuevas, 60 apartados y 17 referencias nuevas. Se distinguen especies, órganos, obtención, formación de camazuleno durante la destilación, perfiles ricos en citral, sensibilización, formulaciones repelentes evaluadas frente a destilados, ácidos grasos gamma-linolénico y linoleico, contaminantes de borraja, evidencia clínica negativa de onagra y borraja oral en eccema y estabilización del salvado. Cobertura acumulada: 48/180 monografías ampliadas (32 esenciales y 16 portadores), 240 apartados y 12.301 palabras originales. Manifiesto `editorial/monographs-189.json`. Sin nuevos perfiles, imágenes, cambios en mediciones, permisos ni dependencias. Se mantiene la revisión profesional pendiente y el bloqueo comercial.

## 0.1.90 · Monografías editoriales ampliadas · quinta tanda
Doce fichas existentes ampliadas: albahaca dulce, tulsi, mejorana, salvia común y española, laurel, canela de Ceilán de corteza y hoja, linaza, cáñamo de semilla, soja y colza. 3.041 palabras nuevas, 60 apartados y 17 referencias nuevas. Se distinguen órganos, quimiotipos, estragol, metileugenol, tuyona, cinamaldehído y eugenol; se contextualizan los estudios de preparados de hierbas frente a destilados, las grasas poliinsaturadas, la diferencia entre semilla de cáñamo y extractos cannabinoides, alergia a soja y colza baja en erúcico. Cobertura acumulada: 60/180 monografías ampliadas (40 esenciales y 20 portadores), 300 apartados y 15.342 palabras originales. Manifiesto `editorial/monographs-190.json`. Sin nuevos perfiles, imágenes, cambios en mediciones, permisos ni dependencias. Se mantiene la revisión profesional pendiente y el bloqueo comercial.

## 0.1.91 · Monografías editoriales ampliadas · sexta tanda
Doce fichas existentes ampliadas: mandarina, pomelo, lima ácida, yuzu, naranja amarga de cáscara, pummelo, calamondín, cidra mano de Buda, hueso de albaricoque, melocotón y ciruela, y nuez. 3.051 palabras nuevas, 60 apartados y 13 referencias nuevas. Se distinguen identidades y orígenes híbridos de cítricos, cáscara expresada y destilada, furocumarinas, oxidación de limoneno, interacciones del zumo frente a exposición al aceite, estudios aromáticos breves, aceites de semilla frente a semillas crudas con glucósidos cianogénicos, variabilidad de cultivares y riesgo de alergia. Cobertura acumulada: 72/180 monografías ampliadas (48 esenciales y 24 portadores), 360 apartados y 18.393 palabras originales. Manifiesto `editorial/monographs-191.json`. Sin nuevos perfiles, imágenes, cambios en mediciones, permisos ni dependencias. Se mantiene la revisión profesional pendiente y el bloqueo comercial.

## 0.1.92 · Monografías editoriales ampliadas · séptima tanda
Doce fichas existentes ampliadas: cedro del Atlas, Himalaya, Líbano y Virginia, sándalo de India y Australia, marula, kukui, sacha inchi, comino negro, macadamia y avellana. 3.079 palabras nuevas, 60 apartados y 15 referencias nuevas. Se distinguen géneros de cedro, duramen, destilados, extractos y biosíntesis, trazabilidad forestal, ensayos cutáneos de marula y kukui, variabilidad química y dermatitis de contacto de Nigella, y composición y refinado de portadores. Corrección documentada del intervalo de oleico del aceite de avellana: 83,76–84,68 %, a partir de las medias de la tabla 2; el mínimo narrado de 84,08 % omite la muestra blanqueada. Cobertura acumulada: 84/180 monografías ampliadas (54 esenciales y los 30 portadores), 420 apartados y 21.472 palabras originales. Manifiesto `editorial/monographs-192.json`. Sin nuevos aceites, imágenes, permisos ni dependencias. Se mantiene la revisión profesional pendiente y el bloqueo comercial.

## 0.1.93 · Monografías editoriales ampliadas · octava tanda
Doce esenciales existentes ampliados: mirra, incienso de India, frereana y papyrifera, elemí, amyris, copaiba, palo santo, jara, davana, cardamomo y pimienta negra. 3.099 palabras nuevas, 60 apartados y 14 referencias nuevas. Se diferencian resinas enteras, fracciones volátiles, tinturas y absolutos; cuantificación en masa por HPLC de la mirra y áreas GC-FID de muestras de Boswellia, estragol, conservación de B. papyrifera, variabilidad de la copaiba y la davana, semilla frente a pared de cápsula, piperina frente al destilado y límites de los ensayos breves o in vitro. Cobertura acumulada: 96/180 monografías ampliadas (66 esenciales y 30 portadores), 480 apartados y 24.571 palabras originales. Manifiesto `editorial/monographs-193.json`. Sin nuevos aceites, imágenes, cambios en mediciones, permisos ni dependencias. Se mantiene la revisión profesional pendiente y el bloqueo comercial.

## 0.1.94 · Monografías editoriales ampliadas · novena tanda
Doce esenciales existentes ampliados: anís verde, hinojo, zanahoria de semilla, apio de semilla, eneldo de semilla, cilantro de semilla y hoja, comino, alcaravea, angélica de raíz, nuez moscada y macis. 3.006 palabras nuevas, 60 apartados y 17 referencias nuevas. Se distinguen frutos, hojas y raíces, aceites grasos y volátiles, variaciones agronómicas y de madurez, revisión europea del hinojo amargo, fototoxicidad de la raíz de angélica y precauciones por fenilpropenos en nuez moscada y macis. Se enlaza además la corrección de la tabla de apiáceas de 2024. Cobertura acumulada: 108/180 monografías ampliadas (78 esenciales y 30 portadores), 540 apartados y 27.577 palabras originales. Manifiesto `editorial/monographs-194.json`. Sin nuevos aceites, imágenes, cambios en mediciones, permisos ni dependencias. Se mantiene la revisión profesional pendiente y el bloqueo comercial.

## 0.1.95 · Monografías editoriales ampliadas · décima tanda
Doce esenciales existentes ampliados: ciprés mediterráneo, enebro común, pino silvestre, abeto siberiano, alerce siberiano, pícea negra y común, alerce europeo, Douglas, pino de montaña, abeto blanco y pino cembro. 3013 palabras nuevas, 60 apartados y 2 referencias nuevas. Se distinguen identidades botánicas, acículas, ramillas, cortezas, resinas y aceites fijos; análisis de muestras individuales, destilación y extracción con CO₂, fracción líquida y de vapor, métodos de preparación del material y límites de ensayos celulares, microbiológicos y agronómicos. Cobertura acumulada: 120/180 monografías ampliadas (90 esenciales y 30 portadores), 600 apartados y 30.590 palabras originales. Manifiesto `editorial/monographs-195.json`. Sin nuevos aceites, imágenes, cambios en mediciones, permisos ni dependencias. Se mantiene la revisión profesional pendiente y el bloqueo comercial.

## 0.1.96 · Monografías editoriales ampliadas · undécima tanda
Doce esenciales existentes ampliados: niaouli, cajeput, eucalipto radiata, limón, smithii, polybractea, dives, leucoxylon, maidenii y rojo, y melaleucas ericifolia y leucadendra. 3009 palabras nuevas, 60 apartados y 8 referencias nuevas. Se distinguen especies, muestras foliares y de frutos, quimiotipos ricos en cineol o metileugenol, perfiles de piperitona, medicamentos regulados frente a destilados, repelentes OLE/PMD frente al aceite de Corymbia, y límites de ensayos entomológicos, microbiológicos y químicos. Cobertura acumulada: 132/180 monografías ampliadas (102 esenciales y 30 portadores), 660 apartados y 33.599 palabras originales. Manifiesto `editorial/monographs-196.json`. Sin nuevos aceites, imágenes, cambios en mediciones, permisos ni dependencias. Se mantiene la revisión profesional pendiente y el bloqueo comercial.

## 0.1.97 · Monografías editoriales ampliadas · duodécima tanda

Cantueso, hierbabuena, menta de campo, hisopo, ajedrea de montaña, ajedrea de jardín, tomillo cabezudo, tomillo aceitunero, orégano turco, tomillo blanco, serpol y tomillo marroquí: 3001 palabras originales nuevas, 60 apartados, 13 referencias nuevas. Se distinguen perfiles dependientes del lote, ensayos de laboratorio y precauciones específicas; no se atribuyen indicaciones clínicas sin evidencia.

Cobertura acumulada: 144/180 monografías ampliadas (114 esenciales y 30 portadores), 720 apartados y 36.600 palabras originales. Manifiesto `editorial/monographs-197.json`. Sin nuevos aceites, imágenes, cambios en mediciones, permisos ni dependencias. Se mantiene la revisión profesional pendiente y el bloqueo comercial.

## 0.1.98 · Monografías editoriales ampliadas · decimotercera tanda

Salvia griega, orégano compacto, monarda silvestre, hisopo anisado, albahaca africana, menta silvestre, menta acuática, mastranzo, monarda roja, lavanda dentada, pachulí heyneanus y Lippia alba (perfil limoneno-carvona): 2970 palabras originales nuevas, 60 apartados, 9 referencias nuevas. Se distinguen diferentes composiciones, órganos vegetales, modelos de experimentación y precauciones específicas incluyendo compuestos relevantes para seguridad. Sin indicaciones clínicas inferidas de ensayos preclínicos.

Cobertura acumulada: 156/180 monografías ampliadas (126 esenciales y 30 portadores), 780 apartados y 39.570 palabras originales. Manifiesto `editorial/monographs-198.json`. Sin nuevos aceites, imágenes, cambios en mediciones, permisos ni dependencias. Se mantiene la revisión profesional pendiente y el bloqueo comercial.

## 0.1.99 · Monografías editoriales ampliadas · decimocuarta tanda

Litsea, cúrcuma, galanga menor, pimientas rosas molle y brasileña, cubeba, Tagetes minuta, lima dedo australiana, citronela de Ceilán, helicriso de Madagascar, tanaceto azul y pimienta de Jamaica: 3002 palabras originales nuevas, 60 apartados, 14 referencias nuevas. Se distinguen órganos, procedencias y métodos de extracción, además de incorporar precauciones específicas sobre fototoxicidad y constituyentes de interés toxicológico. Se corrige el nombre de la revista de un estudio de 2021 de zingiberáceas (Plants).

Cobertura acumulada: 168/180 monografías ampliadas (138 esenciales y 30 portadores), 840 apartados y 42.572 palabras originales. Manifiesto `editorial/monographs-199.json`. Sin nuevos aceites, imágenes, cambios en mediciones, permisos ni dependencias. Se mantiene la revisión profesional pendiente y el bloqueo comercial.

## 0.1.100 · Monografías editoriales ampliadas · decimoquinta y última tanda

Ravintsara, cedros de Texas, China y África, mirto, enebros oxicedro y marino, abeto balsámico de corteza, hinoki de hojas, mirto limón, mānuka y jengibre blanco de rizoma: 3064 palabras originales nuevas, 60 apartados y 3 referencias nuevas. Se distinguen identidades confundibles, órganos, métodos de extracción, quimiotipos y requisitos de documentación. No se derivan indicaciones clínicas de los ensayos de laboratorio.

Cobertura editorial acumulada: 180/180 monografías ampliadas (150 esenciales y 30 portadores), 900 apartados y 45.636 palabras originales. Manifiesto `editorial/monographs-200.json` (numeración correlativa). La cobertura editorial del 100 % no equivale a aprobación científica, sanitaria o comercial. Se mantiene la revisión profesional pendiente y el bloqueo comercial. No se añaden aceites, imágenes, permisos ni dependencias. Se amplían las pruebas de navegación y referencias a todo el catálogo.

### Acabado premium del lector documental

Búsqueda local dentro de las fichas de esenciales y portadores: encuentra títulos y fragmentos del texto, incluso si se escribe sin tildes; muestra coincidencias resaltadas y lleva al apartado exacto con foco accesible. Excluye notas privadas e inventario. Se integra con navegación Android, modo oscuro y texto ampliado. Se refuerza la jerarquía tipográfica de las monografías y se corrige una aserción antigua del índice que aún distinguía fichas sin ampliación. Sin dependencias ni permisos nuevos.
La caja de búsqueda conserva visibles los controles mientras se recorren los resultados; Escape cierra de forma explícita el cuadro y devuelve el foco al acceso de búsqueda.

## 0.1.101 · Primera revisión de precisión editorial

Revisión documental de 34 apartados de las primeras 12 monografías ampliadas: lavanda, menta piperita, eucalipto, árbol del té, limón, naranja dulce, bergamota, romero, jojoba, almendra, coco y rosa mosqueta. Se aclaran materiales estudiados, resultados no significativos, incertidumbre clínica, alcance regulatorio, intoxicación y alérgenos, así como procesos y perfiles concretos de los aceites vegetales. Dos referencias nuevas; se integra el registro de los motivos de revisión en `editorial/review-201.json` y se actualiza el manifiesto original `editorial/monographs-186.json`. Sin ampliación del catálogo ni cambios en fotografías, medidas químicas, permisos o dependencias.

Total editorial: 180/180 fichas, 900 apartados y 45.674 palabras originales (+38 tras la revisión). La revisión documental de los apartados modificados no sustituye una evaluación profesional, clínica, legal o comercial independiente. Se mantiene el bloqueo comercial pendiente.

## 0.1.102 · Segunda revisión de precisión editorial

Revisión documental de 22 apartados de 12 fichas adicionales (lavandín, espliego, tomillo, orégano, clavo, jengibre, incienso, esclarea, argán, oliva, girasol y aguacate). Se aclara la comparación intraindividual de oliva y girasol, el estudio de elasticidad del argán, los resultados de penetración de aceites y el contexto de la investigación comercial del aguacate. Se añade documentación pertinente sobre el lavandín, toxicidad de alcanfor y eugenol, variación compositiva de esclarea y límites de las evaluaciones regulatorias. Siete fuentes nuevas. Registro en `editorial/review-202.json`, manifiesto actualizado `editorial/monographs-187.json`. En conjunto: 24 fichas y 56 apartados revisados, 180/180 fichas ampliadas, 900 apartados y 45.818 palabras originales. Sin nuevos aceites, fotos, permisos, dependencias ni recomendaciones de dosificación. Revisión profesional independiente pendiente.

### Corrección de foco del lector (0.1.102)

La prueba nativa de Android evidenció que el evento diferido de cierre del diálogo podía restaurar el foco al buscador después de saltar a otra sección. Se centraliza el cierre de los tres diálogos del atlas y se restaura el foco de forma síncrona; la selección de una coincidencia conserva el foco del destino. Cierre por botón, Atrás y Escape. Nuevas regresiones web y Android esperan explícitamente al evento de cierre y comprueban que no sobrescribe la navegación posterior.

## 0.1.103 · Tercera revisión de precisión editorial

Revisión documental de 27 apartados de 12 fichas adicionales: geranio, palmarosa, neroli, petitgrain, rosa de Damasco, ylang-ylang, pachulí, vetiver, pepita de uva, sésamo, cártamo y karité. La revisión aclara la discrepancia entre el resumen y las tablas del estudio de Cymbopogon, los abandonos y resultados no significativos del ensayo de neroli, los límites del metaanálisis de rosa, las reacciones epicutáneas documentadas, el estudio de formulación mixta de cártamo y las fracciones de karité. Se añaden cinco referencias y se corrigen dos metadatos bibliográficos de citas existentes, sin cambiar los valores químicos de la aplicación. Registro en `editorial/review-203.json`; manifiesto `editorial/monographs-188.json`. En conjunto: 36 fichas y 83 apartados revisados, 180/180 fichas ampliadas, 900 apartados y 45.959 palabras originales. Sin nuevos aceites, fotos, permisos, dependencias ni recomendaciones de dosificación. Evaluación profesional independiente pendiente.

### 0.1.104 · Cuarta revisión de precisión editorial

- 12 fichas adicionales revisadas documentalmente (48 de 180 acumuladas), 28 bloques reajustados (111 acumulados).
- 46.486 palabras originales en los 900 bloques; 150 aceites esenciales y 30 portadores sin cambios de catálogo.
- 4 nuevas referencias; alcance de monografías EMA, reservas del SCCS sobre citral, comparación de especies y vías de empleo, recomendaciones AEMPS, evidencia oral y controles de portadores.
- Auditoría reproducible: `editorial/review-204.json`. No equivale a validación sanitaria profesional.

### 0.1.105 · Quinta revisión de precisión editorial

- 12 fichas adicionales revisadas documentalmente (60 de 180 acumuladas), 27 bloques reajustados (138 acumulados).
- 47.015 palabras originales en los 900 bloques; 150 aceites esenciales y 30 portadores sin cambios de catálogo.
- 6 nuevas referencias: monografías finales EMA, actualización IARC, ensayo clínico de salvia española, y comparaciones químicas contextualizadas.
- Auditoría reproducible: `editorial/review-205.json`. No equivale a validación sanitaria profesional.

### 0.1.106 · Sexta revisión de precisión editorial

- 12 fichas adicionales revisadas documentalmente (72 de 180 acumuladas), 29 bloques reajustados (167 acumulados).
- 47.609 palabras originales en los 900 bloques; 150 aceites esenciales y 30 portadores sin cambios de catálogo.
- 6 nuevas referencias: furocumarinas y expresión, normas IFRA, ensayos de yuzu, alergia de contacto y etiquetado europeo, más caracterización de aceites de semillas.
- Auditoría reproducible: `editorial/review-206.json`. No equivale a validación sanitaria profesional.

- Corrección de la prueba visual: se explicita la fototoxicidad en pummelo, calamondín y mano de Buda, conservando el criterio de interfaz.

### 0.1.107 · Séptima revisión de precisión editorial

- 12 fichas adicionales revisadas documentalmente (84 de 180 acumuladas), 25 bloques reajustados (192 acumulados).
- 48.079 palabras originales en los 900 bloques; 150 aceites esenciales y 30 portadores sin cambios de catálogo.
- 3 referencias nuevas y una corrección bibliográfica. Autenticidad y conservación de maderas, ensayos de portadores, alergias y control de fabricación.
- Auditoría reproducible: `editorial/review-207.json`. No equivale a validación sanitaria profesional.

### 0.1.108 · Octava revisión de precisión editorial

- 12 monografías de aceites esenciales de resinas, maderas y especias; 25 bloques auditados y tres referencias nuevas verificadas.
- Diferenciación entre tinturas, oleorresinas, absolutos, extractos y aceites esenciales; precisiones en el análisis de mirra, comparación de palo santo y fases florales de davana.
- Corrección de la atribución de los ensayos biológicos de cardamomo (extractos acuosos y etanólicos, no el aceite). Contextualización del estudio de pimienta y deseo de fumar con las directrices de la OMS.
- 96 fichas revisadas documentalmente de 180: 66 esenciales y 30 portadores; 217 bloques auditados acumulados, 900 bloques originales y 48.507 palabras originales. Catálogo inalterado.
- Auditoría reproducible: `editorial/review-208.json`. Pendiente de revisión profesional independiente.

### 0.1.109 · Novena revisión de precisión editorial

- 12 monografías de apiáceas, nuez moscada y macis; 25 bloques auditados, tres referencias nuevas y una corrección bibliográfica.
- Precisión de contraindicaciones de medicamentos de anís y evaluación europea del hinojo amargo; alergia alimentaria al apio y precaución biliar de alcaravea, sin trasladar instrucciones al aceite concentrado.
- Comparaciones de composición y órganos en zanahoria, eneldo, cilantro, comino, angélica y Myristica fragrans; distinción de perfiles lipídicos, rendimientos de extracción y señales conjuntas de cromatografía.
- 108 fichas revisadas documentalmente de 180: 78 esenciales y 30 portadores; 242 bloques auditados acumulados, 900 bloques originales y 49.009 palabras originales. Catálogo inalterado.
- Auditoría reproducible: `editorial/review-209.json`. Pendiente de revisión profesional independiente.

### 0.1.110 · Décima revisión de precisión editorial

- 12 monografías de coníferas; 25 bloques auditados, cuatro referencias nuevas y una corrección bibliográfica.
- Precisión de la evaluación medicinal europea de enebro; separación de ensayos celulares, microbiológicos y agronómicos de la eficacia clínica.
- Comparaciones de tejidos, extracción, preparaciones, fase líquida y vapor; identificación botánica y distribución de Douglas y pino cembro.
- 120 fichas revisadas documentalmente de 180: 90 esenciales y 30 portadores; 267 bloques auditados acumulados, 900 bloques originales y 49.515 palabras originales. Catálogo inalterado.
- Auditoría reproducible: `editorial/review-210.json`. Pendiente de revisión profesional independiente.

### 0.1.111 · Undécima revisión de precisión editorial

- 12 monografías de eucaliptos y melaleucas; 26 bloques auditados, seis referencias nuevas y una corrección bibliográfica.
- Frecuencia de quimiotipos de niaouli, perfiles distintos por órgano y procedencia, nomenclatura botánica contrastada y resultado negativo de microdilución de Melaleuca ericifolia.
- Distinción de destilados, medicamentos de eucalipto y repelentes OLE/PMD; fuentes EMA, AEMPS y asesoramiento toxicológico oficial español, sin pautas caseras de administración.
- 132 fichas revisadas documentalmente de 180: 102 esenciales y 30 portadores; 293 bloques auditados acumulados, 900 bloques originales y 50.050 palabras originales. Catálogo inalterado.
- Auditoría reproducible: `editorial/review-211.json`. Pendiente de revisión profesional independiente.

### 0.1.112 · Duodécima revisión de precisión editorial

- 12 monografías de lamiáceas; 30 bloques auditados y 4 nuevas referencias.
- Contraste entre el resumen y la tabla 1 del artículo de PLOS ONE para Satureja montana y S. hortensis, sin armonizar cifras incompatibles ni presentarlas como dos estudios independientes.
- Nuevos datos cuantitativos de cultivares, órganos, rendimientos y quimiotipos; sinónimos de Thymbra capitata contrastados con Kew; receptor sensorial de mentol sustentado por fuente primaria.
- Diferencia entre medicamentos evaluados por EMA y destilados aromáticos; citotoxicidad experimental y advertencias infantiles documentadas por BfR.
- 144 fichas revisadas documentalmente de 180: 114 esenciales y 30 portadores; 323 bloques auditados acumulados, 900 bloques originales y 50.908 palabras originales. Catálogo inalterado.
- Auditoría reproducible: `editorial/review-212.json`. Pendiente de revisión profesional independiente.

### 0.1.113 · Decimotercera revisión de precisión editorial

- 12 monografías; 28 bloques auditados y 4 nuevas referencias.
- Datos por muestra y cultivar, sinonimia botánica contrastada con Kew, diferencias entre perfiles de monardas y albahaca africana, y resultados negativos de correlación en pachulí de Heyne.
- Advertencia explícita sobre el ftalato de dietilo que figura en la tabla del estudio de tres mentas de 2026, sin presumir su origen; discrepancia decimal del mastranzo en Foods 2023; distinción entre predicciones de toxicidad y pruebas experimentales.
- 156 fichas revisadas documentalmente de 180: 126 esenciales y 30 portadores; 351 bloques auditados acumulados, 900 bloques originales y 51.766 palabras originales. Catálogo inalterado.
- Auditoría reproducible: `editorial/review-213.json`. Pendiente de revisión profesional independiente.

### 0.1.114 · Anexo de precisión editorial

- Seis bloques adicionales de fichas ya auditadas, sin contabilizar nuevos perfiles. Se precisan discrepancias del artículo de Agastache y el signo de la correlación en Pogostemon, cuyos resultados negativos animales se hacen explícitos.
- Se distinguen aislados clínicos y alimentarios, interacción aditiva y diferentes técnicas de extracción, identificación cromatográfica y materia prima.
- 156/180 fichas revisadas, 357 bloques auditados acumulados, 900 bloques originales y 51.945 palabras originales. Auditoría: `editorial/review-214-supplement.json`. Pendiente de revisión profesional independiente.

## 0.1.115 · Decimocuarta revisión documental del catálogo
Se revisan doce perfiles esenciales (litsea, cúrcuma, galanga, dos pimientas rosas, cubeba, tagetes, lima dedo, citronela de Ceilán, helicriso de Madagascar, tanaceto azul y pimienta de Jamaica). 29 bloques auditados, cuatro enlaces documentales adicionales y una identificación bibliográfica corregida. Se distinguen los órganos vegetales, las discrepancias internas de las publicaciones, las evaluaciones toxicológicas de sustancias concretas y los límites de los resultados de laboratorio. Cobertura acumulada: 168 de 180 perfiles (138 esenciales y 30 portadores), 386 bloques revisados documentalmente, 52.691 palabras originales en 900 apartados. Restan doce perfiles para esta ronda documental; sigue pendiente la revisión profesional independiente y permanece bloqueada la publicación comercial.

## 0.1.116 · Primera ronda documental completa
Los doce perfiles esenciales restantes incorporan 29 bloques revisados y cinco referencias adicionales. Se documentan discrepancias internas de tablas (enebros y jengibre blanco), la identidad discutida del cedro chino comercial, la extracción supercrítica en un estudio de cedro de Texas, y resultados específicos por muestra y método. **Cobertura de esta primera ronda: 180/180 perfiles (150 esenciales y 30 portadores), 415 bloques revisados documentalmente y 53.167 palabras originales en 900 apartados.** Esta cobertura no equivale a una auditoría clínica ni implica que cada uno de los 900 bloques haya sido verificado exhaustivamente; quedan pendientes la revisión profesional independiente, las comprobaciones transversales de seguridad y el control previo a publicación comercial, que permanece bloqueada.

## 0.1.117 · Centro de seguridad y biblioteca de fuentes
Se reorganiza la consulta responsable con contactos oficiales de emergencia (112) y Servicio de Información Toxicológica español, instrucciones básicas verificadas ante exposiciones accidentales, prevención doméstica y límites de la interpretación de evidencia. Cinco referencias institucionales añadidas. La biblioteca de fuentes, antes plana, pasa a disponer de búsqueda local por nombre del aceite, especie, autor, institución, título, URL o DOI si están indexados, con resultados paginados de 24 en 24 y atribución al número de fichas que citan cada referencia. Se conservan las 180 monografías, 900 apartados y 53.167 palabras de la primera ronda documental. No se implementan llamadas automáticas, diagnóstico, dosificación ni autorización de uso. La publicación comercial sigue bloqueada hasta revisión profesional independiente.

## 0.1.118 · Monografía de lectura en profundidad: lavanda verdadera
Primera ficha de edición ampliada: 12 capítulos, 2.197 palabras originales de cuerpo, nueve referencias nuevas, índice interno accesible, enlaces bibliográficos por capítulo, búsqueda de todos los párrafos y cifras analíticas con sus contextos. La información ampliada se integra en la ficha existente y no altera los 180 perfiles documentados ni los registros de la revisión anterior. El modelo editorial queda preparado para extenderse a los demás aceites, sin declarar una ficha ampliada hasta que sus capítulos estén redactados y comprobados. Se mantiene la revisión profesional independiente pendiente y el bloqueo de la publicación comercial.

### Edición visual de lavanda
Ocho recreaciones fotográficas editoriales originales para los capítulos de paisaje, historia, botánica, cultivo, destilación, investigación, autenticidad y conservación. Imágenes WebP de 1200 × 675, con descripciones accesibles, dimensiones reservadas y carga diferida. Las galerías de especies y afinidades reutilizan diez imágenes del catálogo existente. Las imágenes son generadas por IA: no son pruebas de identificación botánica, documentación de un estudio real ni instrucciones de uso. La procedencia, prompts y huellas SHA-256 se registran en `editorial/lavanda-image-provenance.json`.

## 0.1.119 · Segunda monografía en profundidad: árbol del té
Melaleuca alternifolia: 12 capítulos y 2.315 palabras de cuerpo, ocho referencias nuevas (flora australiana, norma ISO 4730:2025, revisión sistemática de 46 artículos, ensayos originales y autenticación quiral). Siete imágenes editoriales WebP independientes con procedencia y texto alternativo; dos galerías con nueve ilustraciones del catálogo. Las tablas de química, investigación y autenticidad se vinculan al perfil concreto para evitar trasladar datos entre especies. Se conservan las 180 fichas documentadas y la monografía de lavanda: 24 capítulos y 4.512 palabras de lectura en profundidad en conjunto. No se formulan dosis ni recomendaciones de tratamiento. Publicación comercial pendiente de revisión profesional.

## 0.1.120 · Tercera monografía en profundidad: menta piperita
Mentha × piperita: doce capítulos, 2.564 palabras originales de cuerpo, nueve referencias nuevas, seis recreaciones fotográficas editoriales WebP de 1200 × 675 trazables y dos galerías con diez imágenes existentes. Biología de los tricomas, propagación vegetativa, receptor del frío TRPM8, resultados principales y secundarios del ensayo de Weerts y control cromatográfico y quimiométrico de autenticidad. Tres tablas con datos específicos de muestras y estudios, límites y contexto. Se conservan las 180 fichas documentadas y las dos monografías ampliadas previas: 36 capítulos y 7.076 palabras originales en lectura profunda. No hay pautas de consumo o tratamiento. La edición visual es recreada por IA, no documentación clínica ni método de identificación. La publicación comercial continúa pendiente de revisión profesional independiente.

## 0.1.121 · Cuarta monografía en profundidad: eucalipto globulus
Eucalyptus globulus: doce capítulos, 2.603 palabras originales de cuerpo, ocho referencias nuevas, siete recreaciones fotográficas editoriales WebP de 1200 × 675 trazables y dos galerías con nueve imágenes existentes. Heteroblastia, historia y trazabilidad forestal, diferencia entre destilación y oleorresinas, composición de una muestra, controles de calidad y distinción entre estudios del cineol y evidencia del aceite completo. Tres tablas con datos específicos de muestras y estudios, límites y contexto. Se conservan las 180 fichas documentadas y las tres monografías ampliadas previas: 48 capítulos y 9.679 palabras originales en lectura profunda. No hay pautas de consumo o tratamiento. La edición visual es recreada por IA, no documentación clínica ni método de identificación. La publicación comercial continúa pendiente de revisión profesional independiente.

## 0.1.122 · Quinta monografía en profundidad: romero
Salvia rosmarinus (Rosmarinus officinalis): doce capítulos, 2.521 palabras originales de cuerpo, once referencias nuevas, siete recreaciones fotográficas editoriales WebP de 1200 × 675 trazables y dos galerías con diez imágenes existentes. Revisión taxonómica, diferencias entre hoja, extracto y destilado, rendimiento específico del estudio de destilación, cinco grupos químicos de Satyal et al. y cuatro perfiles de otro estudio, resultados de cognición y ensayo de alopecia con sus límites. Cuatro tablas específicas del perfil. Se conservan las 180 fichas documentadas y las cuatro monografías ampliadas previas: 60 capítulos y 12.200 palabras originales en lectura profunda. No hay pautas de consumo o tratamiento. La edición visual es recreada por IA, no documentación clínica ni método de identificación. La publicación comercial continúa pendiente de revisión profesional independiente.

## 0.1.123 · Sexta monografía en profundidad: limón
Citrus × limon: doce capítulos, 2.943 palabras originales de cuerpo, diez referencias nuevas, siete recreaciones fotográficas editoriales WebP 1200 × 675 trazables y dos galerías con diez imágenes existentes. Origen híbrido, anatomía de la cáscara, cultivo, expresión frente a destilación, identidad de preparaciones, composición y referencia farmacopéica, fototoxicidad, evidencia clínica con sus límites y conservación. Tres tablas específicas del perfil. Las seis monografías ampliadas suman 72 capítulos y 15.143 palabras de cuerpo, manteniendo las 180 fichas documentadas. La edición visual es recreada por IA. No hay pautas de consumo o tratamiento. La publicación comercial continúa pendiente de revisión profesional independiente.

## 0.1.124 · Séptima monografía en profundidad: bergamota
Citrus bergamia (tratamiento taxonómico Kew: Citrus × limon): doce capítulos, 2.917 palabras originales, nueve nuevas referencias, siete recreaciones fotográficas editoriales WebP 1200 × 675 trazables, dos galerías con diez imágenes existentes y tres tablas específicas. Patrimonio de perfumería, historia de la expresión, DOP calabresa, identidad de preparaciones, intervalos compositivos y fracciones del informe EMA, fototoxicidad y evaluación de productos fraccionados, autenticidad y alcance del estudio cruzado de 2015. Las siete monografías ampliadas suman 84 capítulos, 18.060 palabras de cuerpo y 49 imágenes nuevas, conservando las demás fichas. Sin pautas de consumo o tratamiento. La edición visual es recreada por IA. La publicación comercial continúa pendiente de revisión profesional independiente.

## 0.1.125 · Octava monografía en profundidad: incienso de Omán
Boswellia sacra: doce capítulos, 2.903 palabras originales, nueve nuevas referencias, siete recreaciones fotográficas editoriales WebP 1200 × 675 trazables, dos galerías con diez imágenes existentes y cuatro tablas específicas. Patrimonio de Omán, identidad botánica y nomenclatura, recolección, destilación y diferencias químicas con extractos, rendimiento y áreas cromatográficas de muestras, conservación en Dhofar, autenticidad y alcance de la evidencia. Las ocho monografías ampliadas suman 96 capítulos, 20.963 palabras de cuerpo y 56 imágenes nuevas. Sin pautas de consumo o tratamiento. La edición visual es recreada por IA. La publicación comercial continúa pendiente de revisión profesional independiente.

## 0.1.126 · Novena monografía en profundidad: manzanilla alemana
Matricaria chamomilla: doce capítulos, 2.918 palabras originales, nueve nuevas referencias, siete recreaciones fotográficas editoriales WebP 1200 × 675 trazables, dos galerías con diez imágenes existentes y cuatro tablas específicas. Historia y nomenclatura, receptáculo hueco frente al de manzanilla romana, cultivo, transformación de matricina en camazuleno, destilación frente a extractos, intervalos del estudio de trece muestras, alcance de las evaluaciones EMA y de un ensayo con extracto oral, alergia y autenticidad. Las nueve monografías ampliadas suman 108 capítulos, 23.881 palabras y 63 imágenes nuevas. Sin pautas de consumo o tratamiento. La edición visual es recreada por IA. La publicación comercial continúa pendiente de revisión profesional independiente.

## 0.1.127 · Décima monografía en profundidad: manzanilla romana
Chamaemelum nobile: doce capítulos, 2.897 palabras originales, diez nuevas referencias, siete recreaciones fotográficas editoriales WebP 1200 × 675 trazables, dos galerías con diez imágenes existentes y cuatro tablas específicas. Jardines aromáticos, cultivares, diferencias botánicas y químicas frente a la matricaria, fases de crecimiento, fracciones de destilación, muestra eslovaca rica en ésteres, alcance de la monografía EMA de flor, ficha pública ISO 24600:2025 y seguridad. Las diez monografías ampliadas suman 120 capítulos, 26.778 palabras y 70 imágenes nuevas. Sin pautas de consumo o tratamiento. La edición visual es recreada por IA. La publicación comercial continúa pendiente de revisión profesional independiente.

## 0.1.128 · Undécima monografía en profundidad: ylang-ylang
Cananga odorata: doce capítulos, 2.901 palabras originales, once referencias nuevas, siete recreaciones fotográficas editoriales WebP 1200 × 675 trazables, dos galerías con diez imágenes existentes y cuatro tablas específicas. Distribución, flores, cultivos, maduración, Extra/I/II/III y completo, análisis comparativo de dos fracciones de Mayotte, dos ensayos en voluntarios sanos, distinción frente a cananga, alergia de contacto. Las once monografías ampliadas suman 132 capítulos, 29.679 palabras y 77 imágenes nuevas. Sin pautas de consumo o tratamiento. La edición visual es recreada por IA. La publicación comercial continúa pendiente de revisión profesional independiente.

## 0.1.129 · Duodécima monografía en profundidad: rosa de Damasco
Rosa × damascena: doce capítulos, 2.925 palabras originales, trece referencias nuevas, siete recreaciones fotográficas editoriales WebP 1200 × 675 trazables, dos galerías con diez imágenes existentes y cuatro tablas específicas. Genealogía de variedades antiguas, cosecha, rendimiento documentado en IGP búlgara, destilación frente a extracción, cuatro materias aromáticas, química de dos lugares de cultivo, estearoptenos, evidencia de distintos preparados, autenticidad e ISO 9842:2024. Las doce monografías ampliadas suman 144 capítulos, 32.604 palabras y 84 imágenes nuevas. Sin pautas de consumo o tratamiento. La edición visual es recreada por IA. La publicación comercial continúa pendiente de revisión profesional independiente.

## 0.1.130 · Decimotercera monografía en profundidad: neroli
Citrus × aurantium: trece capítulos, 3.192 palabras originales, once referencias nuevas, siete recreaciones fotográficas editoriales WebP 1200 × 675 trazables, dos galerías con diez imágenes existentes y cuatro tablas específicas. Historia mediterránea, botánica, flor/hoja/cáscara, cosecha, rendimiento con unidades explícitas, aceite/hidrolato/absoluto, análisis de cuatro órganos griegos, ensayo de Choi de 2014 con pérdidas y resultados hormonales no significativos, alcance ISO y seguridad. Las trece monografías ampliadas suman 157 capítulos, 35.796 palabras y 91 imágenes nuevas. Sin pautas de consumo o tratamiento. La edición visual es recreada por IA. La publicación comercial continúa pendiente de revisión profesional independiente.

## 0.1.131 · Decimocuarta monografía en profundidad: geranio aromático
Pelargonium graveolens y Grupo Rosat: trece capítulos, 3.265 palabras originales, dieciséis referencias nuevas, siete recreaciones fotográficas editoriales WebP 1200 × 675 trazables, dos galerías con diez imágenes existentes y cuatro tablas específicas. Identidad de especies e híbridos, historia de Grasse, tricomas y biosíntesis, clonación, condiciones de cultivo, destilación e hidrolato, química de la muestra tunecina y variación de cultivares en India, límites del ensayo hospitalario e ISO 4731:2012. Las catorce monografías ampliadas suman 170 capítulos, 39.061 palabras y 98 imágenes nuevas. Sin pautas de consumo o tratamiento. La edición visual es recreada por IA; la comercialización requiere revisión profesional independiente.

## 0.1.132 · Decimoquinta monografía en profundidad: palmarosa
Cymbopogon martini: trece capítulos, 3.123 palabras originales, dieciséis referencias nuevas, siete recreaciones fotográficas editoriales WebP 1200 × 675 trazables, dos galerías con diez imágenes existentes y cuatro tablas específicas. Identidad de la gramínea y var. motia, cultivo y desarrollo floral, comparación de hojas y raíces, destilación, geraniol y acetato de geranilo, lectura crítica de la discrepancia del resumen de Dangol et al., cromatografía quiral e ISO 4727:2021. Las quince monografías ampliadas suman 183 capítulos, 42.184 palabras y 105 imágenes nuevas. Sin pautas de consumo o tratamiento. La edición visual es recreada por IA; la comercialización requiere revisión profesional independiente.

## 0.1.133 · Decimosexta monografía en profundidad: pachulí
Pogostemon cablin: trece capítulos, 3.450 palabras originales, veinte referencias nuevas, siete recreaciones fotográficas editoriales WebP 1200 × 675 trazables, dos galerías con diez imágenes existentes y cinco tablas específicas. Identidad y comercio textil, morfología, glándulas de acumulación internas, cosecha, secado, diferencias entre hojas y tallos, destilación, tipos químicos de pogostona y patchoulol, cinco lotes evaluados por EFSA, límites del ensayo en personal de urgencias e ISO 3757:2002. Las dieciséis monografías ampliadas suman 196 capítulos, 45.634 palabras y 112 imágenes nuevas. Sin pautas de consumo o tratamiento. La edición visual es recreada por IA; la comercialización requiere revisión profesional independiente.

## 0.1.134 · Decimoséptima monografía en profundidad: vetiver
Chrysopogon zizanioides: trece capítulos, 3.301 palabras originales, veintiuna referencias nuevas, siete recreaciones fotográficas editoriales WebP 1200 × 675 trazables, dos galerías con diez imágenes existentes y seis tablas específicas. Identidad y cultivares, historia de las raíces aromáticas, morfología, microbiota radicular, conservación de suelos, rendimiento según cosecha, destilación, química de sesquiterpenos, olfatometría, límites de la investigación animal e in vitro, autenticidad mediante RMN y otras técnicas, ISO 4716:2013 y distinción del vetiver acetilado. Las diecisiete monografías ampliadas suman 209 capítulos, 48.935 palabras y 119 imágenes nuevas. Sin pautas de consumo o tratamiento. La edición visual es recreada por IA; la comercialización requiere revisión profesional independiente.
