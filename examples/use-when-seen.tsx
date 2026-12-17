import { useWhenSeen } from '@/components/motion/hooks';
import { pen } from '@/components/motion/motion';

/** A signature that is written the first time it is scrolled to. */
export function Signature() {
  const line = useWhenSeen<SVGPathElement>((path) => {
    pen(path, 'glide');
  });

  return (
    <svg viewBox="0 0 220 80" width={220} role="img" aria-label="A signature">
      <path
        ref={line}
        d="M8 56c18-34 36-44 40-30S20 70 30 60s24-40 26-34-12 34 0 32 24-46 26-50-18 52-4 48 26-32 34-22-6 24 6 22 30-14 60-22"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </svg>
  );
}
