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
    node.target = '_blank';
    node.rel = 'noopener noreferrer';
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
  const related = (value, label) => urls(value).map((url,i,all) => [url, all.length > 1 ? label + ' ' + (i+1) : label]);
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
    links: related(row['Profile URL'], 'Profile')
  });
  const event = row => ({
    title: row.Event, label: row['Date as Listed'], image: urls(row['Cover Photo URL'])[0],
    gallery: urls(row['Gallery URLs']),
    links: [...related(row['Video URLs'],'Video'), ...related(row['Related URLs'],'Event link')]
  });
  const memberGroups = {phd:/ph\.?d/i, master:/master|undergrad/i};
  function renderSheetContent(sections) {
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
      links:related(row['Related URLs'],'Read more')
    }));
    render(byId(grids.Research),sections.Research,row => ({
      label:row.Section,title:row['Research Topic'],detail:row.Description,image:urls(row['Image URL'])[0]
    }));
    render(byId(grids.Advisor),sections.Advisor,row => ({
      label:join(row.Section,row['Year or Period']),title:row.Field,detail:row.Details,image:urls(row['Photo URL'])[0]
    }));
    render(byId(grids.Home),sections.Home,row => ({
      label:join(row['Content Type'],row['Date as Listed']),title:row.Title,detail:row.Description,
      image:urls(row['Image URL'])[0],links:related(row['Related URLs'],row['Content Type'] === 'Video' ? 'Watch video' : 'Read more')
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
        (current === 'all' || current === section) && Object.values(row).some(value => String(value).toLowerCase().includes(query))
      ),item => item[2]);
    };
    window.renderPubs();
    document.querySelectorAll('[data-sheet-content]').forEach(node => {node.hidden = false;});
    document.querySelectorAll('[data-sheet-fallback]').forEach(node => {node.hidden = true;});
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
  fetch(feed.href, {credentials: 'omit', cache: 'no-store', signal: controller.signal})
    .then(response => {
      if (!response.ok) throw new Error('Website data returned HTTP ' + response.status);
      return response.json();
    })
    .then(payload => {
      const names = [...Object.keys(grids),'Journal Articles','Conference Papers','Patents'];
      if (payload?.version !== 1 || !names.every(name => Array.isArray(payload.sections?.[name]))) {
        throw new Error('Website data is missing an expected section');
      }
      renderSheetContent(payload.sections);
    })
    .catch(error => console.warn('NBA Lab live content is unavailable:', error.message))
    .finally(() => clearTimeout(timer));
})();
