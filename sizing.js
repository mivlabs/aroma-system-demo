/* Preliminary catalogue screening, not an engineering calculation. */
(function (publish) {
  const sizing = publish();
  if (typeof module === 'object' && module.exports) module.exports = sizing;
  else globalThis.AromaSizing = sizing;
})(function () {
  'use strict';
  const empty = value => value == null || value === '';
  const positive = value => typeof value === 'number' && Number.isFinite(value) && value > 0;
  const result = (candidate, effectiveModel, status, volume = null) =>
    ({candidate, effectiveModel, status, volume});
  function resolve({areaBand, area, height, manualModel} = {}) {
    const manual = manualModel === 0 || manualModel === 1 ? manualModel : null;
    if (empty(area) && empty(height)) {
      if (manual === null) return result(null, null, 'need-dimensions');
      if (manual === 0 && areaBand === 'large') return result(null, null, 'manual-ineligible');
      return result(null, manual, 'preference');
    }
    if (!positive(area) || !positive(height)) return result(null, null, 'need-dimensions');
    const volume = area * height;
    if (!positive(volume)) return result(null, null, 'need-dimensions');
    if (volume > 9000) return result(null, null, 'outside-catalog', volume);
    const candidate = area <= 150 && volume <= 450 ? 0 : 1;
    if (candidate === 1 && manual === 0) return result(candidate, null, 'manual-ineligible', volume);
    return result(candidate, manual ?? candidate, manual === null ? 'candidate' : 'preference', volume);
  }
  return Object.freeze({resolve});
});
