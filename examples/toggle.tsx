import { useState } from 'react';
import { SettingRow } from '@/components/ui/setting-row';
import { Toggle } from '@/components/ui/toggle';

const SETTINGS = [
  { id: 'profiles', label: 'Public profiles' },
  { id: 'short-plays', label: 'Count short plays' },
  { id: 'new-titles', label: 'Tell me about new titles' },
];

export function ServerSettings() {
  const [on, setOn] = useState<Record<string, boolean>>({ profiles: true });

  return (
    <div className="fui-setting-row__rows" style={{ width: '100%' }}>
      {SETTINGS.map(({ id, label }) => (
        <SettingRow key={id} id={id} label={label}>
          <Toggle checked={!!on[id]} onChange={(next) => setOn({ ...on, [id]: next })} aria-labelledby={`${id}-label`} />
        </SettingRow>
      ))}
    </div>
  );
}
