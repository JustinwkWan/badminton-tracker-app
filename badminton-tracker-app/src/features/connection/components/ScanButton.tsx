import { Button } from '@/components/ui/Button.tsx';
import { useConnectionStore } from '../stores/connectionStore.ts';

export function ScanButton() {
  const { status, connect, disconnect } = useConnectionStore();
  const isConnecting = status === 'connecting';
  const isConnected = status === 'connected';

  if (isConnected) {
    return (
      <Button variant="danger" size="lg" onClick={disconnect}>
        Disconnect
      </Button>
    );
  }

  return (
    <Button size="lg" isLoading={isConnecting} onClick={connect}>
      {isConnecting ? 'Scanning...' : 'Connect to Racket'}
    </Button>
  );
}
