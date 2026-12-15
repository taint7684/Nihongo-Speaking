// The compatibility build exists only for regression testing old user workflows.
export const legacyStudy =
  import.meta.env.DEV && import.meta.env.VITE_LEGACY_STUDY === "true";
