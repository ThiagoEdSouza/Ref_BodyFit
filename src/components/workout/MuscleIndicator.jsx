import React from 'react';
import { Card, CardContent } from '@/components/ui/card';

const MUSCLE_DATA = {
  peito: { label: 'Peito', color: '#3b82f6', areas: ['Peitoral maior', 'Peitoral menor'] },
  costas: { label: 'Costas', color: '#8b5cf6', areas: ['Latíssimo', 'Trapézio', 'Romboides'] },
  ombros: { label: 'Ombros', color: '#f59e0b', areas: ['Deltóide anterior', 'Deltóide lateral', 'Deltóide posterior'] },
  biceps: { label: 'Bíceps', color: '#10b981', areas: ['Bíceps braquial', 'Braquial'] },
  triceps: { label: 'Tríceps', color: '#ef4444', areas: ['Cabeça longa', 'Cabeça lateral', 'Cabeça medial'] },
  antebraco: { label: 'Antebraço', color: '#6366f1', areas: ['Flexores', 'Extensores'] },
  abdomen: { label: 'Abdômen', color: '#14b8a6', areas: ['Reto abdominal', 'Oblíquos', 'Transverso'] },
  quadriceps: { label: 'Quadríceps', color: '#f97316', areas: ['Vasto lateral', 'Vasto medial', 'Reto femoral'] },
  posterior: { label: 'Posterior', color: '#ec4899', areas: ['Bíceps femoral', 'Semitendíneo', 'Semimembranoso'] },
  gluteos: { label: 'Glúteos', color: '#a855f7', areas: ['Glúteo máximo', 'Glúteo médio', 'Glúteo mínimo'] },
  panturrilha: { label: 'Panturrilha', color: '#06b6d4', areas: ['Gastrocnêmio', 'Sóleo'] },
  corpo_inteiro: { label: 'Corpo Inteiro', color: '#64748b', areas: ['Múltiplos grupos musculares'] },
  cardio: { label: 'Cardio', color: '#f43f5e', areas: ['Sistema cardiovascular'] },
};

// SVG body outline positions for muscle highlighting
const MUSCLE_POSITIONS = {
  peito: { x: 50, y: 28, w: 36, h: 14 },
  costas: { x: 50, y: 30, w: 34, h: 16 },
  ombros: { x: 50, y: 20, w: 44, h: 10 },
  biceps: { x: 26, y: 35, w: 12, h: 14 },
  triceps: { x: 74, y: 35, w: 12, h: 14 },
  antebraco: { x: 22, y: 48, w: 10, h: 12 },
  abdomen: { x: 50, y: 42, w: 22, h: 14 },
  quadriceps: { x: 42, y: 60, w: 20, h: 16 },
  posterior: { x: 58, y: 60, w: 20, h: 16 },
  gluteos: { x: 50, y: 55, w: 24, h: 10 },
  panturrilha: { x: 50, y: 78, w: 18, h: 14 },
  corpo_inteiro: { x: 50, y: 50, w: 50, h: 60 },
  cardio: { x: 42, y: 28, w: 16, h: 12 },
};

export default function MuscleIndicator({ muscleGroup }) {
  const data = MUSCLE_DATA[muscleGroup];
  const pos = MUSCLE_POSITIONS[muscleGroup];
  
  if (!data) return null;

  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="p-4">
        <p className="text-sm font-medium mb-3">Músculo Trabalhado</p>
        <div className="flex items-center gap-4">
          {/* Body silhouette with highlighted muscle */}
          <div className="w-24 h-36 relative shrink-0">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {/* Body silhouette */}
              <ellipse cx="50" cy="12" rx="10" ry="11" fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth="0.5" />
              <rect x="38" y="22" width="24" height="26" rx="5" fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth="0.5" />
              <rect x="30" y="24" width="8" height="24" rx="4" fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth="0.5" />
              <rect x="62" y="24" width="8" height="24" rx="4" fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth="0.5" />
              <rect x="40" y="48" width="10" height="30" rx="4" fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth="0.5" />
              <rect x="52" y="48" width="10" height="30" rx="4" fill="hsl(var(--muted))" stroke="hsl(var(--border))" strokeWidth="0.5" />
              {/* Highlighted area */}
              {pos && (
                <ellipse
                  cx={pos.x}
                  cy={pos.y}
                  rx={pos.w / 2}
                  ry={pos.h / 2}
                  fill={data.color}
                  opacity="0.6"
                  className="animate-pulse"
                />
              )}
            </svg>
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: data.color }} />
              <span className="font-display font-bold">{data.label}</span>
            </div>
            <div className="space-y-1">
              {data.areas.map(area => (
                <p key={area} className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40" />
                  {area}
                </p>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}