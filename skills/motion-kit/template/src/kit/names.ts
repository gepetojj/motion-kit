const GENERIC = ['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif', 'ui-monospace', 'ui-rounded', 'math', 'emoji'];
/** A face named like a generic family is replaced by the machine's own font, without an error. */
export const faceName = (n: string) => {if (GENERIC.includes(n.trim().toLowerCase())) throw new Error(`"${n}" is a generic family name: the browser would use its own font. Name the face after itself.`); return n;};
