// Pulls public feeds into news_items: articles via RSS, videos via the official
// YouTube Data API. Creator feeds keep Shorts only. Only headline, link, thumbnail
// and a short summary are stored; everything links back to the publisher.
import { createClient } from 'jsr:@supabase/supabase-js@2';

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const YT_KEY = Deno.env.get('YOUTUBE_API_KEY') ?? '';
const SHORT_MAX_S = 180;   // YouTube counts clips up to 3 minutes as Shorts
const CREATOR_PAGES = 4;   // look back ~200 uploads for channels that mostly post long videos

const strip = (s: string) =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
   .replace(/<[^>]*>/g, ' ')
   .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(+d))
   .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
   .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<')
   .replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
   .replace(/\s+/g, ' ').trim();

const tag = (xml: string, name: string): string => {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'));
  return m ? strip(m[1]) : '';
};
const attr = (xml: string, name: string, a: string): string => {
  const m = xml.match(new RegExp(`<${name}[^>]*\\s${a}="([^"]*)"`, 'i'));
  return m ? m[1] : '';
};
const blocks = (xml: string, name: string): string[] =>
  [...xml.matchAll(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'gi'))].map((m) => m[1]);

async function get(url: string): Promise<string> {
  const res = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'en-US,en;q=0.9', accept: 'text/html,application/rss+xml,application/xml;q=0.9,*/*;q=0.8' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.text();
}
async function getJson(url: string): Promise<any> {
  const res = await fetch(url, { headers: { accept: 'application/json' } });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body?.error?.message ? `${res.status}: ${String(body.error.message).replace(/<[^>]*>/g, '').slice(0, 120)}` : `HTTP ${res.status}`);
  return body;
}
function isoSeconds(d: string): number {
  const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d || '');
  if (!m) return 0;
  return (+(m[1] || 0)) * 86400 + (+(m[2] || 0)) * 3600 + (+(m[3] || 0)) * 60 + (+(m[4] || 0));
}

type Item = { kind: string; category: string; source: string; title: string; url: string; summary: string; image_url: string | null; video_id: string | null; published_at: string; duration_s?: number | null; is_short?: boolean };

async function youtubeItems(s: any): Promise<{ items: Item[]; channelId?: string; uploads?: string; scanned?: number }> {
  if (!YT_KEY) throw new Error('YOUTUBE_API_KEY not set');
  let uploads: string | undefined = s.yt_uploads_id ?? undefined;
  let channelId: string | undefined = s.yt_channel_id ?? undefined;

  if (!uploads) {
    const handle = String(s.yt_handle || '').replace(/^@/, '');
    const q = channelId ? `id=${channelId}` : `forHandle=${encodeURIComponent(handle)}`;
    let r = await getJson(`https://www.googleapis.com/youtube/v3/channels?part=contentDetails&${q}&key=${YT_KEY}`);
    if (!r.items?.length && !channelId) {
      const sr = await getJson(`https://www.googleapis.com/youtube/v3/search?part=snippet&type=channel&maxResults=1&q=${encodeURIComponent(handle)}&key=${YT_KEY}`);
      const found = sr.items?.[0]?.snippet?.channelId || sr.items?.[0]?.id?.channelId;
      if (!found) throw new Error('channel not found for handle');
      r = await getJson(`https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${found}&key=${YT_KEY}`);
    }
    const ch = r.items?.[0];
    if (!ch) throw new Error('channel not found');
    channelId = ch.id;
    uploads = ch.contentDetails?.relatedPlaylists?.uploads;
    if (!uploads) throw new Error('channel has no uploads playlist');
  }

  const creator = s.category === 'creator';
  const pages = creator ? CREATOR_PAGES : 1;
  let raw: Item[] = [];
  let pageToken = '';
  for (let page = 0; page < pages; page++) {
    const r = await getJson(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=${creator ? 50 : 15}&playlistId=${uploads}${pageToken ? `&pageToken=${pageToken}` : ''}&key=${YT_KEY}`);
    raw = raw.concat((r.items ?? []).map((it: any) => {
      const sn = it.snippet ?? {};
      const vid = sn.resourceId?.videoId;
      if (!vid || !sn.title || sn.title === 'Private video' || sn.title === 'Deleted video') return null;
      const th = sn.thumbnails ?? {};
      return { kind: 'video', category: s.category, source: s.label, title: String(sn.title).slice(0, 300),
        url: `https://www.youtube.com/watch?v=${vid}`,
        summary: String(sn.description ?? '').slice(0, 400),
        image_url: (th.maxres ?? th.standard ?? th.high ?? th.medium ?? th.default)?.url ?? `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
        video_id: vid, duration_s: null, is_short: false,
        published_at: new Date(sn.publishedAt ?? Date.now()).toISOString() } as Item;
    }).filter(Boolean) as Item[]);
    pageToken = r.nextPageToken ?? '';
    if (!pageToken) break;
  }

  const scanned = raw.length;
  let items = raw;
  if (items.length) {
    const byId: Record<string, number> = {};
    for (let i = 0; i < items.length; i += 50) {
      const ids = items.slice(i, i + 50).map((x) => x.video_id).join(',');
      const d = await getJson(`https://www.googleapis.com/youtube/v3/videos?part=contentDetails&id=${ids}&key=${YT_KEY}`);
      for (const v of d.items ?? []) byId[v.id] = isoSeconds(v.contentDetails?.duration ?? '');
    }
    items = items.map((i) => { const secs = byId[i.video_id!] ?? 0; return { ...i, duration_s: secs || null, is_short: secs > 0 && secs <= SHORT_MAX_S }; });
    if (creator) items = items.filter((i) => i.is_short).slice(0, 40);
  }
  return { items, channelId, uploads, scanned };
}

function parseRss(xml: string, source: string, category: string): Item[] {
  const isAtom = /<feed[\s>]/i.test(xml) && !/<rss[\s>]/i.test(xml);
  const raw = isAtom ? blocks(xml, 'entry') : blocks(xml, 'item');
  return raw.slice(0, 20).map((it) => {
    const title = tag(it, 'title');
    let url = tag(it, 'link');
    if (!url || isAtom) url = attr(it, 'link', 'href') || url;
    if (!title || !url || !/^https?:/.test(url)) return null;
    const img = attr(it, 'media:content', 'url') || attr(it, 'media:thumbnail', 'url') || attr(it, 'enclosure', 'url') || (it.match(/<img[^>]+src="([^"]+)"/i)?.[1] ?? '');
    const when = tag(it, 'pubDate') || tag(it, 'published') || tag(it, 'updated') || tag(it, 'dc:date');
    const d = when ? new Date(when) : new Date();
    return { kind: 'article', category, source, title, url: url.split('#')[0],
      summary: (tag(it, 'description') || tag(it, 'summary')).slice(0, 400),
      image_url: img && /^https?:/.test(img) ? img : null, video_id: null, duration_s: null, is_short: false,
      published_at: (isNaN(d.getTime()) ? new Date() : d).toISOString() } as Item;
  }).filter(Boolean) as Item[];
}

Deno.serve(async (req) => {
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type, apikey', 'content-type': 'application/json' };
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const { data: sources } = await sb.from('news_sources').select('*').eq('enabled', true);
  const report: Record<string, string> = {};
  let all: Item[] = [];

  await Promise.all((sources ?? []).map(async (s: any) => {
    try {
      let items: Item[];
      if (s.kind === 'video') {
        const out = await youtubeItems(s);
        items = out.items;
        const patch: any = {};
        if (out.channelId && out.channelId !== s.yt_channel_id) patch.yt_channel_id = out.channelId;
        if (out.uploads && out.uploads !== s.yt_uploads_id) patch.yt_uploads_id = out.uploads;
        if (Object.keys(patch).length) await sb.from('news_sources').update(patch).eq('id', s.id);
        report[s.id] = s.category === 'creator' ? `ok ${items.length} shorts of ${out.scanned} uploads` : `ok ${items.length}`;
      } else {
        items = parseRss(await get(s.feed_url), s.label, s.category);
        report[s.id] = `ok ${items.length}`;
      }
      if (!items.length) throw new Error(s.category === 'creator' ? 'no shorts on this channel' : 'no items parsed');
      all = all.concat(items);
      await sb.from('news_sources').update({ last_ok: new Date().toISOString(), last_error: null }).eq('id', s.id);
    } catch (e) {
      report[s.id] = `FAIL ${e.message}`;
      await sb.from('news_sources').update({ last_error: String(e.message).slice(0, 200) }).eq('id', s.id);
    }
  }));

  const seen = new Set<string>();
  const rows = all.filter((i) => !seen.has(i.url) && seen.add(i.url)).sort((a, b) => b.published_at.localeCompare(a.published_at));

  let saved = 0;
  if (rows.length) {
    const { error, count } = await sb.from('news_items').upsert(rows, { onConflict: 'url', ignoreDuplicates: false, count: 'exact' });
    if (error) return new Response(JSON.stringify({ error: error.message, report }), { status: 500, headers: cors });
    saved = count ?? rows.length;
  }
  await sb.from('news_items').delete().eq('category', 'news').lt('published_at', new Date(Date.now() - 14 * 864e5).toISOString());
  await sb.from('news_items').delete().eq('category', 'creator').lt('published_at', new Date(Date.now() - 365 * 864e5).toISOString());
  await sb.from('news_items').delete().eq('category', 'creator').eq('is_short', false);

  return new Response(JSON.stringify({ saved, report }, null, 2), { headers: cors });
});
