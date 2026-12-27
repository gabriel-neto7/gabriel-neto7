// Runs on Cloudflare at the first minute of every hour and starts the README cards workflow.
// GitHub's own schedule was starting it about five hours late.
const WORKFLOW = 'https://api.github.com/repos/gabriel-neto7/gabriel-neto7/actions/workflows/cards.yml/dispatches';

export default {
  async scheduled(event, env) {
    // The key lives only in Cloudflare, as a secret. It can run workflows in this repository and nothing else.
    if (!env.GITHUB_TOKEN) throw new Error('GITHUB_TOKEN is missing');
    const answer = await fetch(WORKFLOW, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'cards-trigger',
      },
      body: JSON.stringify({ ref: 'main' }),
    });
    // Throwing marks the run as failed in the Cloudflare panel, instead of failing in silence.
    if (!answer.ok) throw new Error(`GitHub answered ${answer.status}`);
  },
};
