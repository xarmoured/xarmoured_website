// Design flag for the v2 public site (docs/v2/07-rollout.md). Staging sets
// NEXT_PUBLIC_DESIGN_V2=true; production stays on v1 until Phase 4.
// NEXT_PUBLIC_ values are inlined at build time, so changing it needs a rebuild.
export const designV2 = process.env.NEXT_PUBLIC_DESIGN_V2 === 'true';
