(() => {
  const config = window.NBA_LAB_CONFIG;
  const launcher = document.getElementById('sheet-editor-link');
  if (!config?.editorUrl || !launcher || window.top !== window.self) return;
  const make = (tag,text,className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const button = (text,className,action) => {
    const element = make('button',text,className);
    element.type = 'button';
    element.addEventListener('click',action);
    return element;
  };
  const small = 'rounded-full border border-black/10 bg-white px-3 py-1.5 text-sm font-medium text-appleBlue hover:bg-appleSurface';
  const dialog = make('dialog','','nba-inline-dialog');
  dialog.setAttribute('aria-labelledby','nba-inline-title');
  const header = make('header','','flex flex-wrap items-center justify-between gap-3 p-4 border-b border-black/10');
  const title = make('h2','Edit website content','text-xl font-semibold'); title.id='nba-inline-title';
  const close = button('Close',small,closeEditor);
  header.append(title,close);
  const status = make('p','','px-4 py-2 text-sm text-appleMuted'); status.setAttribute('role','status');
  status.hidden=true;
  const fallback = make('a','Open standalone editor','text-sm text-appleBlue underline px-4 pb-3 inline-block');
  fallback.href=config.editorUrl;
  fallback.target='_blank';
  fallback.rel='noopener noreferrer';
  fallback.hidden=true;
  const frame = make('iframe','','nba-inline-frame');
  frame.title='NBA Lab content editor';
  frame.hidden=true;
  dialog.append(header,status,fallback,frame);
  const toolbar = make('aside','','nba-edit-toolbar flex items-center gap-2 rounded-2xl bg-white border border-black/10 p-2 shadow-lg');
  toolbar.setAttribute('aria-label','Website editing');
  toolbar.hidden=true;
  const add = button('Add record',small,()=>openEditor(activeSection(),'',true));
  const done = button('Done editing',small,()=>setMode(false));
  toolbar.append(add,done);
  document.body.append(dialog,toolbar);
  const editMode = () => document.body.hasAttribute('data-nba-editing');
  let current = null;
  let timer;
  function setMode(active) {
    document.body.toggleAttribute('data-nba-editing',active);
    toolbar.hidden=!active;
    if (active) add.focus();
    else launcher.focus();
  }
  function activeSection() {
    if (document.querySelector('#page-news.active')) return 'News';
    if (document.querySelector('#page-home.active')) return 'Home';
    if (document.querySelector('#page-research.active')) return 'Research';
    if (document.querySelector('#page-publications.active')) {
      const key=document.querySelector('.pub-btn.bg-appleInk')?.getAttribute('onclick')?.match(/setPubTab\('([^']+)/)?.[1];
      return {patent:'Patents',conference:'Conference Papers'}[key] || 'Journal Articles';
    }
    if (document.querySelector('#page-activities.active')) {
      if (!document.getElementById('act-view-life-archive').classList.contains('hidden')) return '2014-2024 Activities';
      if (!document.getElementById('act-view-life-2025').classList.contains('hidden')) return 'Life in the Lab';
      return 'Conference Participation';
    }
    if (document.querySelector('#page-profile.active [data-nba-edit-section]')) return document.querySelector('#page-profile.active [data-nba-edit-section]').dataset.nbaEditSection;
    for (const [name,view] of Object.entries({Members:'members',Alumni:'alumni',Interns:'interns',Collaborators:'collaborators'})) {
      if (!document.getElementById('team-view-'+view).classList.contains('hidden')) return name;
    }
    return 'Members';
  }
  function showStatus(message,offerFallback=false) {
    status.textContent=message;
    status.hidden=!message;
    fallback.hidden=!offerFallback;
  }
  function openEditor(section,id='',create=false) {
    if (current) return;
    const nonce=crypto.randomUUID();
    current={nonce,opener:document.activeElement,child:null};
    title.textContent=create?'Add record':'Edit record';
    const endpoint=new URL(config.editorUrl);
    endpoint.searchParams.set('mode','inline');
    endpoint.searchParams.set('nonce',nonce);
    endpoint.searchParams.set('section',section);
    if (id) endpoint.searchParams.set('id',id);
    if (create) endpoint.searchParams.set('create','1');
    showStatus('Connecting to the Google Sheets editor…');
    frame.hidden=true;
    frame.src=endpoint.href;
    dialog.showModal();
    timer=setTimeout(()=>{
      if (!current?.child) showStatus('The embedded editor could not connect. Open the standalone editor to check your Google sign-in.',true);
    },18000);
  }
  function closeEditor() {
    if (!current) return;
    if (current.dirty && !confirm('Discard unsaved changes?')) return;
    const {opener}=current;
    current=null;
    clearTimeout(timer);
    dialog.close();
    frame.removeAttribute('src');
    frame.hidden=true;
    opener?.focus();
  }
  dialog.addEventListener('cancel',event=>{event.preventDefault();closeEditor();});
  function isFrameChild(win) {
    for(let i=0;win&&i<5;i++) {
      if(win===frame.contentWindow)return true;
      if(win===win.parent)break;
      win=win.parent;
    }
    return false;
  }
  window.addEventListener('message',event=>{
    const message=event.data;
    if (!current || !message || message.nonce!==current.nonce ||
      !/^https:\/\/[a-z0-9-]+-script\.googleusercontent\.com$/.test(event.origin) || !isFrameChild(event.source)) return;
    if (message.type==='nba-inline-ready' && !current.child) {
      clearTimeout(timer);
      current.child=event.source;
      if (!message.authorized) {
        showStatus('Sign in with your authorized Google account to edit here. If your browser blocks embedded sign-in, use the standalone editor.',true);
        return;
      }
      frame.hidden=false;
      showStatus('');
      event.source.postMessage({type:'nba-inline-open',nonce:current.nonce},event.origin);
    }
    if(message.type==='nba-inline-dirty' && event.source===current.child) current.dirty=true;
    if(message.type==='nba-inline-saved' && event.source===current.child) {
      current.dirty=false;
      showStatus('Saved. Updating the website…');
      Promise.resolve(window.reloadNbaContent?.()).then(()=>{
        if(current?.nonce===message.nonce)showStatus('Saved. The page is up to date.');
      }).catch(()=>{
        if(current?.nonce===message.nonce)showStatus('Saved to Google Sheets. Refresh the page to display the update.');
      });
    }
  });
  launcher.hidden=false;
  launcher.textContent='Edit this page';
  launcher.href=config.editorUrl;
  launcher.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    setMode(!editMode());
  });
  window.nbaPageEditor={
    button(section,id) {
      const action=button('Edit',small,()=>openEditor(section,id));
      action.dataset.nbaEditRecord='';
      action.dataset.nbaEditSection=section;
      return action;
    }
  };
})();
