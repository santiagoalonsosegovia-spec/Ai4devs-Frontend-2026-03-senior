# Kanban de Contratación — Entrega para VS Code / Claude Code

## 1. Archivos generados

```
kanban-contratacion/
├── types.ts          # Interfaces TypeScript (API + componentes)
├── tokens.ts         # Design tokens: colores, espaciados, helpers
├── api.ts            # Capa de fetch (fetchPositionFlow, fetchCandidates, updateCandidateStage)
├── useKanban.ts      # Hook que orquesta llamadas API + estado del tablero
├── KanbanBoard.tsx   # Componente principal (acepta props, sin lógica de fetch)
└── KanbanPage.tsx    # Página contenedora que usa useKanban + react-router-dom
```

---

## 2. Dependencias a instalar

El proyecto asume que ya tienes React 18+ y TypeScript configurados
(Create React App, Vite, o Next.js).

Instala las dependencias adicionales:

```bash
npm install react-router-dom
npm install --save-dev @types/react-router-dom
```

Comando único:
```bash
npm install react-router-dom && npm install --save-dev @types/react-router-dom
```

No se necesitan librerías de drag & drop externas: el comportamiento
está implementado con la HTML5 Drag and Drop API nativa.

---

## 3. Props e interfaces TypeScript

### Shapes de la API (types.ts)

```ts
// GET /positions/:id/interviewFlow
interface PositionFlowResponse {
  positionName: string;
  interviewFlow: {
    id: number;
    description: string;
    interviewSteps: InterviewStep[];   // ordenados por orderIndex
  };
}

interface InterviewStep {
  id: number;
  interviewFlowId: number;
  interviewTypeId: number;
  name: string;       // usado como clave de columna
  orderIndex: number; // determina el orden visual
}

// GET /positions/:id/candidates
interface CandidateResponse {
  fullName: string;
  currentInterviewStep: string; // nombre del step, e.g. "Technical Interview"
  averageScore: number;         // 0–5
}

// PUT /candidates/:id/stage
interface UpdateStagePayload {
  applicationId: string;
  currentInterviewStep: string; // id del step como string, e.g. "3"
}
```

### Props del componente principal

```ts
interface KanbanBoardProps {
  positionName: string;
  columns: Column[];             // derivados de interviewSteps
  candidates: Candidate[];       // normalizados desde CandidateResponse
  onStageChange: (candidateId: string, newStep: InterviewStep) => Promise<void>;
  onBack: () => void;
  isLoading?: boolean;
  error?: string | null;
}
```

---

## 4. Decisiones de diseño a respetar

### Colores

| Elemento           | Valor                                 |
|--------------------|---------------------------------------|
| Fondo columna      | `#F5F4F0`                             |
| Fondo columna hover| `#EBF4FC`                             |
| Tarjeta            | `#FFFFFF`                             |
| Borde por defecto  | `1px solid #E0DDD6`                   |
| Borde drag-over    | `1.5px solid #185FA5`                 |
| Focus ring         | `2px solid #185FA5`                   |
| Texto principal    | `#2C2C2A`                             |
| Texto secundario   | `#5F5E5A`                             |
| Texto muted        | `#888780`                             |
| Score verde (>3)   | dot `#3B6D11` · bg `#EAF3DE` · text `#27500A` |
| Score amarillo (1-3)| dot `#BA7517` · bg `#FAEEDA` · text `#633806` |
| Score gris (0)     | dot `#D3D1C7` · bg `#F1EFE8` · text `#5F5E5A` |

### Tamaños

| Token              | Valor  |
|--------------------|--------|
| Ancho columna      | 220 px |
| Gap entre columnas | 12 px  |
| Border-radius col  | 12 px  |
| Border-radius card | 8 px   |
| Avatar             | 30×30 px |
| Círculo score      | 24×24 px |
| Dot score          | 10×10 px |
| Dot cabecera col   | 8×8 px   |
| Botón volver       | 32×32 px |

### Drag & drop

- Implementado con HTML5 DnD API (`draggable`, `onDragStart`, `onDragOver`, `onDrop`).
- La columna destino resalta (`border-color` + `background`) mientras se arrastra encima.
- Al soltar se ejecuta `onStageChange` con el step destino → optimistic update inmediato,
  rollback automático si la llamada API falla.
- Alternativa de teclado: `←` / `→` mueve la tarjeta enfocada al step anterior/siguiente.
- `useRef` para el id arrastrado (evita re-renders durante el drag).

### Accesibilidad

- Contraste texto/fondo ≥ 4.5:1 en todos los colores (WCAG AA).
- `role="list"` en columnas, `role="listitem"` en tarjetas.
- `aria-label` en botón volver, en cada tarjeta y en el círculo de puntuación.
- `aria-label="Puntuación: N de 5"` + `role="img"` en el círculo numérico.
- Focus visible con `box-shadow: 0 0 0 2px #185FA5` (no se suprime con `outline: none`).

### Responsive

- En escritorio: scroll horizontal con `overflow-x: auto` + `min-width: max-content`.
- En móvil (< 768px): columnas apiladas verticalmente a ancho completo.

---

## 5. Lo que falta para el prompt a Claude Code

Estos puntos **no están implementados** y deben indicarse al continuar con Claude Code:

1. **ID del candidato en la API** — La respuesta de `GET /positions/:id/candidates`
   no devuelve un `id` numérico por candidato. Actualmente se genera un slug desde
   `fullName`. Cuando la API lo incluya, sustituir en `useKanban.ts` la línea:
   ```ts
   id: slugify(c.fullName),
   ```
   por:
   ```ts
   id: String(c.id),
   ```
   y actualizar `UpdateStagePayload.applicationId` en consecuencia.

2. **`applicationId` en PUT /candidates/:id/stage** — No está claro si el path param
   `:id` es el id del candidato o el de la aplicación. Confirmar con backend y
   actualizar `updateCandidateStage` en `api.ts`.

3. **Variable de entorno** — Añadir al `.env`:
   ```
   REACT_APP_API_BASE_URL=https://tu-api.com/api
   ```

4. **Autenticación** — `apiFetch` en `api.ts` no adjunta token. Añadir la cabecera:
   ```ts
   headers: {
     "Content-Type": "application/json",
     Authorization: `Bearer ${getToken()}`,
   }
   ```

5. **Toast de error** — El rollback de stage es silencioso. Considera mostrar
   un toast/snackbar cuando falle `updateCandidateStage`.

6. **Skeleton loader** — El estado `isLoading` muestra texto plano. Se puede
   reemplazar por un skeleton de columnas para mejor UX.

7. **Tests** — No hay tests unitarios ni de integración. Candidatos a testear:
   `getScoreTier`, `useKanban` (con MSW), y el drag & drop con `@testing-library`.
