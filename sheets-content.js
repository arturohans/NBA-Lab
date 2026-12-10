(() => {
  const config = window.NBA_LAB_CONFIG || {};
  const byId = id => document.getElementById(id);
  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function urls(value) {
    return String(value || '').split(/\r?\n/).flatMap(text => {
      try {
        const url = new URL(text.trim());
        return url.protocol === 'https:' || url.protocol === 'http:' ? [url.href] : [];
      } catch { return []; }
    });
  }
  function link(url, text) {
    const node = el('a', text, 'text-appleBlue text-sm font-medium hover:underline');
    node.href = url;
    if (!url.startsWith('#')) {
      node.target = '_blank';
      node.rel = 'noopener noreferrer';
    } else {
      node.addEventListener('click',event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        window.openProfile(url.slice('#profile/'.length));
      });
    }
    return node;
  }
  function photo(url, alt, className) {
    const img = el('img', '', className);
    img.src = url;
    img.alt = alt;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', () => img.remove(), {once:true});
    return img;
  }
  function card({title, label, detail, image, imageAlt = title, links = [], gallery = []}) {
    const node = el('article', '', 'white-card rounded-2xl p-5 space-y-2 min-w-0');
    if (image) node.append(photo(image, imageAlt || '', 'w-full max-h-52 object-cover rounded-xl'));
    if (label) node.append(el('p', label, 'text-xs font-medium text-appleBlue whitespace-pre-line'));
    if (title) node.append(el('h3', title, 'text-lg font-semibold text-appleInk break-words'));
    if (detail) node.append(el('p', detail, 'text-sm text-appleMuted leading-relaxed whitespace-pre-line break-words'));
    if (links.length) {
      const row = el('div', '', 'flex flex-wrap gap-x-4 gap-y-1');
      links.forEach(([url,text]) => row.append(link(url,text)));
      node.append(row);
    }
    if (gallery.length) {
      const drawer = el('details', '', 'text-sm text-appleBlue');
      drawer.append(el('summary', 'View gallery (' + gallery.length + ')', 'cursor-pointer'));
      drawer.addEventListener('toggle', () => {
        if (!drawer.open || drawer.children.length > 1) return;
        const images = el('div', '', 'grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3');
        gallery.forEach((url,i) => {
          const item = link(url, '');
          item.setAttribute('aria-label', 'Open photo ' + (i+1));
          item.append(photo(url, '', 'w-full aspect-video object-cover rounded-lg'));
          images.append(item);
        });
        drawer.append(images);
      });
      node.append(drawer);
    }
    return node;
  }
  function render(target, rows, describe) {
    if (!target) return;
    target.replaceChildren(...rows.map(row => card(describe(row))));
    if (!rows.length) target.append(el('p', 'No records to display.', 'text-appleMuted'));
  }
  const join = (...values) => values.filter(Boolean).join(' · ');

  const baseOpenProfile = window.openProfile;
  const baseBack = window.goBackFromProfile;
  const localPages = new Map();
  const oldSite = '/site/labofnba';
  let localBack = null;

  function legacyPath(value) {
    const firstUrl = urls(value)[0];
    if (!firstUrl) return '';
    try {
      const url = new URL(firstUrl);
      const path = decodeURIComponent(url.pathname).replace(/\/+$/, '');
      return url.hostname === 'sites.google.com' && (path === oldSite || path.startsWith(oldSite + '/')) ? path : '';
    } catch { return ''; }
  }

  function openLocalPage(id, updateHash = true) {
    const page = localPages.get(id);
    if (!page) {
      localBack = null;
      return baseOpenProfile(id, updateHash);
    }
    localBack = page.back;
    document.querySelectorAll('.page-view').forEach(node => node.classList.remove('active'));
    byId('page-profile').classList.add('active');
    byId('profile-back-label').textContent = page.backLabel;
    const header = el('div', '', 'bento-card rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row gap-6 items-start sm:items-center');
    if (page.image) header.append(photo(page.image, page.title, 'w-32 h-32 object-cover rounded-2xl shrink-0'));
    const identity = el('div', '', 'space-y-2');
    if (page.label) identity.append(el('p',page.label,'text-sm font-medium text-appleBlue'));
    identity.append(el('h1',page.title,'text-3xl sm:text-4xl font-bold tracking-tight text-appleInk'));
    if (page.detail) identity.append(el('p',page.detail,'whitespace-pre-line text-appleMuted'));
    header.append(identity);
    const body = el('div','','grid gap-4 mt-5 sm:grid-cols-2');
    page.sections.forEach(({title,items}) => {
      if (!items.length) return;
      const block = el('section','','white-card rounded-2xl p-5 space-y-3');
      block.append(el('h2',title,'text-lg font-semibold text-appleInk'));
      items.forEach(item => block.append(el('p',item,'text-sm text-appleMuted leading-relaxed whitespace-pre-line')));
      body.append(block);
    });
    const resources = card({links:page.links,gallery:page.gallery});
    if (page.links.length || page.gallery.length) body.append(resources);
    byId('profile-content').replaceChildren(header,body);
    window.scrollTo({top:0,behavior:'instant'});
    document.title = page.title + ' | NBA Lab — NCKU';
    if (updateHash && location.hash !== '#profile/' + encodeURIComponent(id)) {
      history.pushState(null,'','#profile/' + encodeURIComponent(id));
    }
  }

  window.openProfile = function(id,updateHash) {
    let key;
    try { key = decodeURIComponent(id); } catch { key = id; }
    return openLocalPage(key,updateHash);
  };
  window.goBackFromProfile = () => {
    if (!localBack) return baseBack();
    const [page,section] = localBack;
    localBack = null;
    return window.navigateTo(page,section);
  };

  const related = (value, label) => urls(value).filter(url => !legacyPath(url)).map((url,i,all) => [url, all.length > 1 ? label + ' ' + (i+1) : label]);
  const grids = {
    Members: 'members-grid', Alumni: 'alumni-grid', Interns: 'interns-grid',
    Collaborators: 'sheet-collaborators', Research: 'sheet-research', Home: 'sheet-home',
    Advisor: 'sheet-advisor', News: 'sheet-news',
    'Conference Participation': 'act-view-conferences',
    'Life in the Lab': 'act-view-life-2025', '2025 Activities': 'act-view-life-2025',
    '2014-2024 Activities': 'act-view-life-archive'
  };
  const person = row => ({
    title: row['English Name'] || row['English Name and Title'],
    label: row['Chinese Name'] || row['Chinese Name and Title'],
    detail: join(row.Role, row['Original Cohort Label'], row.Program, row.Year, row.Department, row.Institution),
    image: urls(row['Photo URL'])[0],
    links: [['#profile/' + encodeURIComponent(row.ID), 'View profile']]
  });
  const event = row => ({
    title: row.Event, label: row['Date as Listed'], image: urls(row['Cover Photo URL'])[0],
    gallery: urls(row['Gallery URLs']),
    links: [...related(row['Video URLs'],'Video'), ...related(row['Related URLs'],'Event link')]
  });
  const memberGroups = {phd:/ph\.?d/i, master:/master|undergrad/i};
  function registerPages(sections,details) {
    const teamSections = {Members:'members',Alumni:'alumni',Interns:'interns',Collaborators:'collaborators'};
    for (const [name,view] of Object.entries(teamSections)) {
      for (const row of sections[name]) {
        const info = person(row);
        localPages.set(row.ID,{
          ...info, back:['team',view], backLabel:'Back to ' + name, gallery:[],
          sections:urls(row['Profile URL']).flatMap(url => details[legacyPath(url)]?.sections || []),
          links:related(row['Profile URL'],'Institutional profile')
        });
      }
    }
    for (const name of ['Home','News']) {
      for (const row of sections[name]) {
        const local = urls(row['Related URLs']).map(legacyPath).filter(Boolean);
        if (!local.length) continue;
        const sources = local.map(path => details[path]).filter(Boolean);
        localPages.set(row.ID,{
          title:row.Title || row.Announcement || sources[0]?.title || 'Lab update',
          label:row['Date as Listed'] || row['Date Mentioned'] || row['Content Type'],
          detail:row.Description, image:urls(row['Image URL'])[0],
          back:[name.toLowerCase(),null], backLabel:'Back to ' + name,
          sections:sources.flatMap(source => source.sections),
          gallery:[...new Set(sources.flatMap(source => source.gallery || []))],
          links:[...new Map([
            ...related(row['Related URLs'],'Related link'),
            ...sources.flatMap(source => (source.links || []).flatMap(url => related(url,'Related resource')))
          ]).entries()]
        });
      }
    }
  }
  function storyLinks(row,label) {
    const page = localPages.get(row.ID);
    const hasDetails = page && (page.sections.length || page.gallery.length || page.links.length);
    return [...(hasDetails ? [['#profile/' + encodeURIComponent(row.ID),'Read details']] : []), ...related(row['Related URLs'],label)];
  }
  function renderSheetContent(sections,details) {
    registerPages(sections,details);
    const memberRole = document.querySelector('.role-btn.bg-appleInk')?.getAttribute('onclick')
      ?.match(/setMemberRoleFilter\('([^']+)'/)?.[1] || 'all';
    window.renderMembers = group => render(byId(grids.Members),
      sections.Members.filter(row => group === 'all' ||
        (memberGroups[group] ? memberGroups[group].test(row.Role) : !Object.values(memberGroups).some(regex => regex.test(row.Role)))),
      person);
    window.renderMembers(memberRole);
    for (const name of ['Alumni','Interns','Collaborators']) render(byId(grids[name]),sections[name],person);
    render(byId(grids.News),sections.News,row => ({
      label:join(row['Date Mentioned'], row['News Badge'] === 'Yes' ? 'News' : ''),
      title:row.Announcement,
      links:storyLinks(row,'Read more')
    }));
    render(byId(grids.Research),sections.Research,row => ({
      label:row.Section,title:row['Research Topic'],detail:row.Description,image:urls(row['Image URL'])[0]
    }));
    render(byId(grids.Advisor),sections.Advisor,row => ({
      label:join(row.Section,row['Year or Period']),title:row.Field,detail:row.Details,image:urls(row['Photo URL'])[0]
    }));
    render(byId(grids.Home),sections.Home,row => ({
      label:join(row['Content Type'],row['Date as Listed']),title:row.Title,detail:row.Description,
      image:urls(row['Image URL'])[0],links:storyLinks(row,row['Content Type'] === 'Video' ? 'Watch video' : 'Read more')
    }));
    render(byId(grids['Conference Participation']),sections['Conference Participation'],event);
    render(byId(grids['Life in the Lab']),[...sections['Life in the Lab'],...sections['2025 Activities']],event);
    render(byId(grids['2014-2024 Activities']),sections['2014-2024 Activities'],event);
    const publications = [
      ...sections['Journal Articles'].map(r => ['journal',r,{title:r.Title || r['Full Citation'], label:join(r.Year,r.Journal,r['Publication Status']), detail:r.Authors, links:related(r['Article URLs'] || (r.DOI ? 'https://doi.org/' + r.DOI : ''),'Article')}]),
      ...sections['Conference Papers'].map(r => ['conference',r,{title:r['Title, Conference and Venue'] || r['Full Citation'], label:r['Date as Listed'] || r.Year, detail:r.Authors, links:related(r['Related URLs'],'Conference paper')}]),
      ...sections.Patents.map(r => ['patent',r,{title:r['Patent Title'], label:join(r['Application Date'],r.Jurisdiction,r.Status,r['Patent Number']), detail:r.Inventors, links:related(r['Patent URLs'],'Patent')}])
    ];
    window.renderPubs = () => {
      const query = byId('pub-search').value.trim().toLowerCase();
      const current = document.querySelector('.pub-btn.bg-appleInk')?.getAttribute('onclick')
        ?.match(/setPubTab\('([^']+)'/)?.[1] || 'all';
      render(byId('pub-list'),publications.filter(([section,row]) =>
        (current === 'all' || current === section) && Object.values(row).some(value => [String(value),window.nbaTranslate?.(value,'en'),window.nbaTranslate?.(value,'zh-TW')].some(text => text?.toLowerCase().includes(query)))
      ),item => item[2]);
    };
    window.renderPubs();
    document.querySelectorAll('[data-sheet-content]').forEach(node => {node.hidden = false;});
    document.querySelectorAll('[data-sheet-fallback]').forEach(node => {node.hidden = true;});
    const route = location.hash.match(/^#profile\/(.+)$/);
    if (route) window.openProfile(route[1],false);
  }
  const editor = urls(config.editorUrl)[0];
  if (editor) {
    const item = byId('sheet-editor-link');
    item.href = editor;
    item.hidden = false;
  }
  const endpoint = urls(config.dataUrl)[0];
  if (!endpoint) return;
  const feed = new URL(endpoint);
  feed.searchParams.set('mode','data');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  const supplement = fetch('website-details.json',{signal:controller.signal})
    .then(response => response.ok ? response.json() : {})
    .catch(() => ({}));
  fetch(feed.href, {credentials: 'omit', cache: 'no-store', signal: controller.signal})
    .then(response => {
      if (!response.ok) throw new Error('Website data returned HTTP ' + response.status);
      return response.json();
    })
    .then(async payload => {
      const names = [...Object.keys(grids),'Journal Articles','Conference Papers','Patents'];
      if (payload?.version !== 1 || !names.every(name => Array.isArray(payload.sections?.[name]))) {
        throw new Error('Website data is missing an expected section');
      }
      renderSheetContent(payload.sections,await supplement);
    })
    .catch(error => console.warn('NBA Lab live content is unavailable:', error.message))
    .finally(() => clearTimeout(timer));
})();
