import { CodeLine } from '@/components/ui/code-block';
import { CopyButton } from '@/components/ui/copy';

const SERVER = 'http://192.168.1.10:8096';

export function ConnectInstructions() {
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <CodeLine text={`curl -fsS ${SERVER}/health`} label="Copy the command" />
      <span className="fui-copy__row">
        <code className="mono">{SERVER}</code>
        <CopyButton text={SERVER} label="Copy the address" />
      </span>
    </div>
  );
}
