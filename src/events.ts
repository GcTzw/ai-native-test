import { env } from 'cloudflare:workers';

type EventRow = {
  slug: string;
  title: string;
  genre: string;
  image: string;
  day: string;
  time: string;
  minutes: number;
  intro: string;
  story: string;
  question: string | null;
  answer: string | null;
  ticket_url: string | null;
  is_demo: number;
};

const weekday = new Intl.DateTimeFormat('zh-TW', { weekday: 'short', timeZone: 'Asia/Taipei' });
const publicEvents = `
  SELECT slug, title, genre, image, day, time, minutes, intro, story, question, answer, ticket_url, is_demo
  FROM events
  WHERE published = 1 AND genre IS NOT NULL AND image IS NOT NULL
    AND day IS NOT NULL AND time IS NOT NULL AND minutes IS NOT NULL
    AND intro IS NOT NULL AND story IS NOT NULL
`;

function toShow(row: EventRow) {
  const startsAt = row.day + 'T' + row.time + ':00+08:00';
  const date = new Date(startsAt);
  const image = ['jazz', 'strings', 'choir'].includes(row.image) ? row.image : 'jazz';
  let ticketUrl: string | undefined;
  if (!row.is_demo && row.ticket_url) {
    try {
      const url = new URL(row.ticket_url);
      if (url.protocol === 'https:') ticketUrl = url.href;
    } catch {
      // Invalid links are not shown.
    }
  }
  return { ...row, image, startsAt, ticketUrl,
    week: Number.isNaN(date.getTime()) ? '' : weekday.format(date).replace(/^週/, '') };
}

export async function listEvents(limit: number) {
  const { results } = await env.DB.prepare(publicEvents + ' ORDER BY day, time, slug LIMIT ?')
    .bind(limit).all<EventRow>();
  return results.map(toShow);
}

export async function getEvent(slug: string) {
  const row = await env.DB.prepare(publicEvents + ' AND slug = ?').bind(slug).first<EventRow>();
  return row ? toShow(row) : null;
}
