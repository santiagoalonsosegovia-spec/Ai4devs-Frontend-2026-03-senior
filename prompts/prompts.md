# Prompts SIAS — Frontend Kanban de Candidatos

---

## Tabla de prompts

| # | Título | Modo | Herramienta |
|---|--------|------|-------------|
| A | Explorar repo: estructura, convenciones y plan | ASK + PLAN | VS Code + Claude Code · panel chat |
| B | Calidad: linter, formateador y documentación | ASK + AGENT | VS Code + Claude Code · panel chat |
| C | Verificar backend y contrato de API seguro | ASK | VS Code + Claude Code · panel chat + terminal integrada |
| D1 | Mockup visual + diseño UX/UI | AGENT | claude.ai · navegador · fuera de VS Code |
| D2 | Extraer código del mockup para VS Code | ASK | claude.ai · misma conversación de D1 |
| E | Accesibilidad AA: plan e implementación | PLAN + AGENT | VS Code + Claude Code · panel chat |
| F | Implementar el componente Kanban | AGENT | VS Code + Claude Code · modo agente |
| G | Verificar y completar responsive móvil | AGENT | VS Code + Claude Code · modo agente |
| H | Auditoría de estructura post-implementación | ASK | VS Code + Claude Code · panel chat |
| I | Auditoría KISS: simplificar sin perder calidad | ASK + AGENT | VS Code + Claude Code · panel chat |
| J | Auditoría de librerías y ecosistema | ASK | VS Code + Claude Code · panel chat |
| K | Internacionalización (i18n) | ASK + AGENT | VS Code + Claude Code · panel chat |
| L | Auditoría, medición y optimización de rendimiento | ASK + AGENT | VS Code + Claude Code · panel chat y modo agente |
| N | Seguridad y security review con IA | ASK + AGENT | VS Code + Claude Code · panel chat |
| O | Tests, calidad y auditoría de accesibilidad final | AGENT | VS Code + Claude Code · modo agente |

> **Nota sobre D1 y D2:** son dos pasos dentro de la misma sesión de claude.ai.
> D2 depende de aprobar el mockup de D1, por lo que no pueden fusionarse en un único prompt.

---

## PROMPT A — Explorar repo: estructura, convenciones y plan
**Modo: ASK + PLAN · VS Code + Claude Code, panel chat**

```
Antes de responder, lee y analiza estos archivos del proyecto:
- La estructura completa de carpetas del frontend
- package.json del frontend
- tsconfig.json si existe
- El archivo principal de rutas (App.tsx, router.tsx, routes.tsx o similar)
- Dos o tres componentes de página existentes de distintas carpetas
- El archivo de estilos global si existe

Este prompt se ejecuta ANTES de implementar nada nuevo.
No escribas código todavía.

--- FASE 1: AUDITORÍA DE ESTRUCTURA Y CONVENCIONES ---

1. ORGANIZACIÓN DE CARPETAS:
   - ¿La estructura es por feature o por capa?
   - ¿Es consistente o hay mezcla de ambos enfoques?
   - ¿Dónde viven: componentes compartidos, hooks, tipos
     TypeScript, utilidades, servicios de API?
   - ¿Existe ya una página de posiciones? ¿Cuál es su ruta?

2. STACK Y FRAMEWORK:
   - ¿Qué framework y versión de React se usa?
   - ¿Qué sistema de routing se usa y cómo se definen las rutas?
   - ¿Existe sistema de diseño o librería de componentes
     (MUI, Tailwind, Radix, shadcn/ui)?
   - ¿Hay cliente HTTP configurado (axios, react-query, SWR)?
   - ¿Cómo se gestiona el estado global, si lo hay?

3. TYPESCRIPT:
   - ¿El proyecto usa TypeScript? ¿Qué versión?
   - ¿Está en modo strict en tsconfig.json?
     (strict: true, noImplicitAny: true, strictNullChecks: true)
   - ¿Hay archivos .js mezclados con .ts/.tsx?
   - ¿Los tipos están centralizados o dispersos?
   - ¿Se usan any en el código existente?

4. MODULARIDAD Y PATRONES:
   - ¿Los componentes existentes tienen responsabilidad única
     o mezclan UI, lógica y llamadas API?
   - ¿Hay componentes que superen las 150 líneas?
   - ¿Hay custom hooks ya definidos? ¿Siguen algún patrón?
   - ¿Se usa algún patrón reconocible (compound components,
     provider pattern, container/presenter)?

5. CONVENCIONES DE NOMENCLATURA:
   - ¿Los componentes usan PascalCase?
   - ¿Los hooks empiezan por use?
   - ¿Los archivos de tipos terminan en .types.ts?
   - ¿Los tests están junto al componente o en carpeta separada?

6. TESTS Y CALIDAD:
   - ¿Hay tests configurados? ¿Qué runner y librería de testing?
   - ¿Hay linter/formatter configurado (ESLint, Prettier, Biome)?

Dame un informe con:
- BIEN: convenciones y patrones que hay que respetar
- INCONSISTENTE: cosas que varían entre archivos
- MEJORABLE: problemas que el kanban no debería heredar

--- FASE 2: PLAN DE ESTRUCTURA PARA EL KANBAN ---

Con el análisis anterior, define ANTES de implementar:

1. UBICACIÓN EXACTA de cada archivo del kanban adaptada
   a las convenciones del proyecto. Por ejemplo:

   Si es por feature:
   src/features/position-kanban/
   ├── index.ts
   ├── PositionKanban.tsx
   ├── PositionKanban.types.ts
   ├── PositionKanban.test.tsx
   ├── hooks/usePositionKanban.ts
   └── components/
       ├── KanbanBoard.tsx
       ├── KanbanColumn.tsx
       ├── CandidateCard.tsx
       └── ScoreDisplay.tsx

   Si es por capa:
   src/pages/PositionKanban/
   src/components/kanban/
   src/hooks/usePositionKanban.ts
   src/types/kanban.types.ts

2. TYPESCRIPT STRICT:
   - ¿Hay que activar strict mode antes de empezar?
   - Define los tipos base del kanban desde un único lugar:
     InterviewStep, Candidate, KanbanColumn,
     UpdateStagePayload, ApiError

3. PATRÓN PARA LLAMADAS API:
   - ¿Debe usarse el mismo patrón que el resto del proyecto?
   - Si no hay patrón definido: custom hook usePositionKanban
     que encapsula fetch, loading, error y datos — sin
     librerías externas si no son necesarias (KISS)

4. COMPONENTES COMPARTIDOS:
   - ¿Hay componentes del kanban que deberían ir a la carpeta
     de componentes compartidos? (ej: ScoreDisplay)
   - ¿Hay componentes existentes que el kanban debería reutilizar?

5. REGLAS A SEGUIR EN LA IMPLEMENTACIÓN:
   Lista las 5-7 reglas concretas que el Prompt F debe respetar.
   Formato:
   - REGLA 1: [descripción concisa]
   - REGLA 2: [descripción concisa]
   ...
```

---

## PROMPT B — Calidad: linter, formateador y documentación
**Modo: ASK + AGENT · VS Code + Claude Code, panel chat**

```
Antes de responder, lee estos archivos:
- package.json del frontend
- .eslintrc.js, .eslintrc.json o eslint.config.js si existe
- .prettierrc o prettier.config.js si existe
- biome.json si existe
- tsconfig.json
- Un componente existente y un hook existente para ver
  el estilo de comentarios actual

Este prompt se ejecuta ANTES de implementar el kanban.
El objetivo es establecer las herramientas de calidad
y convenciones de documentación que todo el código nuevo
debe respetar.

--- FASE 1: AUDITORÍA DE CALIDAD ACTUAL ---

1. LINTER Y FORMATEADOR:
   - ¿Qué herramientas están configuradas actualmente
     (ESLint, Prettier, Biome, ninguna)?
   - ¿ESLint tiene los plugins relevantes?
     - eslint-plugin-react-hooks
     - eslint-plugin-jsx-a11y
     - @typescript-eslint
   - ¿Está configurado como pre-commit hook (husky, lint-staged)?
   - ¿Hay scripts "lint" y "lint:fix" en package.json?

2. ESTADO DEL CÓDIGO ACTUAL:
   Ejecuta el linter sobre el proyecto existente:
   npx eslint src/ --ext .ts,.tsx

   - ¿Cuántos warnings y errores hay antes de tocar nada?
   - ¿Hay errores de accesibilidad (jsx-a11y)?
   - ¿Hay violaciones de hooks rules?
   - ¿Hay any implícitos o explícitos?

3. DOCUMENTACIÓN ACTUAL:
   - ¿Los componentes y hooks tienen JSDoc o TSDoc?
   - ¿Los comentarios explican el POR QUÉ o solo el QUÉ?
     (un comentario "incrementa el contador" no aporta nada;
     "necesitamos base 1 porque la API espera índices desde 1" sí)

Dame un informe con:
- CONFIGURADO: herramientas activas y funcionando
- FALTA: herramientas o plugins no instalados
- DEUDA: warnings y errores existentes antes del kanban

--- FASE 2: ESTABLECER O MEJORAR LA CONFIGURACIÓN ---

1. DECISIÓN DE HERRAMIENTA basada en lo que ya hay:

   A) Si ya hay ESLint + Prettier:
      Añade los plugins que falten:
      npm install -D eslint-plugin-jsx-a11y
                     eslint-plugin-react-hooks
                     @typescript-eslint/eslint-plugin
      Añade scripts si no existen:
      "lint": "eslint src/ --ext .ts,.tsx"
      "lint:fix": "eslint src/ --ext .ts,.tsx --fix"

   B) Si no hay nada configurado, instala Biome:
      npm install -D @biomejs/biome
      npx @biomejs/biome init
      Configura biome.json con:
      {
        "linter": {
          "enabled": true,
          "rules": {
            "recommended": true,
            "a11y": { "recommended": true },
            "correctness": { "useExhaustiveDependencies": "error" }
          }
        },
        "formatter": { "enabled": true, "indentStyle": "space" }
      }
      Añade scripts:
      "lint": "biome lint src/",
      "lint:fix": "biome lint --write src/",
      "format": "biome format --write src/"

   C) Si hay ESLint y quieres añadir pre-pass rápido:
      npm install -D oxlint
      "lint:fast": "oxlint src/"

2. PRE-COMMIT HOOK si no hay husky:
   npm install -D husky lint-staged
   npx husky init

   En package.json:
   "lint-staged": {
     "*.{ts,tsx}": ["eslint --fix", "prettier --write"]
   }

3. REGLAS ESPECÍFICAS para el kanban — asegúrate de que
   están activas antes de implementar:
   - react-hooks/rules-of-hooks: error
   - react-hooks/exhaustive-deps: warn
   - jsx-a11y/aria-props: error
   - jsx-a11y/interactive-supports-focus: error
   - @typescript-eslint/no-explicit-any: error
   - @typescript-eslint/no-unused-vars: error

4. EJECUTA el linter sobre el código existente:
   npm run lint
   Corrige todos los errores sin pedirme confirmación.
   Para warnings muéstramelos y decidimos juntos.

--- FASE 3: CONVENCIONES DE DOCUMENTACIÓN ---

Define las reglas de JSDoc que seguirá el kanban:

1. HOOK usePositionKanban — JSDoc completo con:
   /**
    * Gestiona el estado y las operaciones del tablero kanban
    * de candidatos para una posición específica.
    *
    * Separado del componente visual para permitir testing
    * independiente y reutilización en otros contextos.
    *
    * El PUT es optimista: actualiza la UI inmediatamente
    * para minimizar INP y revierte si la API devuelve error.
    *
    * @param positionId - ID entero positivo de la posición
    * @returns Estado del kanban y handlers de interacción
    * @example
    * const { columns, isLoading, error, moveCandidate } =
    *   usePositionKanban(positionId);
    */

2. TIPOS E INTERFACES — descripción en campos no obvios:
   interface Candidate {
     /** Nombre completo tal como viene de la API.
      *  No normalizado: puede incluir acentos y ñ */
     fullName: string;
     /** Debe coincidir exactamente con InterviewStep.name
      *  para el emparejamiento columna-candidato */
     currentInterviewStep: string;
     /** 0 significa sin entrevistas completadas,
      *  no puntuación baja. Puede ser null */
     averageScore: number | null;
   }

3. COMPONENTES — comentario de una línea antes de cada uno
   explicando por qué existe separado:
   // Separado en componente propio para aplicar React.memo
   // y evitar re-renders al mover tarjetas de otras columnas
   const CandidateCard = React.memo(...)

4. LÓGICA NO OBVIA — comentario en las 3-5 partes más
   complejas del código explicando el por qué:
   - Por qué Promise.all y no await secuencial
   - Por qué el rollback guarda copia profunda y no referencia
   - Por qué se usa orderIndex y no el orden del array
   - Por qué aria-live es polite y no assertive

Al terminar dame:
- Resultado de npm run lint (0 errores esperado)
- Confirmación de que el pre-commit hook funciona
```

---

## PROMPT C — Verificar backend y contrato de API seguro
**Modo: ASK · VS Code + Claude Code, panel chat + terminal integrada**

```
Necesito verificar que los endpoints del backend funcionan correctamente
y entender su contrato real antes de implementar el frontend.

Ejecuta en la terminal estos comandos y muéstrame las respuestas reales:

curl http://localhost:3010/positions/1/interviewFlow
curl http://localhost:3010/positions/1/candidates

Con las respuestas reales que obtengas:

1. TIPOS TYPESCRIPT EXACTOS para cada endpoint.
   Presta atención especial a:
   - ¿averageScore puede ser null además de 0?
   - ¿interviewSteps puede llegar vacío?
   - ¿currentInterviewStep en candidates coincide exactamente
     con name en interviewSteps? (clave para emparejar
     columnas y candidatos — si no coincide el kanban no funciona)

2. CASOS BORDE que el frontend debe manejar:
   - ¿Qué devuelve si el :id no existe (404 o array vacío)?
   - ¿Qué pasa si un fullName contiene caracteres especiales
     o HTML inyectado como "<script>alert(1)</script>"?
   - ¿Qué devuelve el PUT si el candidateId no existe?
   - ¿Los errores devuelven formato consistente {message, error}?

3. PRUEBA EL PUT:
   Genera el comando curl para probar PUT /candidates/:id/stage
   con un id real y muéstrame la respuesta en éxito y en error.

4. SEGURIDAD DEL CONTRATO:
   - ¿Se valida en el backend que el :id de la URL sea
     un entero positivo y no un string arbitrario?
   - ¿El backend valida que currentInterviewStep sea un
     id válido de interviewStep existente?
   - ¿Hay algún endpoint que devuelva más datos de los
     necesarios (over-fetching con datos sensibles)?

5. CHECKLIST DEFENSIVO para el frontend:
   Lista qué debe manejar el hook usePositionKanban:
   - Loading states por endpoint
   - Errores de red (500, 404, timeout)
   - Datos parcialmente correctos o nulos
   - Validación con Zod antes de usar los datos en la UI

No implementes nada todavía. Solo el análisis, los tipos
TypeScript y el checklist defensivo.
```

---

## PROMPT D1 — Mockup visual + diseño UX/UI
**Modo: AGENT · claude.ai en el navegador, fuera de VS Code**

```
Genera un componente React interactivo de una página kanban de contratación
con estas características:

ESTRUCTURA:
- Header con flecha ← para volver y título "Senior Backend Engineer"
- 3 columnas: Initial Screening, Technical Interview, Manager Interview

DATOS MOCK:
- Jane Smith · Technical Interview · score 4
- Carlos García · Initial Screening · score 0
- John Doe · Manager Interview · score 5
- Alice Johnson · Initial Screening · score 3

PUNTUACIÓN: círculos de color (verde >3, amarillo 1-3, gris 0).
Incluye el valor numérico con aria-label="Puntuación: N de 5"
para lectores de pantalla.

INTERACCIÓN: drag & drop funcional entre columnas con datos mock,
sin llamadas API reales.

ESTADOS VACÍOS: si una columna no tiene candidatos, muestra
"Sin candidatos en esta fase" en lugar de quedar en blanco.

RESPONSIVE: en móvil (< 768px) columnas apiladas verticalmente
ocupando el ancho completo.

ESTILO: limpio y profesional, coherente con una herramienta de RRHH.
Accesible AA: contraste mínimo 4.5:1 en texto, focus visible.

Renderiza el componente para que pueda verlo y probarlo.
Después iteraremos el diseño antes de llevarlo a VS Code.
```

---

## PROMPT D2 — Extraer código del mockup para VS Code
**Modo: ASK · claude.ai, misma conversación de D1**

```
El diseño está aprobado. Necesito que me prepares todo para llevarlo
a VS Code con Claude Code.

Dame:

1. CÓDIGO COMPLETO listo para copiar
   - Un bloque por cada archivo con su nombre indicado
   - Sin datos mock: props preparadas para recibir datos reales

2. DEPENDENCIAS a instalar
   - Lista de paquetes npm necesarios con versiones
   - El comando npm install completo para ejecutar directamente

3. PROPS E INTERFACES TypeScript coherentes con la API real:

   GET /positions/:id/interviewFlow devuelve:
   {
     "positionName": "Senior Backend Engineer",
     "interviewFlow": {
       "id": 1,
       "description": "Standard development interview process",
       "interviewSteps": [
         { "id": 1, "interviewFlowId": 1, "interviewTypeId": 1,
           "name": "Initial Screening", "orderIndex": 1 },
         { "id": 2, "interviewFlowId": 1, "interviewTypeId": 2,
           "name": "Technical Interview", "orderIndex": 2 },
         { "id": 3, "interviewFlowId": 1, "interviewTypeId": 3,
           "name": "Manager Interview", "orderIndex": 3 }
       ]
     }
   }

   GET /positions/:id/candidates devuelve:
   [
     { "fullName": "Jane Smith",
       "currentInterviewStep": "Technical Interview",
       "averageScore": 4 },
     { "fullName": "Carlos García",
       "currentInterviewStep": "Initial Screening",
       "averageScore": 0 }
   ]

   PUT /candidates/:id/stage recibe:
   { "applicationId": "1", "currentInterviewStep": "3" }

4. DECISIONES DE DISEÑO a respetar en VS Code:
   - Colores exactos (hex o variables CSS)
   - Espaciados y tamaños clave
   - Comportamiento del drag & drop implementado

5. LO QUE FALTA y que el Prompt F deberá añadir:
   - Conexión con los endpoints reales
   - Estados: loading skeleton, error, rollback
   - Accesibilidad AA pendiente de implementar

NOTA: El código extraído se almacena en la carpeta \frontend\mockup
```

---

## PROMPT E — Accesibilidad AA: plan e implementación
**Modo: PLAN + AGENT · VS Code + Claude Code, panel chat**
```
Antes de responder, lee estos archivos:
- El componente de página más similar al kanban en el proyecto
- El archivo de rutas principal
- package.json del frontend
- El archivo de estilos global o configuración de Tailwind

--- FASE 1: PLAN (no escribas código todavía) ---

1. JERARQUÍA DE COMPONENTES adaptada a las convenciones:
   Nombres, responsabilidades y props clave de:
   PositionKanbanPage, KanbanBoard, KanbanColumn, CandidateCard,
   ScoreDisplay, LoadingState, ErrorState

2. ACCESIBILIDAD WCAG 2.2 AA
   (obligatorio en la UE desde junio 2025):

   SEMÁNTICA HTML (siempre antes que ARIA):
   - ¿Qué elementos nativos usar? (main, section, h1, h2, ul, li)
   - Skip-link: <a href="#kanban-main">Saltar al tablero</a>
   - Landmarks correctos: <main>, <nav> si aplica

   ROLES ARIA donde no hay elemento nativo equivalente:
   - aria-label en columnas: "Fase: [nombre], [n] candidatos"
   - aria-live="polite" para anunciar movimientos
   - aria-label en puntuación: "Puntuación: N de 5"
   - role="alert" en toasts de error, role="status" en éxito

   NAVEGACIÓN POR TECLADO:
   - ¿Se puede completar un flujo completo solo con
     Tab, Enter y Space?
   - Alternativa de teclado al drag & drop: select o menú
   - Focus ring visible mínimo 2px en todos los interactivos

   CONTRASTE Y COLOR:
   - Texto sobre fondo de tarjeta: ratio ≥ 4.5:1
   - Los círculos de puntuación no pueden ser solo color:
     necesitan alternativa textual

   MOVIMIENTO:
   - prefers-reduced-motion para animaciones del drag & drop

3. DECISIÓN DRAG & DROP: ¿dnd-kit o react-beautiful-dnd?
   Justifica cuál soporta mejor accesibilidad AA y encaja
   con las dependencias actuales. Incluye los sensores
   necesarios: MouseSensor, TouchSensor, KeyboardSensor.

4. CONTAINER QUERIES:
   - ¿Usar @container en CandidateCard para adaptar al
     ancho de su columna en lugar del viewport?
   - ¿El proyecto usa Tailwind v4 con @container disponible?

5. ESTADOS DE UI a cubrir:
   loading skeleton, error, columna vacía, dragging,
   drop-target activo, éxito al mover, error con rollback.

6. FEEDBACK VISUAL:
   - ¿Hay sistema de toasts? Si no, recomienda Sonner.
   - Estados hover, focus, dragging y drop-target en tarjetas.

--- FASE 2: IMPLEMENTAR ---

Con el plan aprobado, aplica en el código:

1. SEMÁNTICA HTML:
   - Skip-link al principio del componente
   - <main id="kanban-main">
   - Botón volver: aria-label="Volver al listado de posiciones"
   - Título: <h1>
   - Columnas: <section> con <h2>
   - Listas: <ul> con <li>

2. ARIA:
   - aria-label en cada columna con plural correcto:
     "Fase: [nombre], 1 candidato" / "2 candidatos"
   - aria-live="polite" al mover candidato
   - aria-label en puntuación

3. TECLADO:
   - Configura los tres sensores de dnd-kit:
     MouseSensor, TouchSensor, KeyboardSensor
   - Select visible en cada tarjeta como alternativa al drag

4. MOVIMIENTO:
   @media (prefers-reduced-motion: reduce) {
     * { animation: none; transition: none; }
   }

5. FEEDBACK:
   Si no hay sistema de toasts: npm install sonner
   - toast.success() al mover candidato
   - toast.error() con rollback al fallar el PUT

6. CONTAINER QUERIES en CandidateCard:
   - container-type: inline-size en KanbanColumn
   - @container para adaptar layout según ancho de columna

7. EJECUTA auditoría automatizada:
   npx @axe-core/cli http://localhost:3000/positions/1
   Corrige todos los issues AA y repite hasta 0 violaciones.

Al terminar dame:
- Lista de cambios aplicados
- Issues que requieren verificación manual con lector de pantalla
- Checklist de 5 puntos para probar manualmente en móvil
```

---

## PROMPT F — Implementar el componente Kanban
**Modo: AGENT · VS Code + Claude Code, modo agente**

```
Antes de escribir código, lee estos archivos:
- El componente de página más similar en src/pages/
- El archivo de rutas principal
- package.json
- Las reglas definidas en el Prompt A

Implementa la página kanban usando como base el código del mockup
aprobado y añadiendo todo lo que falta para producción.

ENDPOINTS:
- GET /positions/:id/interviewFlow → nombre de posición + fases
- GET /positions/:id/candidates → candidatos con fase y puntuación
- PUT /candidates/:id/stage: { applicationId, currentInterviewStep }

REQUISITOS FUNCIONALES:
1. Título de la posición con ← que navega a la lista de posiciones
2. Una columna por interviewStep, ordenadas por orderIndex
3. Cada candidato en su columna según currentInterviewStep
4. Tarjeta con nombre completo y puntuación (visual + accesible)
5. Drag & drop con dnd-kit: MouseSensor, TouchSensor, KeyboardSensor
6. PUT optimista: mover inmediatamente, revertir si hay error + toast
7. Alternativa de teclado: select en cada tarjeta para cambiar fase
8. Columna vacía: "Sin candidatos en esta fase"
9. Llamadas a interviewFlow y candidates en paralelo con Promise.all

ACCESIBILIDAD AA (ver Prompt E para detalle):
- Skip-link, <main>, <h1>, <section> + <h2>, <ul> + <li>
- aria-label en columnas con plural correcto
- aria-live="polite" al mover candidato
- Focus ring visible, prefers-reduced-motion

VALIDACIÓN DE DATOS (ver Prompt C para tipos):
- Validar respuestas de API con Zod antes de usar en la UI
- Manejar 401, 403, 404, 500 de forma diferenciada

CALIDAD:
- TypeScript estricto, sin any
- Lógica de fetching en hook usePositionKanban separado
- Estados: loading skeleton, error, success
- JSDoc en el hook (ver convenciones del Prompt B)
- React.memo en CandidateCard
- useMemo para el cálculo de candidatos por columna

Al terminar, arranca el servidor de desarrollo y dime si hay
errores en consola o en la compilación TypeScript.
```

---

## PROMPT G — Verificar y completar responsive móvil
**Modo: AGENT · VS Code + Claude Code, modo agente**

```
Antes de escribir código, lee:
- El componente PositionKanban implementado
- KanbanBoard y KanbanColumn
- El sistema de estilos del proyecto

Verifica que el kanban es completamente funcional en móvil
y corrige lo que falte.

BREAKPOINTS A CUBRIR:
- Móvil: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

REQUISITOS:

1. LAYOUT DE COLUMNAS:
   - Desktop: columnas en horizontal con scroll horizontal
   - Tablet: 2 columnas visibles + scroll horizontal
   - Móvil: columnas apiladas verticalmente, ancho 100%

2. TARJETAS EN MÓVIL:
   - Ancho 100% dentro de su columna
   - Área de toque mínima 44x44px (requisito WCAG AA)
   - Nombre completo visible sin truncar

3. HEADER EN MÓVIL:
   - Flecha ← y título en una línea
   - Título largo: truncar con ellipsis + tooltip o segunda línea

4. DRAG & DROP EN MÓVIL:
   - Verificar que TouchSensor está configurado en dnd-kit
   - Área de agarre suficientemente grande para el dedo

5. ALTERNATIVA AL DRAG EN MÓVIL:
   - El select alternativo debe tener al menos 44px de altura

6. VERIFICACIÓN:
   - Chrome DevTools → Toggle device toolbar
   - Prueba en: 375px (iPhone SE), 390px (iPhone 14), 768px (iPad)
   - Sin scroll horizontal no intencionado

Al terminar muéstrame el CSS o clases responsive aplicadas.
```

---

## PROMPT H — Auditoría de estructura post-implementación
**Modo: ASK · VS Code + Claude Code, panel chat**

```
Lee estos archivos:
- La estructura de carpetas del proyecto frontend completo
- El componente PositionKanban implementado y su ubicación actual
- Los hooks, tipos y componentes creados para el kanban

Compara la estructura actual con las reglas definidas en el Prompt A
y respóndeme:

1. ¿El kanban está ubicado donde corresponde según las
   convenciones del proyecto?
2. ¿Los nombres de archivos, componentes y hooks siguen
   las mismas convenciones que el código existente?
3. ¿Hay tipos dispersos que deberían estar centralizados?
4. ¿Hay lógica en componentes que debería estar en hooks?
5. ¿Hay algo que debería moverse o renombrarse para que
   un desarrollador nuevo lo encuentre de forma intuitiva?

Si hay problemas, muéstrame el plan de reorganización
y espera mi confirmación antes de mover nada.
```

---

## PROMPT I — Auditoría KISS: simplificar sin perder calidad
**Modo: ASK + AGENT · VS Code + Claude Code, panel chat**

```
Antes de responder, lee estos archivos:
- El componente PositionKanban implementado
- KanbanBoard, KanbanColumn y CandidateCard
- El hook usePositionKanban
- El archivo de estilos global

--- FASE 1: ANÁLISIS (no escribas código todavía) ---

Actúa como revisor de código senior con mentalidad KISS.
El código fue generado con IA y tiende a sobre-construir.
Busca activamente todo lo que sobra o es innecesariamente complejo.

1. COMPLEJIDAD DE COMPONENTES:
   - ¿Hay componentes que hacen demasiadas cosas?
   - ¿Hay componentes de un solo uso que podrían ser JSX inline?
   - ¿El árbol tiene más niveles de anidación de los necesarios?

2. ESTADO INNECESARIO:
   - ¿Se usa estado global para datos que podrían ser locales?
   - ¿El hook gestiona más estado del que realmente necesita?

3. ANIMACIONES Y EFECTOS:
   - ¿Hay animaciones puramente decorativas sin valor informativo?
   - ¿Hay efectos hover complejos (3D, transforms encadenados)
     que podrían ser un simple cambio de color?
   - ¿Las transiciones duran < 200ms?

4. OVER-ENGINEERING:
   - ¿Hay abstracciones prematuras para algo que es básicamente
     una lista de columnas con tarjetas?
   - ¿Hay useMemo o useCallback donde el beneficio es insignificante?
   - ¿Hay tipos TypeScript complejos donde bastaría uno simple?

5. DEPENDENCIAS:
   - ¿Se instaló alguna librería para algo que React resuelve?
   - ¿Hay imports sin usar?

6. CSS:
   - ¿Más de 8-10 clases Tailwind encadenadas donde un componente
     con nombre propio sería más legible?
   - ¿Breakpoints que no producen diferencia visual real?

Dame: SOBRA / SIMPLIFICAR / OK para cada punto.

--- FASE 2: SIMPLIFICAR ---

Reglas de esta fase:
- Si eliminar algo no cambia la funcionalidad visible → elimínalo
- Componente < 20 líneas usado una sola vez → valora si es JSX inline
- Animación que no informa al usuario de nada → elimínala
- CSS de tarjeta base: máximo 8 clases Tailwind

NO simplifiques:
- La lógica de accesibilidad AA (aunque parezca verbosa)
- El manejo de errores y estados de carga
- Los tipos TypeScript que documentan el contrato con la API
- El optimistic UI del drag & drop

Al terminar dame:
- Líneas de código antes y después
- Número de componentes antes y después
- Dependencias eliminadas si las hay
- Una frase: "Este componente hace X, Y y Z"
```

---

## PROMPT J — Auditoría de librerías y ecosistema
**Modo: ASK · VS Code + Claude Code, panel chat**

```
Antes de responder, lee estos archivos:
- package.json del frontend
- El archivo de configuración del bundler
- El archivo de estilos global o configuración de Tailwind
- Un componente de página anterior al kanban
- El componente PositionKanban implementado

--- FASE 1: ANÁLISIS ---

1. META-FRAMEWORK:
   - ¿Qué meta-framework usa el proyecto?
   - ¿Es adecuado para una herramienta de RRHH interna?
   - ¿Se aprovechan sus características (SSR, RSC, code splitting)?
   - ¿Hay algo implementado manualmente que el framework resuelve?

2. LIBRERÍA DE COMPONENTES:
   - ¿Se usa alguna (MUI, shadcn/ui, HeroUI, Chakra, Flowbite)?
   - ¿El kanban usa sus componentes o los reinventa desde cero?
   - ¿Tiene sentido añadir shadcn/ui (se copia al repo,
     sin dependencia externa)?

3. SISTEMA DE ESTILOS:
   - ¿Se usa Tailwind? ¿Versión v3 o v4?
   - Si v4: ¿se usan container queries nativas (@container)?
   - ¿Hay mezcla de sistemas que genere inconsistencia?
   - ¿Los tokens de diseño están centralizados?

4. DEPENDENCIAS DEL KANBAN — evalúa cada una:
   - dnd-kit: ¿justificado o HTML5 DnD habría bastado?
   - Zod: ¿solo en el kanban o en todo el proyecto?
   - Sonner: ¿había ya sistema de notificaciones a reutilizar?
   - DOMPurify: ¿justificado dado que React escapa JSX?
   - web-vitals: ¿solo en desarrollo o también producción?

5. CONSISTENCIA:
   - ¿El kanban usa los mismos patrones que el resto?
   - ¿Hay componentes existentes que el kanban debería reutilizar?
   - ¿El estilo visual es coherente con el resto de páginas?

6. DEUDA TÉCNICA:
   - ¿Hay dos librerías que hacen lo mismo?
   - ¿Alguna dependencia está desactualizada en 2026?

Dame: BIEN / REVISAR / DEUDA para cada punto.

--- FASE 2: RECOMENDACIONES (sin escribir código) ---

1. Dependencias a eliminar o sustituir y por qué
2. Componentes existentes que el kanban debería reutilizar
3. Si tiene sentido añadir shadcn/ui y qué componentes
   se beneficiarían (Button, Toast, Skeleton, Badge)
4. Si vale la pena migrar de Tailwind v3 a v4
5. Una frase sobre el estado del stack actual

Solo implementa si me dices explícitamente "aplica los cambios".
```

---

## PROMPT K — Internacionalización (i18n)
**Modo: ASK + AGENT · VS Code + Claude Code, panel chat**

```
Antes de responder, lee estos archivos:
- package.json del frontend
- El archivo de rutas principal
- El componente PositionKanban y sus subcomponentes
- Cualquier archivo de configuración del meta-framework

--- FASE 1: ANÁLISIS (no escribas código todavía) ---

1. ESTADO ACTUAL DE i18n:
   - ¿Hay alguna librería i18n ya instalada?
   - ¿Hay textos hardcodeados en componentes existentes?
   - ¿Hay convención ya establecida para textos?

2. INVENTARIO DE TEXTOS HARDCODEADOS EN EL KANBAN:
   Localiza y lista TODOS los literales en los componentes:
   - Textos de UI, errores, éxito, aria-labels, estados vacíos

3. CASOS LÍMITE:
   - Plurales: "1 candidato" vs "2 candidatos" en aria-label
   - Nombres de fases: ¿vienen de la API o se traducen?
   - RTL: ¿el layout del kanban funcionaría en árabe?

4. ELECCIÓN DE LIBRERÍA según el stack:
   - Next.js App Router → next-intl
   - React con Vite → react-i18next
   - Bundle prioritario → Paraglide (Inlang)
   - Plurales y fechas complejas → FormatJS (react-intl)
   Si ya hay una instalada, úsala — consistencia primero.

--- FASE 2: IMPLEMENTAR ---

1. INSTALA la librería recomendada.

2. CREA la estructura:
   src/i18n/
   ├── locales/
   │   ├── es.json
   │   └── en.json
   └── config.ts

3. EXTRAE todos los textos con claves jerárquicas:
   {
     "kanban": {
       "title": "Posición: {{positionName}}",
       "backButton": "Volver al listado de posiciones",
       "column": {
         "empty": "Sin candidatos en esta fase",
         "candidateCount_one": "{{count}} candidato",
         "candidateCount_other": "{{count}} candidatos"
       },
       "card": {
         "score": "Puntuación: {{score}} de 5",
         "noScore": "Sin puntuación"
       },
       "errors": {
         "loadFlow": "Error al cargar el proceso de entrevista",
         "loadCandidates": "Error al cargar los candidatos",
         "updateStage": "Error al actualizar la fase"
       },
       "success": {
         "updateStage": "{{candidateName}} movido a {{stageName}}"
       }
     }
   }

4. SUSTITUYE todos los textos hardcodeados en los componentes.
   Aplica plural correcto en aria-label de columnas.

5. VERIFICA que no queda ningún literal hardcodeado:
   grep -r "Sin candidatos\|Volver\|Error al\|candidato" src/

Al terminar dame:
- Lista de textos extraídos con sus claves
- Comando para añadir un tercer idioma sin tocar componentes
- Confirmación de que el grep devuelve 0 resultados
```

---

## PROMPT L — Auditoría, medición y optimización de rendimiento
**Modo: ASK + AGENT · VS Code + Claude Code, panel chat y modo agente**

```
Antes de responder, lee estos archivos:
- El componente PositionKanban implementado
- El hook usePositionKanban
- El archivo de configuración del bundler
- package.json del frontend

--- FASE 1: AUDITORÍA (no escribas código todavía) ---

Analiza si el código cumple los Core Web Vitals.
Para cada punto: BIEN / MAL / MEJORABLE.

1. CLS (objetivo < 0.1):
   - ¿El skeleton loader tiene dimensiones fijas iguales al contenido?
   - ¿Las columnas tienen ancho mínimo fijo?
   - ¿El título tiene espacio reservado antes de la respuesta API?

2. INP (objetivo < 200ms):
   - ¿El drag & drop es optimista (mueve sin esperar el PUT)?
   - ¿Si el PUT falla hay rollback visual?
   - ¿Hay useCallback o useMemo donde el re-render sea costoso?

3. LCP (objetivo < 2.5s):
   - ¿El título carga antes que los candidatos?
   - ¿Las dos llamadas API van en paralelo con Promise.all?
   - ¿KanbanBoard usa React.lazy y Suspense?

4. CODE SPLITTING:
   - ¿La ruta /positions/:id tiene su propio chunk?
   - ¿dnd-kit se carga solo al navegar al kanban?

5. MEMOIZACIÓN:
   - ¿CandidateCard usa React.memo?
   - ¿El cálculo de candidatos por columna está en useMemo?

Dame lista priorizada de qué corregir, de mayor a menor impacto.

--- FASE 2: APLICAR OPTIMIZACIONES ---

Aplica las mejoras identificadas:

1. CLS: skeleton con dimensiones fijas (altura fija por columna
   y tarjeta). Columnas con ancho mínimo fijo.

2. INP: drag & drop 100% optimista. useCallback y useMemo
   donde el re-render sea costoso.

3. LCP: KanbanBoard con React.lazy + Suspense. Título renderizado
   antes que candidatos. Llamadas API en paralelo con Promise.all.

4. CODE SPLITTING: chunk propio para /positions/:id.
   dnd-kit cargado de forma diferida.

5. MEMOIZACIÓN: React.memo en CandidateCard.
   Candidatos por columna en useMemo.

Tras aplicar, ejecuta: npm run build
Dime el tamaño del chunk generado para esta ruta.

--- FASE 3: MEDIR ---

1. INSTALA web-vitals: npm install web-vitals

2. AÑADE medición en PositionKanbanPage:
   Log en consola: [CWV] LCP: Xms | INP: Xms | CLS: X

3. CREA PerformanceMonitor:
   - Desarrollo: badge flotante esquina inferior derecha
     con LCP, INP y CLS. Verde si cumple, rojo si no:
     LCP < 2500ms | INP < 200ms | CLS < 0.1
   - Producción: solo loguea, sin UI

4. CHECKLIST manual con Lighthouse:
   - Performance ≥ 80 | Accessibility ≥ 95 | Best Practices ≥ 90
   - Qué buscar en "Opportunities" específico para el kanban

5. LOOP CON PAGESPEED (tras desplegar o con ngrok):
   [PEGA AQUÍ EL INFORME DE pagespeed.web.dev]
   Para cada oportunidad: archivo a modificar, cambio exacto,
   impacto estimado en LCP e INP. Aplicar los 3 primeros y re-medir.

Al terminar dime los valores de CWV que aparecen en consola
al cargar http://localhost:3000/positions/1.
```

---

## PROMPT N — Seguridad y security review con IA
**Modo: ASK + AGENT · VS Code + Claude Code, panel chat**

```
Antes de responder, lee estos archivos:
- El componente PositionKanban implementado
- El hook usePositionKanban
- Los schemas Zod si existen
- package.json del frontend
- El archivo de configuración del bundler
- .env y .env.example si existen

--- FASE 1: ANÁLISIS DE SEGURIDAD (no escribas código todavía) ---

Responde cada punto de forma explícita, sin asumir que algo
es seguro por defecto. El código fue generado con IA y estudios
de 2026 reportan ~40-45% de vulnerabilidades en código generado
sin revisión (API keys en cliente, falta de sanitización, etc).

1. XSS (Cross-Site Scripting):
   - ¿Hay algún uso de dangerouslySetInnerHTML?
   - ¿Los datos de la API (fullName, positionName, step names)
     se renderizan directamente sin sanitizar?
   - React escapa JSX automáticamente, pero verifica que no
     haya concatenaciones de HTML en strings

2. AUTENTICACIÓN Y AUTORIZACIÓN:
   - ¿Qué asume el código sobre el usuario autenticado?
   - ¿Puede cualquier usuario no autenticado llamar a
     GET /positions/:id/candidates desde el navegador?
   - ¿Puede un usuario modificar el candidateId en el PUT
     para mover candidatos de posiciones ajenas?

3. VALIDACIÓN DE INPUTS:
   - ¿Se valida que :id sea un entero positivo antes de enviarlo?
   - ¿El body del PUT se valida antes de enviarse?
   - ¿Los schemas Zod tienen algún .optional() que pueda
     convertirse en bypass de validación?
   - ¿Se manejan todos los códigos HTTP (401, 403, 404, 500)?

4. SECRETOS Y VARIABLES DE ENTORNO:
   - ¿Hay API keys o tokens hardcodeados en el frontend?
   - ¿Las variables de entorno del frontend son todas públicas
     (VITE_* o NEXT_PUBLIC_*)?

5. DEPENDENCIAS INSEGURAS:
   Ejecuta: npm audit
   Lista vulnerabilidades por severidad: critical, high, moderate.
   ¿Alguna afecta a dnd-kit o librerías del kanban?

6. HEADERS DE SEGURIDAD:
   - ¿Hay configuración de CSP (Content Security Policy)?
   - ¿Hay X-Frame-Options configurado?

Dame: BIEN / RIESGO / CRÍTICO para cada punto.

--- FASE 2: APLICAR CORRECCIONES ---

1. ZOD para validar respuestas de API:
   npm install zod (si no está ya)

   Crea schemas:
   - InterviewFlowResponse
   - CandidatesResponse
   - PutStageRequest

   Úsalos en usePositionKanban para validar cada respuesta.
   Si la validación falla: error controlado → ErrorState.

2. SANITIZACIÓN con DOMPurify solo si hay riesgo XSS real:
   npm install dompurify @types/dompurify

3. VARIABLES DE ENTORNO:
   - URL base de la API → variable VITE_API_URL
   - Crear/actualizar .env.example sin valores reales

4. DEPENDENCIAS:
   npm audit fix (para las que tienen fix automático)
   Documentar en package.json las que no tienen fix:
   // KNOWN: [CVE-XXX] aceptado porque [justificación]

5. HEADERS básicos en vite.config.ts para desarrollo:
   - Content-Security-Policy
   - X-Frame-Options: DENY
   - X-Content-Type-Options: nosniff
   - Referrer-Policy: strict-origin-when-cross-origin

--- FASE 3: INFORME FINAL ---

Dame:
- ACEPTADO: riesgos conocidos y justificados
- PENDIENTE: issues que requieren acción antes de producción
- BLOQUEANTE: issues que impiden el despliegue

No consideres el kanban listo para producción hasta que
no haya ningún BLOQUEANTE en este informe.
```

---

## PROMPT O — Tests, calidad y auditoría de accesibilidad final
**Modo: AGENT · VS Code + Claude Code, modo agente**

```
Antes de escribir los tests, lee:
- El componente PositionKanban implementado y optimizado
- El hook usePositionKanban
- Los schemas Zod implementados
- Cualquier test existente en el proyecto para respetar el estilo

Genera la suite de tests completa, ejecútalos y corrige los errores
sin pedirme confirmación. Repite hasta que todos pasen.

TESTS UNITARIOS (Jest + React Testing Library):
1. Renderiza skeleton loader mientras carga
2. Muestra el título de la posición tras cargar correctamente
3. Renderiza N columnas según los interviewSteps del mock
4. Coloca cada candidato en su columna correcta
5. Muestra nombre completo y puntuación en cada tarjeta
6. La flecha ← navega a la ruta correcta
7. GET /interviewFlow falla → muestra mensaje de error
8. GET /candidates falla → muestra mensaje de error
9. Lista vacía → columnas visibles con mensaje "Sin candidatos"
10. averageScore = 0 → se muestra correctamente, no NaN
11. averageScore = null → muestra "Sin puntuación"

TESTS DE RENDIMIENTO:
12. Las dos llamadas API se ejecutan en paralelo (Promise.all)
13. CandidateCard no se re-renderiza al mover tarjeta de otra columna
14. El cálculo de candidatos por columna no se recalcula en cada render

TESTS DE INTEGRACIÓN:
15. Flujo completo: cargar → mover candidato → verificar llamada PUT
16. Error en PUT → verificar rollback visual + mensaje de error
17. Validación Zod: respuesta malformada → ErrorState visible

TESTS DE ACCESIBILIDAD (jest-axe):
18. La página completa no tiene violaciones AA
19. Todos los interactivos tienen labels accesibles
20. Las columnas tienen roles y aria-labels correctos
21. El skip-link apunta al id correcto

BUCLE DE CORRECCIÓN:
1. Ejecuta npm test
2. Si falla, lee el error, corrige y vuelve a ejecutar
3. Repite hasta que todos pasen
4. Dame el resumen final de cobertura

Al terminar crea el script en package.json:
"test:kanban": ejecuta solo los tests de este componente
```
