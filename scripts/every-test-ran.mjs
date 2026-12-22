// Vitest reporter: a test that did not run is not a pass, however it was switched off. ESLint names the usual ways at
// their line; this also sees `{ skip: true }`, `ctx.skip()`, a test with no body and a rule switched off in a comment.
export default class EveryTestRan {
  onTestRunEnd(modules) {
    for (const m of modules) {
      for (const t of m.children.allTests("skipped")) {
        console.error(`every-test-ran: did not run: ${m.relativeModuleId} > ${t.fullName}`);
        process.exitCode = 1;
      }
    }
  }
}
