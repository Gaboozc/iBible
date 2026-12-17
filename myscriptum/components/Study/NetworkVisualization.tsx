'use client';

import { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw, Network } from 'lucide-react';
import type cytoscape from 'cytoscape';

interface Connection {
  type: 'historical' | 'thematic' | 'prophetic' | 'typological' | 'lexical' | string;
  reference: string;
  title: string;
  description: string;
}

interface NetworkVisualizationProps {
  connections?: Connection[];
  currentChapter?: string;
}

const typeColors: Record<string, { bg: string; border: string; text: string }> = {
  historical: { bg: '#DBEAFE', border: '#0369A1', text: '#082F49' },
  thematic: { bg: '#E9D5FF', border: '#7C3AED', text: '#4C1D95' },
  prophetic: { bg: '#FEE2E2', border: '#DC2626', text: '#7F1D1D' },
  typological: { bg: '#FEF3C7', border: '#D97706', text: '#78350F' },
  lexical: { bg: '#DCFCE7', border: '#16A34A', text: '#15803D' },
};

const typeLabels: Record<string, string> = {
  historical: 'Histórica',
  thematic: 'Temática',
  prophetic: 'Profética',
  typological: 'Tipológica',
  lexical: 'Léxica',
};

export function NetworkVisualization({
  connections = [],
  currentChapter = 'Capítulo',
}: NetworkVisualizationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const selectedNodeRef = useRef<string | null>(null);
  const [cy, setCy] = useState<cytoscape.Core | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLegendOpen, setIsLegendOpen] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsLegendOpen(window.innerWidth >= 768);
  }, []);

  useEffect(() => {
    selectedNodeRef.current = selectedNode;
  }, [selectedNode]);

  useEffect(() => {
    if (!containerRef.current || connections.length === 0) {
      setIsLoading(false);
      return;
    }

    // Dynamically import Cytoscape only on client
    const initializeCytoscape = async () => {
      try {
        const Cytoscape = (await import('cytoscape')).default;
        
        // Crear nodos y edges
        const nodes = [
          {
            data: {
              id: 'center',
              label: currentChapter,
              type: 'center',
            },
          },
          ...connections.map((conn, idx) => ({
            data: {
              id: `node-${idx}`,
              label: conn.reference,
              type: conn.type,
              title: conn.title,
              description: conn.description,
            },
          })),
        ];

        const edges = connections.map((_, idx) => ({
          data: {
            id: `edge-${idx}`,
            source: 'center',
            target: `node-${idx}`,
          },
        }));

        // Inicializar Cytoscape
        const cyInstance = Cytoscape({
          container: containerRef.current,
          elements: [...nodes, ...edges],
          style: [
            {
              selector: 'node[type = "center"]',
              style: {
                'background-color': '#1E40AF',
                label: 'data(label)',
                'text-valign': 'center',
                'text-halign': 'center',
                width: 80,
                height: 80,
                'font-size': 12,
                'font-weight': 'bold',
                color: '#fff',
                'padding': '10px',
                'text-wrap': 'wrap',
                'text-max-width': '70px',
              },
            },
            {
              selector: 'node[type != "center"]',
              style: {
                label: 'data(label)',
                'text-valign': 'center',
                'text-halign': 'center',
                width: 70,
                height: 70,
                'font-size': 11,
                color: '#1F2937',
                'padding': '8px',
                'text-wrap': 'wrap',
                'text-max-width': '65px',
                'border-width': 2,
              },
            },
            ...Object.entries(typeColors).map(([type, colors]) => ({
              selector: `node[type = "${type}"]`,
              style: {
                'background-color': colors.bg,
                'border-color': colors.border,
                color: colors.text,
              },
            })),
            {
              selector: 'node:selected',
              style: {
                width: 85,
                height: 85,
                'border-width': 3,
              },
            },
            {
              selector: 'edge',
              style: {
                'line-color': '#CBD5E1',
                'target-arrow-color': '#CBD5E1',
                'target-arrow-shape': 'triangle',
                width: 2,
                'arrow-scale': 1.2,
                'curve-style': 'bezier',
                'opacity': 0.8,
              },
            },
            {
              selector: 'edge:selected',
              style: {
                'line-color': '#3B82F6',
                'target-arrow-color': '#3B82F6',
                width: 3,
                opacity: 1,
              },
            },
          ],
          layout: {
            name: 'concentric',
            concentric: (node: cytoscape.NodeSingular) => (node.data().type === 'center' ? 100 : 50),
            levelWidth: () => 250,
            startAngle: Math.PI / 2,
            clockwise: true,
            animate: true,
            animationDuration: 500,
          },
          wheelSensitivity: 0.1,
          minZoom: 0.5,
          maxZoom: 3,
        });

        // Event listeners
        cyInstance.on('tap', 'node', (event) => {
          const node = event.target;
          const nodeId = node.id();
          setSelectedNode(nodeId === selectedNodeRef.current ? null : nodeId);
        });

        cyInstance.on('tap', (event) => {
          if (event.target === cyInstance) {
            setSelectedNode(null);
          }
        });

        setCy(cyInstance);
        cyRef.current = cyInstance;
        setIsLoading(false);
      } catch (error) {
        console.error('Error initializing Cytoscape:', error);
        setIsLoading(false);
      }
    };

    initializeCytoscape();

    return () => {
      if (cyRef.current) {
        cyRef.current.destroy();
        cyRef.current = null;
      }
    };
  }, [connections, currentChapter]);

  const handleZoomIn = () => {
    if (cy) cy.zoom(Math.min(cy.zoom() * 1.2, 3));
  };

  const handleZoomOut = () => {
    if (cy) cy.zoom(Math.max(cy.zoom() / 1.2, 0.5));
  };

  const handleReset = () => {
    if (cy) {
      cy.fit();
      cy.center();
      setSelectedNode(null);
    }
  };

  if (connections.length === 0) {
    return (
      <div className="bg-white rounded-lg p-6 border-2 border-dashed border-slate-300 text-center">
        <Network className="h-12 w-12 text-slate-300 mx-auto mb-3" />
        <p className="text-slate-600 font-medium">No hay conexiones para mostrar</p>
        <p className="text-xs text-slate-600 mt-1">Esta sección se llenará próximamente</p>
      </div>
    );
  }

  const selectedNodeIndex = selectedNode ? parseInt(selectedNode.replace('node-', '')) : -1;
  const selectedNodeData = selectedNodeIndex >= 0 ? connections[selectedNodeIndex] : null;

  return (
    <div className="space-y-4">
      {/* Controles */}
      <div className="flex gap-2 justify-end bg-white rounded-lg p-3 border border-slate-200">
        <button
          onClick={handleZoomIn}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-600 hover:text-slate-900"
          title="Zoom in (acercar)"
          aria-label="Acercar red"
        >
          <ZoomIn className="h-5 w-5" />
        </button>
        <button
          onClick={handleZoomOut}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-600 hover:text-slate-900"
          title="Zoom out (alejar)"
          aria-label="Alejar red"
        >
          <ZoomOut className="h-5 w-5" />
        </button>
        <button
          onClick={handleReset}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-600 hover:text-slate-900"
          title="Reset (vista inicial)"
          aria-label="Restablecer vista de red"
        >
          <RotateCcw className="h-5 w-5" />
        </button>
      </div>

      {/* Gráfo */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
              <p className="text-sm text-slate-600">Cargando red...</p>
            </div>
          </div>
        )}
        <div
          ref={containerRef}
          className="w-full h-[280px] md:h-[380px] lg:h-[450px] relative"
        />
      </div>

      {/* Detalle de nodo seleccionado */}
      {selectedNodeData && (
        <div className="bg-gradient-to-br from-blue-50 to-slate-50 border-2 border-blue-300 rounded-lg p-5 space-y-3 animate-in fade-in">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div
                className="w-5 h-5 rounded-full border-2 flex-shrink-0"
                style={{
                  backgroundColor:
                    typeColors[selectedNodeData.type as keyof typeof typeColors]?.bg ||
                    '#f0f0f0',
                  borderColor:
                    typeColors[selectedNodeData.type as keyof typeof typeColors]?.border ||
                    '#ccc',
                }}
              />
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                {typeLabels[selectedNodeData.type as keyof typeof typeLabels] || selectedNodeData.type}
              </span>
            </div>
            <h4 className="font-bold text-lg text-slate-900">{selectedNodeData.title}</h4>
            <p className="text-slate-700 leading-relaxed text-sm">{selectedNodeData.description}</p>
            <p className="text-xs text-slate-600 font-mono bg-slate-100 px-3 py-2 rounded inline-block">
              📖 {selectedNodeData.reference}
            </p>
          </div>
        </div>
      )}

      {/* Leyenda */}
      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <button
          type="button"
          onClick={() => setIsLegendOpen((prev) => !prev)}
          className="w-full flex items-center justify-between text-left"
          aria-label={isLegendOpen ? 'Colapsar leyenda' : 'Expandir leyenda'}
        >
          <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Tipos de Conexión</h5>
          <span className="text-xs text-slate-600">{isLegendOpen ? 'Ocultar' : 'Mostrar'}</span>
        </button>
        {isLegendOpen && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 mt-3">
            {Object.entries(typeColors).map(([type, colors]) => (
              <div key={type} className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded-lg border"
                  style={{ backgroundColor: colors.bg, borderColor: colors.border }}
                />
                <span className="text-xs text-slate-700 capitalize font-medium">
                  {typeLabels[type as keyof typeof typeLabels] || type}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
