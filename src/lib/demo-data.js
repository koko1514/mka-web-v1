// Salinan jawaban Odoo untuk mode demo, dibuat dengan `npm run demo:save`.
export const callKey = (model, method, params) =>
  JSON.stringify([model, method, params]);

let calls = null;

export const readDemoData = async (model, method, params) => {
  calls ??= (await import("@/data/odoo-demo.json")).default.calls;
  const key = callKey(model, method, params);
  if (Object.hasOwn(calls, key)) return structuredClone(calls[key]);

  // Permintaan di luar salinan, misalnya ID yang tidak ada.
  console.warn("Tidak ada di salinan data demo:", key);
  return method === "search_count" ? 0 : [];
};

// Hanya dipakai scripts/save-demo-data.mjs saat menyalin data.
export const recordCall = async (model, method, params, result) => {
  const { appendFile } = await import("node:fs/promises");
  await appendFile(
    process.env.ODOO_RECORD_FILE,
    `${JSON.stringify([callKey(model, method, params), result])}\n`,
  );
};
