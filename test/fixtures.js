const { bookmark, group, data } = require("./helpers");

const teamBookmarks = () => data(
  group("code", "Code & Reviews",
    bookmark("GitHub", "https://github.com/", { description: "All repositories", tags: ["git", "repo"] }),
    bookmark("Conventional Commits", "https://www.conventionalcommits.org/", { description: "Commit message rules", tags: ["git", "guideline"] }),
  ),
  group("cloud", "Cloud",
    bookmark("Azure Docs", "https://learn.microsoft.com/azure", { description: "Every service with examples", tags: ["azure", "docs"] }),
    bookmark("Azure Portal", "https://portal.azure.com/", { description: "Resources and logs", tags: ["azure", "console"] }),
  ),
  group("ops", "Monitoring",
    bookmark("Grafana", "https://grafana.example.com/", { description: "Latency dashboards", tags: ["monitoring"] }),
  ),
);

const stagedBookmarks = () => data(
  group("envs", "Environments",
    bookmark("Web App Prod", "https://app.example.com/", { stage: "prod", tags: ["webapp"] }),
    bookmark("Web App Dev", "https://app-dev.example.com/", { stage: "dev", tags: ["webapp"] }),
    bookmark("Admin Console", "https://admin.example.com/", { stage: ["prod", "int"] }),
    bookmark("Docs", "https://docs.example.com/"),
  ),
  group("ops", "Monitoring",
    bookmark("Grafana", "https://grafana.example.com/"),
  ),
);

module.exports = { teamBookmarks, stagedBookmarks };
