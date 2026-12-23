// Build-time Answer-First wrapper delegating to CalcEngine's unified runtime summary templates
// while enforcing strict baseline word/character length & non-NaN verification on default pages.
export function answerFirst(engine, lang, slug, snap, date = "2026-12-23", opts = {}) {
  const zh = lang === "zh";
  const data = engine.renderAnswerFirstData(slug, snap, { lang, date, answerKey: opts.answerKey });
  if (!data) throw new Error(`Missing answer template for ${lang}/${slug}`);
  if (/undefined|NaN|Infinity/.test(data.summary)) {
    throw new Error(`Invalid baseline in ${lang}/${slug}: ${data.summary}`);
  }
  if (opts.enforceLength !== false) {
    const full = [data.summary, data.verified, data.label].join(" ");
    const fits = zh
      ? data.summary.length >= 80 && full.length <= 120
      : data.summary.split(/\s+/).length >= 40 && full.split(/\s+/).length <= 60;
    if (!fits) {
      throw new Error(`Answer length outside policy for ${lang}/${slug}: ${data.summary}`);
    }
  }
  return engine.renderAnswerFirstHtml(slug, snap, { lang, date, answerKey: opts.answerKey });
}
