import type { MessageCardInput } from "@/lib/aiTypes";

export function generateMessageCard(input: MessageCardInput): string {
  const name = input.recipientName?.trim();
  const note = input.note?.trim();
  const dear = name ? `${name},` : "Dear friend,";

  const fragments: Record<MessageCardInput["tone"], string[]> = {
    romantic: [
      `For you, with all my love. Every bloom here holds a little piece of my heart.`,
      `${dear} these flowers are a quiet promise — beauty that lasts, like us.`,
    ],
    friendly: [
      `${dear} wishing you joy, color, and a day as bright as you are!`,
      `Hey${name ? ` ${name}` : ""}! Hope this bouquet steals a smile — you deserve it.`,
    ],
    formal: [
      `With warm regards and sincere appreciation.`,
      `${dear} please accept this gesture with our gratitude and best wishes.`,
    ],
    warm: [
      `${dear} thinking of you today and sending warmth in every petal.`,
      `A small bouquet, a big hug in flower form — hope it lifts your spirit.`,
    ],
    playful: [
      `${dear} ta-da! Flowers that refuse to be boring — just like you.`,
      `Plot twist: you’re amazing. These blooms are just the supporting cast.`,
    ],
  };

  const pool = fragments[input.tone] ?? fragments.warm;
  let body = pool[Math.floor(Math.random() * pool.length)];

  if (note) {
    body = `${body}\n\n${note}`;
  }

  return body.trim();
}
