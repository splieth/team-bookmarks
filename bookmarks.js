window.BOOKMARKS = {
  "title": "Team Bookmarks",
  "subtitle": "Everything we use every day – in one place.",
  "groups": [
    {
      "id": "code",
      "name": "Code & Reviews",
      "description": "Repositories, pull requests and code search",
      "bookmarks": [
        {
          "name": "GitHub – Organization",
          "url": "https://github.com/",
          "description": "All team repositories, issues and pull requests.",
          "tags": [
            "git",
            "repo"
          ]
        },
        {
          "name": "Open Pull Requests",
          "url": "https://github.com/pulls",
          "description": "PRs where you're requested as a reviewer.",
          "tags": [
            "git",
            "review"
          ]
        },
        {
          "name": "Conventional Commits",
          "url": "https://www.conventionalcommits.org/",
          "description": "Our convention for commit messages.",
          "tags": [
            "git",
            "guideline"
          ]
        }
      ]
    },
    {
      "id": "cicd",
      "name": "CI/CD & Deployment",
      "description": "Pipelines, releases and environments",
      "bookmarks": [
        {
          "name": "GitHub Actions",
          "url": "https://github.com/features/actions",
          "description": "Build and deploy pipelines for all services.",
          "tags": [
            "pipeline",
            "build"
          ]
        },
        {
          "name": "Azure DevOps",
          "url": "https://dev.azure.com/",
          "description": "Release pipelines and stage approvals.",
          "tags": [
            "pipeline",
            "release"
          ]
        },
        {
          "name": "Argo CD",
          "url": "https://argo-cd.readthedocs.io/",
          "description": "GitOps deployments to the Kubernetes clusters.",
          "tags": [
            "kubernetes",
            "release"
          ]
        }
      ]
    },
    {
      "id": "envs",
      "name": "Environments",
      "description": "Our app per stage, plus the cloud consoles behind it",
      "bookmarks": [
        {
          "name": "Web App",
          "url": "https://app-dev.example.com/",
          "description": "Latest main build, deployed on every merge.",
          "stage": "dev",
          "tags": [
            "app"
          ]
        },
        {
          "name": "Web App",
          "url": "https://app-int.example.com/",
          "description": "Release candidates for testing with other teams.",
          "stage": "int",
          "tags": [
            "app"
          ]
        },
        {
          "name": "Web App",
          "url": "https://app.example.com/",
          "description": "What our users see. Handle with care.",
          "stage": "prod",
          "tags": [
            "app"
          ]
        },
        {
          "name": "API Docs",
          "url": "https://api-dev.example.com/docs",
          "description": "Swagger UI of the backend, try requests right in the browser.",
          "stage": "dev",
          "tags": [
            "api",
            "docs"
          ]
        },
        {
          "name": "API Docs",
          "url": "https://api.example.com/docs",
          "description": "Swagger UI of the backend, try requests right in the browser.",
          "stage": "prod",
          "tags": [
            "api",
            "docs"
          ]
        },
        {
          "name": "Azure Portal",
          "url": "https://portal.azure.com/",
          "description": "Cloud resources, logs and configuration.",
          "tags": [
            "azure",
            "console"
          ]
        },
        {
          "name": "OpenAPI Specification",
          "url": "https://spec.openapis.org/oas/latest.html",
          "description": "Reference for writing API definitions.",
          "tags": [
            "api",
            "docs"
          ]
        }
      ]
    },
    {
      "id": "observability",
      "name": "Monitoring & Operations",
      "description": "Dashboards, logs and on-call",
      "bookmarks": [
        {
          "name": "Grafana",
          "url": "https://grafana.com/",
          "description": "Dashboards for latency, error rates and throughput.",
          "tags": [
            "monitoring",
            "dashboard"
          ]
        },
        {
          "name": "Application Insights",
          "url": "https://learn.microsoft.com/azure/azure-monitor/app/app-insights-overview",
          "description": "Request traces and exceptions from the backend.",
          "tags": [
            "azure",
            "monitoring",
            "logs"
          ]
        },
        {
          "name": "Status Page",
          "url": "https://www.githubstatus.com/",
          "description": "Current status of external dependencies.",
          "tags": [
            "monitoring"
          ]
        }
      ]
    },
    {
      "id": "team",
      "name": "Team & Organization",
      "description": "Planning, docs and communication",
      "bookmarks": [
        {
          "name": "Jira Board",
          "url": "https://www.atlassian.com/software/jira",
          "description": "Sprint board with all stories and bugs.",
          "tags": [
            "planning"
          ]
        },
        {
          "name": "Confluence – Team Space",
          "url": "https://www.atlassian.com/software/confluence",
          "description": "Architecture decisions, runbooks and onboarding.",
          "tags": [
            "docs",
            "onboarding"
          ]
        },
        {
          "name": "Retro Board",
          "url": "https://miro.com/",
          "description": "Whiteboard for retros and refinements.",
          "tags": [
            "planning",
            "meeting"
          ]
        }
      ]
    }
  ]
};
