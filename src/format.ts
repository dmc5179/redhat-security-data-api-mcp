// Roughly 25K tokens, which matches Claude Code's default MCP output limit.
const MAX_OUTPUT_CHARS = Number(process.env.MCP_MAX_OUTPUT_CHARS ?? "100000");

const capEnabled = () => MAX_OUTPUT_CHARS > 0;

/**
 * Serialize an API response for the model as compact JSON (pretty-printing
 * costs about 40% more tokens for no gain in readability to a model).
 *
 * If the result is too long: for arrays, keep as many whole items as fit so
 * the JSON stays valid; otherwise cut the text. Either way, append a note
 * telling the model what was dropped and how to narrow the query.
 */
export function formatResult(data: unknown): string {
  const full = JSON.stringify(data);
  if (!capEnabled() || full.length <= MAX_OUTPUT_CHARS) return full;

  if (Array.isArray(data)) {
    const kept: string[] = [];
    let size = 2; // "[" + "]"
    for (const item of data) {
      const s = JSON.stringify(item);
      if (size + s.length + 1 > MAX_OUTPUT_CHARS) break;
      kept.push(s);
      size += s.length + 1;
    }
    return (
      `[${kept.join(",")}]\n\n` +
      `[Output truncated: returned ${kept.length} of ${data.length} results on this page ` +
      `(${full.length} characters; limit ${MAX_OUTPUT_CHARS}). ` +
      "Use a smaller per_page and the page parameter, or add filters, to see the rest.]"
    );
  }

  return (
    full.slice(0, MAX_OUTPUT_CHARS) +
    `\n\n[Output truncated: ${full.length} characters, showing the first ${MAX_OUTPUT_CHARS}. ` +
    "The JSON above is incomplete.]"
  );
}
