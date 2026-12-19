function hasGroqKey() {
  return Boolean(process.env.GROQ_API_KEY?.trim());
}

async function groqJson(name, schema, system, input) {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + process.env.GROQ_API_KEY.trim(),
    },
    body: JSON.stringify({
      model: 'openai/gpt-oss-20b',
      reasoning_effort: 'low',
      max_completion_tokens: 1400,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: JSON.stringify(input) },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: { name, strict: true, schema },
      },
    }),
    signal: AbortSignal.timeout(12000),
  });

  if (!response.ok) {
    console.warn('Groq ' + name + ' returned HTTP', response.status);
    throw new Error('AI request failed');
  }

  const data = await response.json();
  const choice = data.choices?.[0];
  if (choice?.finish_reason !== 'stop' || typeof choice.message?.content !== 'string') {
    throw new Error('Incomplete AI response');
  }
  return JSON.parse(choice.message.content);
}

module.exports = { groqJson, hasGroqKey };
