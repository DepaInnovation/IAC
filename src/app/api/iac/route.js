import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function sanitizeExternalUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return '';
}

function normalizeAssetPath(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^data:image\/(png|jpeg|jpg|webp|avif);base64,/i.test(trimmed)) return trimmed;
  if (/^(javascript|vbscript|data):/i.test(trimmed)) return '';
  return trimmed
    .replace(/^\/?image\/image_activities\.jpg$/, '/assets/images/activities/default-activity.jpg')
    .replace(/^\/?image\/members\//, '/assets/images/members/')
    .replace(/^\/?image\/club\//, '/assets/images/club/')
    .replace(/^assets\//, '/assets/');
}

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    if (constellationsRes && !constellationsRes.error && constellationsRes.data && constellationsRes.data.length > 0) {
    merged.constellations = constellationsRes.data.map((row) => ({
      slug: row.slug,
      name: row.name,
      nameAr: row.name_ar || '',
      nameTh: row.name_th || '',
      isZodiac: Boolean(row.is_zodiac),
      fact: row.fact || '',
      artUrl: normalizeAssetPath(row.art_url || ''),
      labelPos: row.label_pos || { x: 50, y: 50 },
      stars: Array.isArray(row.stars) ? row.stars : [],
      lines: Array.isArray(row.lines) ? row.lines : [],
      artAnchors: Array.isArray(row.art_anchors) ? row.art_anchors : [],
      artOverride: row.art_override || { dx: 0, dy: 0, scaleX: 1, scaleY: 1, rot: 0 }
    }));
  }

  if (astronomersRes && !astronomersRes.error && astronomersRes.data && astronomersRes.data.length > 0) {
    merged.astronomers = astronomersRes.data.map((row) => ({
      nameEn: row.name_en || '',
      nameAr: row.name_ar || '',
      fullName: row.full_name || '',
      caption: row.caption || '',
      bio: row.bio || '',
      photo: normalizeAssetPath(row.photo_url || ''),
      photoPosition: row.photo_position || 'center center',
      masterwork: row.masterwork || '',
      keyDiscovery: row.key_discovery || '',
      globalLegacy: row.global_legacy || ''
    }));
  }

  return NextResponse.json({ data: null, configured: false }, { status: 200 });
  }

  const supabase = createClient(url, key, { auth: { persistSession: false } });

  const [
    originRes,
    advisorsRes,
    deptsRes,
    studentsRes,
    activitiesRes,
    actPhotosRes,
    gensRes,
    constellationsRes,
    astronomersRes
  ] = await Promise.all([
    supabase.from('club_origin').select('*').eq('id', 1).maybeSingle(),
    supabase.from('advisors').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
    supabase.from('departments').select('*').order('sort_order', { ascending: true }),
    supabase.from('students').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
    supabase.from('activities').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
    supabase.from('activity_photos').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
    supabase.from('generations').select('gen_number').order('gen_number', { ascending: false }).limit(1),
    supabase.from('constellations').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
    supabase.from('astronomers').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true })
  ]);

  if (originRes.error || advisorsRes.error || deptsRes.error || studentsRes.error || activitiesRes.error || actPhotosRes.error) {
    if (constellationsRes && !constellationsRes.error && constellationsRes.data && constellationsRes.data.length > 0) {
    merged.constellations = constellationsRes.data.map((row) => ({
      slug: row.slug,
      name: row.name,
      nameAr: row.name_ar || '',
      nameTh: row.name_th || '',
      isZodiac: Boolean(row.is_zodiac),
      fact: row.fact || '',
      artUrl: normalizeAssetPath(row.art_url || ''),
      labelPos: row.label_pos || { x: 50, y: 50 },
      stars: Array.isArray(row.stars) ? row.stars : [],
      lines: Array.isArray(row.lines) ? row.lines : [],
      artAnchors: Array.isArray(row.art_anchors) ? row.art_anchors : [],
      artOverride: row.art_override || { dx: 0, dy: 0, scaleX: 1, scaleY: 1, rot: 0 }
    }));
  }

  if (astronomersRes && !astronomersRes.error && astronomersRes.data && astronomersRes.data.length > 0) {
    merged.astronomers = astronomersRes.data.map((row) => ({
      nameEn: row.name_en || '',
      nameAr: row.name_ar || '',
      fullName: row.full_name || '',
      caption: row.caption || '',
      bio: row.bio || '',
      photo: normalizeAssetPath(row.photo_url || ''),
      photoPosition: row.photo_position || 'center center',
      masterwork: row.masterwork || '',
      keyDiscovery: row.key_discovery || '',
      globalLegacy: row.global_legacy || ''
    }));
  }

  return NextResponse.json(
      { error: 'Failed to load data from Supabase' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const merged = {};
  if (gensRes && !gensRes.error && gensRes.data && gensRes.data.length > 0) {
    merged.maxGen = Math.max(20, Number(gensRes.data[0].gen_number || 20));
  }

  if (originRes.data) {
    merged.origin = {
      what: originRes.data.what_text || '',
      founders: originRes.data.founders_text || '',
      purpose: originRes.data.purpose_text || '',
      video: sanitizeExternalUrl(originRes.data.video_url || ''),
      facebook: originRes.data.facebook || '',
      instagram: originRes.data.instagram || ''
    };
  }

  if (advisorsRes.data && advisorsRes.data.length > 0) {
    const directors = [];
    const advisors = [];
    advisorsRes.data.forEach((row) => {
      if (row.category === 'director') {
        directors.push({
          name: row.full_name,
          display: row.nickname || '',
          role: row.role_title || '',
          gender: row.gender || 'male',
          photo: normalizeAssetPath(row.photo_url || '')
        });
      } else {
        advisors.push({
          name: row.full_name,
          nickname: row.nickname || '',
          gender: row.gender || 'female',
          photo: normalizeAssetPath(row.photo_url || '')
        });
      }
    });
    merged.advisorsData = { directors, advisors };
  }

  const deptTemplates = (deptsRes.data && deptsRes.data.length)
    ? deptsRes.data.map((d) => ({
        id: d.id,
        short: d.short_name,
        name: d.full_name,
        icon: d.icon_name || 'book-open'
      }))
    : [
        { id: 'academic', short: 'วิชาการ', name: 'ฝ่ายวิชาการ', icon: 'book-open' },
        { id: 'recreation', short: 'สันทนาการ', name: 'ฝ่ายสันทนาการ', icon: 'sparkles' },
        { id: 'pr-doc', short: 'ประชาสัมพันธ์ฯ', name: 'ฝ่ายประชาสัมพันธ์และเอกสาร', icon: 'megaphone' },
        { id: 'media', short: 'มีเดีย', name: 'ฝ่ายมีเดีย', icon: 'camera' },
        { id: 'facility', short: 'อาคารสถานที่', name: 'ฝ่ายอาคารสถานที่', icon: 'house' }
      ];

  if (studentsRes.data && studentsRes.data.length > 0) {
    const generationsData = {};
    const ensureGen = (g) => {
      if (!generationsData[g]) {
        generationsData[g] = {
          presidents: [],
          departments: deptTemplates.map((d) => ({ ...d, male: [], female: [] }))
        };
      }
      return generationsData[g];
    };
    studentsRes.data.forEach((row) => {
      const genObj = ensureGen(Number(row.gen_number));
      if (row.member_type === 'president') {
        genObj.presidents.push({
          name: row.full_name,
          display: row.nickname || '',
          role: row.role_title || '',
          gender: row.gender || 'male',
          photo: normalizeAssetPath(row.photo_url || '')
        });
      } else {
        const dept = genObj.departments.find((d) => d.id === row.department_id) || genObj.departments[0];
        const bucket = row.gender === 'female' ? dept.female : dept.male;
        bucket.push({
          name: row.full_name,
          nickname: row.nickname || '',
          photo: normalizeAssetPath(row.photo_url || '')
        });
      }
    });
    merged.generationsData = generationsData;
  }

  if (activitiesRes.data && activitiesRes.data.length > 0) {
    const photosByAct = {};
    (actPhotosRes.data || []).forEach((p) => {
      if (!photosByAct[p.activity_id]) photosByAct[p.activity_id] = [];
      photosByAct[p.activity_id].push(p.photo_url);
    });
    const seen = new Set();
    merged.activities = [];
    activitiesRes.data.forEach((a) => {
      const key = `${a.gen_number}|${a.title}|${a.sort_order}`;
      if (seen.has(key)) return;
      seen.add(key);
      const rawPhotos = photosByAct[a.id] && photosByAct[a.id].length
        ? photosByAct[a.id]
        : (a.cover_photo_url ? [a.cover_photo_url] : ['/assets/images/activities/default-activity.jpg']);
      const photos = rawPhotos.map(normalizeAssetPath);
      merged.activities.push({
        gen: Number(a.gen_number || 20),
        kind: a.activity_kind === 'sub' ? 'sub' : 'main',
        title: a.title,
        tag: a.tag || '',
        date: a.event_date || '',
        pos: a.position || 'pos-top',
        desc: a.description || '',
        photo: normalizeAssetPath(a.cover_photo_url) || photos[0] || '/assets/images/activities/default-activity.jpg',
        photos,
        link: sanitizeExternalUrl(a.social_link || ''),
        linkLabel: a.social_label || 'ดูรายละเอียด'
      });
    });
  }

  if (constellationsRes && !constellationsRes.error && constellationsRes.data && constellationsRes.data.length > 0) {
    merged.constellations = constellationsRes.data.map((row) => ({
      slug: row.slug,
      name: row.name,
      nameAr: row.name_ar || '',
      nameTh: row.name_th || '',
      isZodiac: Boolean(row.is_zodiac),
      fact: row.fact || '',
      artUrl: normalizeAssetPath(row.art_url || ''),
      labelPos: row.label_pos || { x: 50, y: 50 },
      stars: Array.isArray(row.stars) ? row.stars : [],
      lines: Array.isArray(row.lines) ? row.lines : [],
      artAnchors: Array.isArray(row.art_anchors) ? row.art_anchors : [],
      artOverride: row.art_override || { dx: 0, dy: 0, scaleX: 1, scaleY: 1, rot: 0 }
    }));
  }

  if (astronomersRes && !astronomersRes.error && astronomersRes.data && astronomersRes.data.length > 0) {
    merged.astronomers = astronomersRes.data.map((row) => ({
      nameEn: row.name_en || '',
      nameAr: row.name_ar || '',
      fullName: row.full_name || '',
      caption: row.caption || '',
      bio: row.bio || '',
      photo: normalizeAssetPath(row.photo_url || ''),
      photoPosition: row.photo_position || 'center center',
      masterwork: row.masterwork || '',
      keyDiscovery: row.key_discovery || '',
      globalLegacy: row.global_legacy || ''
    }));
  }

  return NextResponse.json(
    { data: Object.keys(merged).length ? merged : null, configured: true },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300'
      }
    }
  );
}
