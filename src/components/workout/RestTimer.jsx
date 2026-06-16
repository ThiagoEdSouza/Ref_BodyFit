import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Pause, RotateCcw, Timer } from 'lucide-react';

export default function RestTimer({ defaultSeconds = 60 }) {
  const [seconds, setSeconds] = useState(defaultSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isRunning && seconds > 0) {
      intervalRef.current = setInterval(() => {
        setSeconds(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            // Vibrate if available
            if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, seconds]);

  const reset = () => {
    setIsRunning(false);
    setSeconds(defaultSeconds);
  };

  const toggle = () => setIsRunning(!isRunning);

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const progress = ((defaultSeconds - seconds) / defaultSeconds) * 100;

  return (
    <Card className="border-0 shadow-sm overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Timer className="w-4 h-4 text-primary" />
          <p className="text-sm font-medium">Cronômetro de Descanso</p>
        </div>
        
        <div className="relative flex items-center justify-center py-4">
          {/* Circular progress */}
          <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50" cy="50" r="45"
              fill="none"
              stroke="hsl(var(--muted))"
              strokeWidth="6"
            />
            <circle
              cx="50" cy="50" r="45"
              fill="none"
              stroke={seconds === 0 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))'}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 45}`}
              strokeDashoffset={`${2 * Math.PI * 45 * (1 - progress / 100)}`}
              className="transition-all duration-1000 ease-linear"
            />
          </svg>
          <div className="absolute text-center">
            <span className={`text-3xl font-display font-bold tabular-nums ${seconds === 0 ? 'text-destructive' : ''}`}>
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="flex justify-center gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={reset}
            className="rounded-full w-10 h-10"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
          <Button
            size="icon"
            onClick={toggle}
            className={`rounded-full w-12 h-12 ${isRunning ? 'bg-orange-500 hover:bg-orange-600' : 'bg-primary'}`}
          >
            {isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}