# Taste
- Prefers the agents/skills directory to be named `.agents` rather than `.claude`. Confidence: 0.6
- Prefers the agent to finish tasks end-to-end itself (install missing tools, reuse available local credentials) rather than handing steps back to the user to do manually. Confidence: 0.7
- For design/architecture work, prefers to be interviewed with clarifying questions (everything the agent considers necessary, in rounds) before the design is produced, rather than having the agent assume requirements. Confidence: 0.7
- Wants new work started on a new git branch (rather than committing on the current one). Confidence: 0.5
- Wants PRs opened against the production branch (`main`), never against intermediate branches — deploy previews (Netlify) only trigger for PRs targeting `main`. Confidence: 0.8
- Communicates with the agent in Spanish (docs and questions written in Spanish); respond in Spanish. Confidence: 0.6
- Shared repo files (agent flows, configs, skills) must stay model-provider-agnostic — never hardcode provider-specific model ids, since teammates use different providers/models (Command Code, GPT, Claude). Confidence: 0.8
