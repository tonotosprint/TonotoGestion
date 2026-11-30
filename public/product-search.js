(function (global) {
  function normalizeProductSearch(value) {
    return String(value ?? "")
      .normalize("NFD")
      .toLocaleLowerCase("es-AR")
      .replace(/\p{M}/gu, "")
      .replace(/[^\p{L}\p{N}]/gu, "");
  }

  function rankProductSearch(product, query) {
    const term = normalizeProductSearch(query);
    if (!term) return Infinity;
    const name = normalizeProductSearch(product.name);
    const codes = [product.barcode, product.sku].map(normalizeProductSearch).filter(Boolean);
    const fields = [name, ...codes, normalizeProductSearch(product.category || "")].filter(Boolean);
    const tokens = term.match(/[\p{L}\p{N}]+/gu) || [];
    if (!fields.some((field) => tokens.every((token) => field.includes(token)))) return Infinity;
    if (codes.some((code) => code === term)) return 0;
    if (name === term) return 1;
    if (codes.some((code) => code.startsWith(term))) return 2;
    if (name.startsWith(term)) return 3;
    if (tokens.every((token) => name.includes(token))) return 4;
    return 5;
  }

  global.normalizeProductSearch = normalizeProductSearch;
  global.rankProductSearch = rankProductSearch;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = normalizeProductSearch;
    module.exports.rankProductSearch = rankProductSearch;
  }
})(globalThis);
