// What tools/build-site.mjs adds to an import.

declare module 'finmotion:examples' {
  import type { ComponentType } from 'react';

  export interface Shown {
    /** The component the example exports, and its file as it stands. */
    Example: ComponentType;
    source: string;
  }
  /** Every file of examples/, by its name. */
  export const EXAMPLES: Record<string, Shown>;
}

declare module 'finui:motion' {
  /** FinUI's Motion choice: each option, and the tokens a preset with it sets. */
  export const CHOICES: { key: string; label: string; tokens?: Record<string, string> }[];
}
