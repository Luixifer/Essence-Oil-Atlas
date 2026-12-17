# Essence Oil Atlas · LUSAN STUDIOS

Prototipo en desarrollo para Android (API 26+, target/compile 36), interfaz HTML local empaquetada en WebView, sin permiso INTERNET, con favoritos, notas, inventario, comparador, búsqueda, filtros y calculadora matemática. Ningún dato se envía a servidores. Los enlaces a fuentes se abren en navegador externo. El catálogo actual incorpora 150 aceites esenciales, 30 portadores y 181 recreaciones editoriales generadas por IA (180 fichas y portada), optimizadas como WebP. Incluye 200 composiciones conceptuales, 30 lecciones y 300 preguntas. No son referencias verificadas para identificar especies.

## 0.1.74 · Primera refinación de experiencia
El catálogo se mantiene en 150 aceites esenciales y 30 portadores. Inicio editorial organizado por tareas, búsqueda directa, tarjetas de catálogo táctiles completas, filtros desplegables, vistas lista/cuadrícula persistentes y retorno a la posición del catálogo al volver de una ficha. Se comprueba diseño adaptable a anchuras de 320–768 px y se mantienen las advertencias editoriales. Las imágenes e información botánica no se modifican en esta versión.

## 0.1.75 · Documentación química de fichas existentes
Se revisan siete perfiles ya incluidos: eucalipto globulus, naranja dulce, bergamota, neroli, petitgrain bigarade, alcaravea y enebro común. Cuatro perfiles incorporan selección de valores de análisis publicados, con parte vegetal, extracción, contexto y localización de los datos; tres incorporan identificación cualitativa de informes EMA, sin convertir rangos en mediciones. La cobertura pasa a 120/150 (32 cuantitativos, 88 exclusivamente cualitativos, 30 pendientes). Las referencias y limitaciones quedan registradas en `editorial/quality-chemistry-175.json`. Sin ampliación del catálogo ni cambios de imágenes. Revisión profesional botánica y seguridad aún pendiente.

## Ejecutar
Abre `app/src/main/assets/index.html` en un navegador moderno para probar la interfaz. Para Android, instala JDK 17, Android SDK 36 y Gradle 8.13; ejecuta `gradle :app:assembleDebug`. La acción incluida genera APK debug y ejecuta lint. No hay Gradle wrapper; el flujo CI instala Gradle. GitHub Actions registra las compilaciones Android y las pruebas de integridad; Mobile UI previews valida la interfaz con Playwright y Chromium. Consulta el estado de cada commit antes de considerarlo validado. Verificar los requisitos Play vigentes antes de publicar.

## Publicación
Precio propuesto: 4,95 € pago único, aplicación de pago en Play Console; no requiere facturación interna si todo está incluido. No hay garantía de ventas. La tarea bundleRelease está bloqueada deliberadamente hasta revisión editorial profesional y botánica, referencias específicas, derechos fotográficos, pruebas Android y aprobación de producto. No comercializar esta demo. Las referencias enlazadas sirven como punto de partida; no validan por sí solas identidad, composición o seguridad de cada aceite. No se ofrecen dosis, recetas terapéuticas ni diagnósticos. Antes de liberar la calculadora, validar alcance y advertencias con experto y verificar políticas de salud de Play.

## Próximos hitos
1. Fotografías originales/licenciadas y trazabilidad por especie. 2. Catálogo revisado y monografías con fuente por campo, método y quimiotipo. 3. Aceites portadores, diario aromático, comparación y academia con contenido revisado. 4. Pruebas de accesibilidad, modo oscuro, pantallas y persistencia en Android real. 5. Política de privacidad, ficha Play, derechos y revisión comercial.
