export type RuleVolatility = 'high' | 'medium' | 'low';
export type FindingSource = 'deterministic_rule' | 'semantic_llm';

export const VOLATILITY_FRESHNESS_DAYS: Readonly<Record<RuleVolatility, number>> = {
  high: 90,
  medium: 180,
  low: 365,
};

export interface ComplianceRuleMeta {
  readonly ruleId: string;
  readonly sourceCitation: string;
  readonly effectiveFrom: string;
  readonly effectiveTo: string;
  readonly lastVerifiedAt: string;
  readonly volatility: RuleVolatility;
}

export interface ComplianceFinding {
  readonly ruleId: string;
  readonly severity: 'blocker' | 'warning' | 'info';
  readonly message: string;
  readonly source: FindingSource;
  readonly sourceCitation: string;
}

export interface ComplianceDocument {
  readonly docId: string;
  readonly text: string;
  readonly fields: Readonly<Record<string, string | number | boolean>>;
}

export type RuleEvaluator = (doc: ComplianceDocument, meta: ComplianceRuleMeta) => ComplianceFinding | null;

export interface HybridComplianceRule {
  readonly meta: ComplianceRuleMeta;
  readonly evaluate?: RuleEvaluator;
}

export interface ComplianceCheckOptions {
  readonly asOfDate: string;
  readonly offlineOnly?: boolean;
  readonly remoteLlmAllowed?: boolean;
  readonly semanticSuggestions?: readonly Omit<ComplianceFinding, 'source'>[];
}

export interface ComplianceCheckReport {
  readonly schemaVersion: 'ComplianceResult/v2';
  readonly domain: 'customs-doc-check';
  readonly offlineOnlyEnforced: boolean;
  readonly disclaimer: string;
  readonly deterministicFindings: readonly ComplianceFinding[];
  readonly semanticFindings: readonly ComplianceFinding[];
  readonly freshnessWarnings: readonly string[];
  readonly passedDeterministicGate: boolean;
}

function daysBetween(laterIso: string, earlierIso: string): number {
  return Math.floor((Date.parse(`${laterIso}T00:00:00Z`) - Date.parse(`${earlierIso}T00:00:00Z`)) / 86_400_000);
}

export const DEFAULT_CUSTOMS_DOC_RULES: readonly HybridComplianceRule[] = [
  {
    meta: {
      ruleId: 'CUST-WEIGHT-01',
      sourceCitation: 'GACC Customs Declaration Filling Specification (Gross >= Net Weight)',
      effectiveFrom: '2024-01-01',
      effectiveTo: '2027-12-31',
      lastVerifiedAt: '2026-04-15',
      volatility: 'high',
    },
    evaluate: (doc, meta) => {
      const gross = Number(doc.fields['grossWeightKg'] ?? 0);
      const net = Number(doc.fields['netWeightKg'] ?? 0);
      if (gross < net || net <= 0) {
        return {
          ruleId: meta.ruleId,
          severity: 'blocker',
          message: `Invalid weight declaration: gross (${gross}kg) must be >= net (${net}kg) > 0.`,
          source: 'deterministic_rule',
          sourceCitation: meta.sourceCitation,
        };
      }
      return null;
    },
  },
];

export function runCustomsDocCheckV2(
  doc: ComplianceDocument,
  rules: readonly HybridComplianceRule[] = DEFAULT_CUSTOMS_DOC_RULES,
  options: ComplianceCheckOptions = { asOfDate: '2026-06-01', offlineOnly: true },
): ComplianceCheckReport {
  const offlineOnly = options.offlineOnly ?? true;
  if (offlineOnly && options.remoteLlmAllowed) {
    throw new Error('Trade/customs confidentiality guard: remoteLlmAllowed is forbidden when offlineOnly is enforced.');
  }
  const deterministicFindings: ComplianceFinding[] = [];
  const freshnessWarnings: string[] = [];

  for (const rule of rules) {
    const { meta } = rule;
    const maxDays = VOLATILITY_FRESHNESS_DAYS[meta.volatility];
    if (options.asOfDate < meta.effectiveFrom || options.asOfDate > meta.effectiveTo) {
      freshnessWarnings.push(`Rule ${meta.ruleId} is outside effective dates.`);
    } else if (daysBetween(options.asOfDate, meta.lastVerifiedAt) > maxDays) {
      freshnessWarnings.push(`Rule ${meta.ruleId} exceeded ${maxDays}d high-volatility freshness budget.`);
    }
    if (rule.evaluate) {
      const finding = rule.evaluate(doc, meta);
      if (finding) deterministicFindings.push({ ...finding, source: 'deterministic_rule' });
    }
  }

  return {
    schemaVersion: 'ComplianceResult/v2',
    domain: 'customs-doc-check',
    offlineOnlyEnforced: offlineOnly,
    disclaimer: 'Customs document pre-check only; not an official customs clearance or legal determination.',
    deterministicFindings,
    semanticFindings: (options.semanticSuggestions ?? []).map((s) => ({ ...s, source: 'semantic_llm' })),
    freshnessWarnings,
    passedDeterministicGate: !deterministicFindings.some((f) => f.severity === 'blocker'),
  };
}
