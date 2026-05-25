import { useState } from 'react';
import { Button } from '@/components/ui/Button.tsx';
import { useSessionStore } from '../stores/sessionStore.ts';

export function SessionControls(): React.ReactElement {
  const isActive = useSessionStore((s) => s.isActive);
  const startSession = useSessionStore((s) => s.startSession);
  const stopSession = useSessionStore((s) => s.stopSession);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleToggle = async (): Promise<void> => {
    setIsLoading(true);
    try {
      if (isActive) {
        await stopSession();
      } else {
        await startSession();
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Command failed';
      console.error('[SessionControls]', message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant={isActive ? 'danger' : 'primary'}
      size="lg"
      isLoading={isLoading}
      onClick={handleToggle}
      className="w-full"
    >
      {isActive ? 'Stop Session' : 'Start Session'}
    </Button>
  );
}
