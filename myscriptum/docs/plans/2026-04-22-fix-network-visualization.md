# Fix NetworkVisualization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Corregir el bug crítico que destruye y recrea el grafo Cytoscape cada vez que el usuario hace click en un nodo.

**Architecture:** El problema es `selectedNode` en el array de dependencias del `useEffect` de inicialización. La solución usa `useRef` para trackear el nodo seleccionado dentro del event listener sin capturar valores stale, y elimina `selectedNode` del array de dependencias.

**Tech Stack:** React 19, Cytoscape.js 3.33.1, Next.js 16 (client component)

---

## Root Cause

**Archivo:** `components/Study/NetworkVisualization.tsx` línea 211

```typescript
}, [connections, currentChapter, selectedNode]); // WRONG — selectedNode aquí destruye cytoscape on each click
```

El flujo roto:
1. Usuario hace click en nodo
2. `setSelectedNode(nodeId)` actualiza estado
3. `selectedNode` cambió → `useEffect` se re-ejecuta
4. `cyRef.current.destroy()` destruye el grafo
5. Se crea un nuevo grafo → el nodo seleccionado se pierde
6. Infinite loop si el usuario sigue clickando

---

## Files

- Modify: `components/Study/NetworkVisualization.tsx`

---

### Task 1: Fix the dependency array and use a ref for selectedNode in the event listener

**Files:**
- Modify: `components/Study/NetworkVisualization.tsx`

- [ ] **Step 1: Agregar `selectedNodeRef` para acceso sin stale closure**

Reemplazar en `NetworkVisualization.tsx` las líneas 41–42:

```typescript
// ANTES
const [selectedNode, setSelectedNode] = useState<string | null>(null);
const [cy, setCy] = useState<cytoscape.Core | null>(null);

// DESPUÉS
const [selectedNode, setSelectedNode] = useState<string | null>(null);
const selectedNodeRef = useRef<string | null>(null);
const [cy, setCy] = useState<cytoscape.Core | null>(null);
```

- [ ] **Step 2: Sincronizar el ref cada vez que el estado cambia**

Agregar justo después de la declaración de estados, antes del primer `useEffect`:

```typescript
useEffect(() => {
  selectedNodeRef.current = selectedNode;
}, [selectedNode]);
```

- [ ] **Step 3: Usar `selectedNodeRef` en el event listener del tap**

Cambiar las líneas 181–187 (el event listener de `tap node`):

```typescript
// ANTES
cyInstance.on('tap', 'node', (event) => {
  const node = event.target;
  const nodeId = node.id();
  setSelectedNode(nodeId === selectedNode ? null : nodeId);
});

// DESPUÉS
cyInstance.on('tap', 'node', (event) => {
  const node = event.target;
  const nodeId = node.id();
  setSelectedNode(nodeId === selectedNodeRef.current ? null : nodeId);
});
```

- [ ] **Step 4: Eliminar `selectedNode` del array de dependencias**

Cambiar la línea 211:

```typescript
// ANTES
}, [connections, currentChapter, selectedNode]);

// DESPUÉS
}, [connections, currentChapter]);
```

- [ ] **Step 5: Verificar que el cleanup del effect sigue correcto**

Las líneas 206–210 deben quedar exactamente así (sin cambios):

```typescript
return () => {
  if (cyRef.current) {
    cyRef.current.destroy();
    cyRef.current = null;
  }
};
```

Agregar `cyRef.current = null` después del destroy si no está (evita referencias colgantes).

- [ ] **Step 6: Probar manualmente**

```
1. npm run dev
2. Navegar a /study/genesis/1
3. Click en tab "Conexiones"
4. Esperar que cargue el grafo
5. Click en cualquier nodo periférico
6. Verificar: el panel de detalle aparece debajo
7. Click en otro nodo
8. Verificar: el panel cambia sin que el grafo se resetee
9. Click en el fondo del grafo
10. Verificar: el panel desaparece, el grafo sigue igual
```

- [ ] **Step 7: Commit**

```bash
cd iBible/myscriptum
git add components/Study/NetworkVisualization.tsx
git commit -m "fix: corregir loop infinito en NetworkVisualization al seleccionar nodos"
```
