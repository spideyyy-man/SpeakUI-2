/** Each recipe is its own chunk, fetched when its lesson asks for it. */
const files = import.meta.glob<string>('../recipes/*.html', { query: '?raw', import: 'default' });

/** The code to take away for a concept, or null when it has none. */
export async function loadRecipe(slug: string): Promise<string | null> {
  const load = files[`../recipes/${slug}.html`];
  return load ? (await load()).replace(/\r\n/g, '\n') : null;
}
