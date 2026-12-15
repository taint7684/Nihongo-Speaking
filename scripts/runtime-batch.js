// The canonical JSON and teacher packets keep full tokenization and provenance.
export function runtimeBatch(batch) {
  return JSON.parse(
    JSON.stringify(batch, (key, value) => {
      if (["tokens", "fit", "expanded"].includes(key)) return undefined;
      if ((key === "question" || key === "answer") && value?.tokens)
        return undefined;
      return value;
    }),
  );
}
export function runtimeBatchPlugin() {
  return {
    name: "nihongo-runtime-batch",
    enforce: "pre",
    transform(source, id) {
      if (!/\/content\/v3\/lot-\d{2}\.json$/.test(id)) return;
      return {
        code: JSON.stringify(runtimeBatch(JSON.parse(source))),
        map: null,
      };
    },
  };
}
