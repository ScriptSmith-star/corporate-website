module.exports = {
  ci: {
    collect: {
      numberOfRuns: 3,
      startServerCommand: "PORT=3100 npm run start",
      startServerReadyPattern: "Ready",
      url: ["http://127.0.0.1:3100/", "http://127.0.0.1:3100/services/strategy-and-growth", "http://127.0.0.1:3100/insights/strategy-is-choosing-what-not-to-do"],
      settings: { chromeFlags: ["--no-sandbox", "--headless=new"], formFactor: "mobile", screenEmulation: { mobile: true, width: 412, height: 823, deviceScaleFactor: 2.625, disabled: false }, maxWaitForLoad: 60000 },
    },
    assert: { assertions: { "categories:performance": ["error", { minScore: 0.92 }], "categories:accessibility": ["warn", { minScore: 0.95 }], "categories:best-practices": ["warn", { minScore: 0.95 }], "categories:seo": ["warn", { minScore: 0.98 }] } },
    upload: { target: "filesystem" },
  },
};
