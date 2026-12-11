/* Weryfikacja treści w Chrome (wywoływane przez tools/verify.py): VERIFY(jobs) -> wyniki w tej samej kolejności.
   job: { files, o: { probes, steps, widths, prompts, storage, settle } } */
window.VERIFY = async function (jobs) {
  const out = [];
  for (const j of jobs) {
    let r;
    try {
      const c = await KWEB.check(j.files, j.o || {});
      r = { ok: c.ok, key: c.key, timeout: !!c.timeout, text: c.res && c.res.text, log: c.res && (c.res.log || []).map(e => e.k + ':' + e.s), errs: c.res && c.res.errs, out: c.res && c.res.out };
      if (j.valid) r.valid = KWEB.validKey(j.files[j.valid] || '');
    } catch (e) { r = { ok: false, internal: String(e && e.stack || e) }; }
    out.push(r);
  }
  return out;
};
window.READY = true;
