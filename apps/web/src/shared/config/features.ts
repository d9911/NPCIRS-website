// VITE_* values are inlined at build time: changing the profile needs a rebuild.
const PROFILES = ['production', 'development'] as const;
type Profile = (typeof PROFILES)[number];

const FEATURES = {
  /** "Import from Word" in the suppliers grid. */
  importDocx: { production: true, development: true },
  /** "Print to Word" in the suppliers grid. */
  exportDocx: { production: true, development: true },
  /** Pointer tilt on dashboard cards. */
  tilt: { production: true, development: true },
} as const satisfies Record<string, Record<Profile, boolean>>;

export type Feature = keyof typeof FEATURES;

function readProfile(): Profile {
  const raw = import.meta.env.VITE_FEATURE_PROFILE || 'production';
  if (!(PROFILES as readonly string[]).includes(raw)) {
    throw new Error(`VITE_FEATURE_PROFILE must be one of ${PROFILES.join(', ')}, got "${raw}"`);
  }
  return raw as Profile;
}

const profile = readProfile();

export const featureEnabled = (feature: Feature) => FEATURES[feature][profile];
