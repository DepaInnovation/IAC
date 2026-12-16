// ============================================================================
// IAC Supabase Client (Reads runtime config from Next.js env via __IAC_ENV__)
// ============================================================================

const IAC_STORAGE_KEY = 'iac_cache_9f2a';
const IAC_BUCKET = 'iac-media';

function getBasePath() {
  const bp = (typeof window !== 'undefined' && window.__IAC_RT__ && window.__IAC_RT__.basePath) || '';
  return bp.replace(/\/+$/, '');
}

function sanitizeExternalUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : '';
}

function normalizeAssetPath(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^data:image\/(png|jpeg|jpg|webp|avif);base64,/i.test(trimmed)) return trimmed;
  if (/^(javascript|vbscript|data):/i.test(trimmed)) return '';
  const cleaned = trimmed
    .replace(/^\/?image\/image_activities\.jpg$/, '/assets/images/activities/default-activity.jpg')
    .replace(/^\/?image\/members\//, '/assets/images/members/')
    .replace(/^\/?image\/club\//, '/assets/images/club/')
    .replace(/^assets\//, '/assets/');
  const bp = getBasePath();
  if (bp && cleaned.startsWith('/assets/') && !cleaned.startsWith(bp + '/')) {
    return bp + cleaned;
  }
  return cleaned;
}

(function initIACSupabase() {
  const env = (typeof window !== 'undefined' && window.__IAC_RT__) || {};
  const SUPABASE_URL = env.supabaseUrl || '';
  const SUPABASE_ANON_KEY = env.supabaseAnonKey || '';

  const configured = Boolean(
    SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    SUPABASE_URL.startsWith('https://') &&
    window.supabase &&
    typeof window.supabase.createClient === 'function'
  );

  const client = configured
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

  // Fast cached fetch via Next.js /api/iac (1 cached call instead of 6 round-trips)
  async function fetchAllData(options = {}) {
    if (!options.bypassApiCache && !env.isStaticPages) {
      try {
        const res = await fetch((getBasePath() || '') + '/api/iac', {
          headers: { Accept: 'application/json' },
          cache: options.fresh ? 'no-store' : 'default'
        });
        if (res.ok) {
          const json = await res.json();
          if (json && json.data) {
            try {
              const existing = JSON.parse(localStorage.getItem(IAC_STORAGE_KEY) || '{}');
              localStorage.setItem(IAC_STORAGE_KEY, JSON.stringify({ ...existing, ...json.data }));
            } catch (e) {}
            return json.data;
          }
        }
      } catch (e) {}
    }

    if (!client) return null;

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
      client.from('club_origin').select('*').eq('id', 1).maybeSingle(),
      client.from('advisors').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
      client.from('departments').select('*').order('sort_order', { ascending: true }),
      client.from('students').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
      client.from('activities').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
      client.from('activity_photos').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
      client.from('generations').select('gen_number').order('gen_number', { ascending: false }).limit(1),
      client.from('constellations').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true }),
      client.from('astronomers').select('*').order('sort_order', { ascending: true }).order('id', { ascending: true })
    ]);

    if (originRes.error || advisorsRes.error || deptsRes.error || studentsRes.error || activitiesRes.error || actPhotosRes.error) {
      return null;
    }

    const hasAnyRow =
      Boolean(originRes.data) ||
      (advisorsRes.data && advisorsRes.data.length > 0) ||
      (studentsRes.data && studentsRes.data.length > 0) ||
      (activitiesRes.data && activitiesRes.data.length > 0) ||
      (constellationsRes && !constellationsRes.error && constellationsRes.data && constellationsRes.data.length > 0) ||
      (astronomersRes && !astronomersRes.error && astronomersRes.data && astronomersRes.data.length > 0);
    if (!hasAnyRow) return null;

    const merged = {};
    if (gensRes && !gensRes.error && gensRes.data && gensRes.data.length > 0) {
      merged.maxGen = Math.max(20, Number(gensRes.data[0].gen_number || 20));
    }
    if (originRes.data) {
      merged.origin = {
        what: originRes.data.what_text || '',
        founders: originRes.data.founders_text || '',
        purpose: originRes.data.purpose_text || '',
        video: originRes.data.video_url || '',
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
      const seenAct = new Set();
      merged.activities = [];
      activitiesRes.data.forEach((a) => {
        const dedupeKey = `${a.gen_number}|${a.title}|${a.sort_order}`;
        if (seenAct.has(dedupeKey)) return;
        seenAct.add(dedupeKey);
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
          photo: normalizeAssetPath(a.cover_photo_url) || photos[0] || normalizeAssetPath('/assets/images/activities/default-activity.jpg'),
          photos,
          link: a.social_link || '',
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

    try {
      const existing = JSON.parse(localStorage.getItem(IAC_STORAGE_KEY) || '{}');
      localStorage.setItem(IAC_STORAGE_KEY, JSON.stringify({ ...existing, ...merged }));
    } catch (e) {}

    return merged;
  }

  // Serialized save queue prevents duplicate inserts
  let saveQueue = Promise.resolve();
  function saveAllData(state) {
    const run = () => _saveAllDataInternal(state);
    const resultPromise = saveQueue.then(run, run);
    saveQueue = resultPromise.catch(() => {});
    return resultPromise;
  }

  async function _saveAllDataInternal(state) {
    try {
      localStorage.setItem(IAC_STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}

    if (!client) return { ok: true, mode: 'local' };

    try {
      if (state.origin) {
        const { error } = await client.from('club_origin').upsert({
          id: 1,
          what_text: state.origin.what || '',
          founders_text: state.origin.founders || '',
          purpose_text: state.origin.purpose || '',
          video_url: state.origin.video || '',
          facebook: state.origin.facebook || '',
          instagram: state.origin.instagram || '',
          updated_at: new Date().toISOString()
        }, { onConflict: 'id' });
        if (error) throw error;
      }

      if (state.advisorsData) {
        const { error: delAdvErr } = await client.from('advisors').delete().gte('id', 0);
        if (delAdvErr) throw delAdvErr;

        const advRows = [];
        (state.advisorsData.directors || []).forEach((d, idx) => {
          advRows.push({
            category: 'director',
            full_name: d.name,
            nickname: d.display || d.nickname || '',
            role_title: d.role || '',
            gender: d.gender || 'male',
            photo_url: d.photo || '',
            sort_order: idx
          });
        });
        (state.advisorsData.advisors || []).forEach((a, idx) => {
          advRows.push({
            category: 'advisor',
            full_name: a.name,
            nickname: a.nickname || a.display || '',
            role_title: 'อาจารย์ที่ปรึกษา',
            gender: a.gender || 'female',
            photo_url: a.photo || '',
            sort_order: idx
          });
        });
        if (advRows.length) {
          const { error: insAdvErr } = await client.from('advisors').insert(advRows);
          if (insAdvErr) throw insAdvErr;
        }
      }

      // Ensure all referenced generations (including new ones like 21, 22...) exist in `generations` table
      const maxGenToSave = Math.min(50, Math.max(
        20,
        Number(state.maxGen || 20),
        ...Object.keys(state.generationsData || {}).map(Number).filter(Boolean),
        ...(state.activities || []).map((a) => Number(a.gen || 20)).filter(Boolean)
      ));
      if (maxGenToSave > 20) {
        const genRows = [];
        for (let g = 21; g <= maxGenToSave; g++) {
          genRows.push({ gen_number: g, label: `รุ่นที่ ${g}`, is_current: g === maxGenToSave });
        }
        const { error: genErr } = await client.from('generations').upsert(genRows, { onConflict: 'gen_number' });
        if (genErr) throw genErr;
      }

      if (state.generationsData) {
        const { error: delStuErr } = await client.from('students').delete().gte('id', 0);
        if (delStuErr) throw delStuErr;

        const stuRows = [];
        Object.entries(state.generationsData).forEach(([genStr, genObj]) => {
          const genNum = Number(genStr);
          if (!genObj || !genNum) return;

          (genObj.presidents || []).forEach((p, idx) => {
            stuRows.push({
              gen_number: genNum,
              department_id: null,
              member_type: 'president',
              full_name: p.name,
              nickname: p.display || p.nickname || '',
              role_title: p.role || '',
              gender: p.gender || 'male',
              photo_url: p.photo || '',
              sort_order: idx
            });
          });

          (genObj.departments || []).forEach((dept) => {
            (dept.male || []).forEach((m, idx) => {
              stuRows.push({
                gen_number: genNum,
                department_id: dept.id,
                member_type: 'member',
                full_name: m.name,
                nickname: m.nickname || m.display || '',
                role_title: dept.name || '',
                gender: 'male',
                photo_url: m.photo || '',
                sort_order: idx
              });
            });
            (dept.female || []).forEach((f, idx) => {
              stuRows.push({
                gen_number: genNum,
                department_id: dept.id,
                member_type: 'member',
                full_name: f.name,
                nickname: f.nickname || f.display || '',
                role_title: dept.name || '',
                gender: 'female',
                photo_url: f.photo || '',
                sort_order: idx
              });
            });
          });
        });

        if (stuRows.length) {
          const { error: insStuErr } = await client.from('students').insert(stuRows);
          if (insStuErr) throw insStuErr;
        }
      }

      if (Array.isArray(state.activities)) {
        const { error: delActErr } = await client.from('activities').delete().gte('id', 0);
        if (delActErr) throw delActErr;

        if (state.activities.length) {
          const actRows = state.activities.map((a, idx) => ({
            gen_number: Number(a.gen || 20),
            activity_kind: a.kind === 'sub' ? 'sub' : 'main',
            title: a.title,
            tag: a.tag || '',
            event_date: a.date || '',
            position: a.pos || 'pos-top',
            description: a.desc || '',
            cover_photo_url: a.photo || (a.photos && a.photos[0]) || '',
            social_link: a.link || '',
            social_label: a.linkLabel || 'ดูรายละเอียด',
            sort_order: idx
          }));

          const { data: insertedActs, error: insActErr } = await client
            .from('activities')
            .insert(actRows)
            .select('id, sort_order');
          if (insActErr) throw insActErr;

          const photoRows = [];
          (insertedActs || []).forEach((ins) => {
            const src = state.activities[ins.sort_order];
            const photos = (src && src.photos && src.photos.length) ? src.photos : (src?.photo ? [src.photo] : []);
            photos.forEach((url, pIdx) => {
              photoRows.push({
                activity_id: ins.id,
                photo_url: url,
                sort_order: pIdx
              });
            });
          });

          if (photoRows.length) {
            const { error: insPhoErr } = await client.from('activity_photos').insert(photoRows);
            if (insPhoErr) throw insPhoErr;
          }
        }
      }

      if (Array.isArray(state.constellations)) {
        const { error: delConErr } = await client.from('constellations').delete().gte('id', 0);
        if (delConErr) throw delConErr;

        if (state.constellations.length) {
          const conRows = state.constellations.map((c, idx) => ({
            slug: c.slug || String(c.name || `constellation-${idx}`).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `constellation-${idx}`,
            name: c.name || 'Unnamed Constellation',
            name_ar: c.nameAr || '',
            name_th: c.nameTh || '',
            is_zodiac: Boolean(c.isZodiac),
            fact: c.fact || '',
            art_url: c.artUrl || '',
            label_pos: c.labelPos || { x: 50, y: 50 },
            stars: Array.isArray(c.stars) ? c.stars : [],
            lines: Array.isArray(c.lines) ? c.lines : [],
            art_anchors: Array.isArray(c.artAnchors) ? c.artAnchors : [],
            art_override: c.artOverride || { dx: 0, dy: 0, scaleX: 1, scaleY: 1, rot: 0 },
            sort_order: idx
          }));
          const { error: insConErr } = await client.from('constellations').insert(conRows);
          if (insConErr) throw insConErr;
        }
      }

      if (Array.isArray(state.astronomers)) {
        const { error: delAstErr } = await client.from('astronomers').delete().gte('id', 0);
        if (delAstErr && !/does not exist|schema cache/i.test(delAstErr.message || '')) {
          throw delAstErr;
        }
        if (!delAstErr && state.astronomers.length) {
          const astRows = state.astronomers.map((a, idx) => ({
            name_en: a.nameEn || 'Islamic Astronomer',
            name_ar: a.nameAr || '',
            full_name: a.fullName || '',
            caption: a.caption || '',
            bio: a.bio || '',
            photo_url: a.photo || '',
            photo_position: a.photoPosition || 'center center',
            masterwork: a.masterwork || '',
            key_discovery: a.keyDiscovery || '',
            global_legacy: a.globalLegacy || '',
            sort_order: idx
          }));
          const { error: insAstErr } = await client.from('astronomers').insert(astRows);
          if (insAstErr) throw insAstErr;
        }
      }

      return { ok: true, mode: 'supabase' };
    } catch (err) {
      return { ok: false, mode: 'supabase', error: err.message || String(err) };
    }
  }

  async function uploadPhoto(file, folder = 'uploads') {
    if (!client) {
      return { ok: false, error: 'กรุณาตั้งค่า NEXT_PUBLIC_SUPABASE_URL และ NEXT_PUBLIC_SUPABASE_ANON_KEY ใน .env.local' };
    }
    if (!file || typeof file.size !== 'number') {
      return { ok: false, error: 'ไม่พบไฟล์รูปภาพ' };
    }
    const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
    if (file.size > MAX_BYTES) {
      return { ok: false, error: 'ไฟล์มีขนาดใหญ่เกิน 10 MB' };
    }
    const ALLOWED_MIME = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/avif']);
    const ALLOWED_EXT = new Set(['png', 'jpg', 'jpeg', 'webp', 'avif']);
    const ext = (file.name.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!ALLOWED_MIME.has((file.type || '').toLowerCase()) || !ALLOWED_EXT.has(ext)) {
      return { ok: false, error: 'อนุญาตเฉพาะไฟล์รูปภาพ PNG, JPG, WEBP หรือ AVIF เท่านั้น' };
    }
    const ALLOWED_FOLDERS = new Set(['members', 'activities', 'constellations', 'astronomers', 'uploads']);
    const safeFolder = ALLOWED_FOLDERS.has(folder) ? folder : 'uploads';
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const filePath = `${safeFolder}/${safeName}`;

    const { error } = await client.storage
      .from(IAC_BUCKET)
      .upload(filePath, file, { cacheControl: '31536000', upsert: false, contentType: file.type });

    if (error) return { ok: false, error: error.message };

    const { data } = client.storage.from(IAC_BUCKET).getPublicUrl(filePath);
    return { ok: true, url: data.publicUrl };
  }

  async function getSession() {
    if (!client) return null;
    const { data } = await client.auth.getSession();
    return data?.session || null;
  }

  async function signIn(email, password) {
    if (!client) return { ok: false, error: 'Supabase ยังไม่ได้ตั้งค่า' };
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: error.message };
    return { ok: true, session: data.session };
  }

  async function signOut() {
    if (!client) return;
    await client.auth.signOut();
  }

  window.IACSupabase = {
    isConfigured: () => configured,
    fetchAllData,
    saveAllData,
    uploadPhoto,
    getSession,
    signIn,
    signOut
  };
})();
