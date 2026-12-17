module.exports = {
  forbidden: [
    { name: "acyclic", severity: "error", from: {}, to: { circular: true } },
    { name: "resolve-local", severity: "error", from: {}, to: { couldNotResolve: true, path: "^\\." } },
  ],
  options: {
    exclude: "(^|/)(node_modules|dist|test-preload|[^/]*\\.test\\.)",
    tsPreCompilationDeps: true,
  },
};
