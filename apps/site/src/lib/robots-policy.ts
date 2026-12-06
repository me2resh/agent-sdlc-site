// Owner decision (GH-80): allow every named crawler below, and keep the
// wildcard allow. Each name is its own group so a crawler that reads only
// its own group still gets Allow: /.

export const aiCrawlers = [
  'GPTBot',
  'ChatGPT-User',
  'OAI-SearchBot',
  'ClaudeBot',
  'Claude-Web',
  'anthropic-ai',
  'Google-Extended',
  'PerplexityBot',
  'CCBot',
  'Bytespider',
  'Applebot-Extended',
  'cohere-ai'
] as const;
