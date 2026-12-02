export const MAX_GENERATED_URLS = 10000;

export function parseVarConfig(text: string): Map<string, string[]> {
  return describeVarConfig(text).variables;
}

export function countCombinations(vars: Map<string, string[]>) {
  let count = 1;
  for (const values of vars.values()) {
    count *= values.length;
  }
  return count;
}

export type VarLineStatus = 'ok' | 'ignored';

export interface VarLineInfo {
  lineNumber: number;
  raw: string;
  status: VarLineStatus;
  /** 被忽略的原因;status 为 ok 时为空 */
  reason?: string;
  name?: string;
  values?: string[];
}

export interface VarConfigSummary {
  lines: VarLineInfo[];
  variables: Map<string, string[]>;
  combinationCount: number;
  validLineCount: number;
  ignoredLineCount: number;
}

/**
 * 逐行解释 `name = v1 | v2` 配置,用于生成前的实时预览。
 * 规则与 `parseVarConfig` 完全一致:没有 `=`、参数名为空、取值为空的行都会被忽略。
 */
export function describeVarConfig(text: string): VarConfigSummary {
  const lines: VarLineInfo[] = [];
  const variables = new Map<string, string[]>();
  const effectiveLines = new Map<string, VarLineInfo>();

  text.split('\n').forEach((raw, index) => {
    const lineNumber = index + 1;
    if (raw.trim() === '') {
      return;
    }

    const eq = raw.indexOf('=');
    if (eq < 0) {
      lines.push({ lineNumber, raw: raw.trim(), status: 'ignored', reason: '缺少 = 号' });
      return;
    }

    const name = raw.slice(0, eq).trim();
    if (!name) {
      lines.push({ lineNumber, raw: raw.trim(), status: 'ignored', reason: '参数名为空' });
      return;
    }

    const values = raw
      .slice(eq + 1)
      .split('|')
      .map((value) => value.trim())
      .filter(Boolean);
    if (values.length === 0) {
      lines.push({ lineNumber, raw: raw.trim(), status: 'ignored', reason: '没有取值' });
      return;
    }

    const previous = effectiveLines.get(name);
    if (previous) {
      previous.status = 'ignored';
      previous.reason = `已被第 ${lineNumber} 行的同名参数覆盖`;
    }
    const info: VarLineInfo = { lineNumber, raw: raw.trim(), status: 'ok', name, values };
    variables.set(name, values);
    effectiveLines.set(name, info);
    lines.push(info);
  });

  const validLineCount = variables.size;

  return {
    lines,
    variables,
    combinationCount: variables.size === 0 ? 0 : countCombinations(variables),
    validLineCount,
    ignoredLineCount: lines.length - validLineCount,
  };
}

function cartesian<T>(arrays: T[][]): T[][] {
  return arrays.reduce<T[][]>((acc, cur) => acc.flatMap((a) => cur.map((v) => [...a, v])), [[]]);
}

export interface GenerateResult {
  urls: string[];
  error?: string;
}

function guardedCombos(vars: Map<string, string[]>, max: number): { combos: string[][]; error?: string } {
  const count = countCombinations(vars);
  if (count > max) {
    return {
      combos: [],
      error: `组合数为 ${count.toLocaleString('en-US')} 条,超过上限 ${max.toLocaleString(
        'en-US',
      )} 条,请减少参数或取值。`,
    };
  }
  return { combos: cartesian([...vars.values()]) };
}

export function generateComboUrls({
  base,
  config,
  max = MAX_GENERATED_URLS,
}: {
  base: string;
  config: string;
  max?: number;
}): GenerateResult {
  const vars = parseVarConfig(config);
  if (vars.size === 0) {
    return { urls: [] };
  }
  const names = [...vars.keys()];
  const { combos, error } = guardedCombos(vars, max);
  if (error) {
    return { urls: [], error };
  }
  const separator = base.includes('?') ? '&' : '?';
  const urls = combos.map((combo) => {
    const pairs = names.map((n, i) => `${encodeURIComponent(n)}=${encodeURIComponent(combo[i])}`);
    return `${base}${separator}${pairs.join('&')}`;
  });
  return { urls };
}

export function generateTemplateUrls({
  template,
  config,
  max = MAX_GENERATED_URLS,
}: {
  template: string;
  config: string;
  max?: number;
}): GenerateResult {
  const vars = parseVarConfig(config);
  const names = [...vars.keys()];
  const { combos, error } = guardedCombos(vars, max);
  if (error) {
    return { urls: [], error };
  }
  const urls = combos.map((combo) => {
    let url = template;
    names.forEach((name, i) => {
      url = url.split(`{{${name}}}`).join(combo[i]);
    });
    return url;
  });
  return { urls };
}
