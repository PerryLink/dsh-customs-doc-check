import { describe, it, expect } from 'vitest';
import { runCustomsDocCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-customs-doc-check v2 compliance', () => {
  it('blocks gross weight lower than net weight', () => {
    const res = runCustomsDocCheckV2(
      { docId: 'CUS-1', text: 'Packing list', fields: { grossWeightKg: 90, netWeightKg: 100 } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.offlineOnlyEnforced).toBe(true);
    expect(res.passedDeterministicGate).toBe(false);
  });
});
