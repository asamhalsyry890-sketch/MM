function hasClaudeKey() {
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}

async function claudeJson(name, schema, system, input) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY.trim(),
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL?.trim() || 'claude-sonnet-5',
      max_tokens: 1600,
      thinking: { type: 'disabled' },
      output_config: { format: { type: 'json_schema', schema } },
      system,
      messages: [{ role: 'user', content: JSON.stringify(input) }],
    }),
    signal: AbortSignal.timeout(25000),
  });

  if (!response.ok) {
    console.warn('Claude ' + name + ' returned HTTP', response.status);
    throw new Error('AI request failed');
  }

  const data = await response.json();
  const content = data.content?.filter(block => block.type === 'text').map(block => block.text).join('');
  if (data.stop_reason !== 'end_turn' || !content) {
    throw new Error('Incomplete AI response');
  }
  return JSON.parse(content);
}

module.exports = { claudeJson, hasClaudeKey };
