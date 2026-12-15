type Item = { title?: string; text: string; number?: number };
type ListBlock = { kind: 'ul' | 'ol'; items: Item[] };
type Block = { kind: 'paragraph'; text: string } | ListBlock;

// Keep the original reply for the chat history and the signed email transcript.
export function replyBlocks(reply: string): Block[] {
  const blocks: Block[] = [];
  function paragraph(text: string) {
    if (!text) return;
    const sentences = text.split(/(?<=[가-힣][.!?])\s+/);
    let group = '';
    for (const sentence of sentences) {
      if (group && (group.length + sentence.length > 76 || /^(?:다만|대신|원하시면|석현이 대표)/.test(sentence))) {
        blocks.push({kind:'paragraph', text:group});
        group = '';
      }
      group += (group ? ' ' : '') + sentence;
    }
    if (group) blocks.push({kind:'paragraph', text:group});
  }

  for (const raw of reply.split(/\r?\n/)) {
    // Some replies put every item on one line. Preserve compounds such as '개원·운영'.
    const line = raw.trim();
    const parts = line
      .replace(/([.!?：:])\s*(?=[·•])/g, '$1\n')
      .replace(/\s+(?=[·•]\s+[^:：.!?·•]{1,24}[:：]\s)/g, '\n')
      .replace(/([가-힣][.!?]|[:：])\s+(?=(?:-|\d{1,2}[.)])\s+)/g, '$1\n')
      .split('\n');
    for (const part of parts) {
      if (!part) continue;
      const marker = part.match(/^(?:[·•]\s*|[-*]\s+|(\d{1,2})[.)]\s+)(.+)$/);
      if (!marker) {
        paragraph(part);
        continue;
      }
      const kind = marker[1] ? 'ol' : 'ul';
      const previous = blocks.at(-1);
      const list: ListBlock = previous?.kind === kind ? previous : {kind, items:[]};
      if (previous !== list) blocks.push(list);

      // A closing sentence may follow the last bullet without its own line break.
      const [body, ...after] = marker[2].split(/(?<=[가-힣][.!?])\s+(?=이런 |이러한 |위 |이를 |이렇게 |원하시면|석현이 대표|추가로 |궁금한 |더 자세한 )/);
      const label = body.match(/^([^:：.!?]{1,24})[:：]\s+(.+)$/);
      list.items.push({
        number:marker[1] ? Number(marker[1]) : undefined,
        title:label?.[1].trim(),
        text:label?.[2] ?? body,
      });
      paragraph(after.join(' '));
    }
  }
  return blocks;
}
