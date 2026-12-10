(() => {
  const config=window.NBA_LAB_CONFIG;
  const launcher=document.getElementById('sheet-editor-link');
  if(!config?.editorUrl||!launcher||window.top!==window.self)return;
  const names=['Members','Alumni','Interns','News','Collaborators','Journal Articles','Conference Papers','Patents','Research','Advisor','Conference Participation','Life in the Lab','2025 Activities','2014-2024 Activities','Home'];
  const make=(tag,text,className)=>{
    const node=document.createElement(tag);
    if(text)node.textContent=text;
    if(className)node.className=className;
    return node;
  };
  const button=(text,className,action)=>{
    const element=make('button',text,className);
    element.type='button';
    element.addEventListener('click',action);
    return element;
  };
  const small='rounded-full border border-black/10 bg-white px-3 py-1.5 text-sm font-medium text-appleBlue hover:bg-appleSurface';
  const primary='rounded-full bg-appleBlue px-4 py-2 text-sm font-medium text-white hover:bg-appleBlueHover disabled:opacity-50';
  const inputCss='block w-full rounded-lg border border-black/15 bg-white px-3 py-2 mt-1 text-sm';
  const dialog=make('dialog','','nba-inline-dialog');
  dialog.setAttribute('aria-labelledby','nba-inline-title');
  const header=make('header','','sticky top-0 z-10 bg-white flex flex-wrap items-center justify-between gap-3 p-4 border-b border-black/10');
  const title=make('h2','Edit website content','text-xl font-semibold');
  title.id='nba-inline-title';
  const close=button('Close',small,closeEditor);
  header.append(title,close);
  const panel=make('div','','p-4 sm:p-6 space-y-4');
  const status=make('p','','text-sm text-appleMuted');
  status.setAttribute('role','status');
  status.hidden=true;
  const auth=make('div','','space-y-3');
  const connect=button('Connect Google account',primary,beginSignIn);
  const copyHelp=make('details','','text-sm text-appleMuted');
  copyHelp.append(make('summary','Use a connection code','cursor-pointer'));
  const codeLabel=make('label','Connection code','block mt-2');
  const code=make('input','',inputCss);
  code.autocomplete='off';
  code.spellcheck=false;
  codeLabel.append(code);
  copyHelp.append(codeLabel,button('Use code',small,()=>{
    if(/^[a-f0-9-]{36}\.[a-f0-9-]{36}$/.test(code.value.trim()))acceptSession(code.value.trim());
    else message('Enter the connection code from Google.');
  }));
  const fallback=make('a','Open standalone editor','block text-sm text-appleBlue underline');
  fallback.href=config.editorUrl;
  fallback.target='_blank';
  fallback.rel='noopener noreferrer';
  auth.append(connect,copyHelp,fallback);
  const controls=make('div','','grid gap-3 sm:grid-cols-2');
  const sectionLabel=make('label','Website section','text-sm font-medium');
  const sectionPick=make('select','',inputCss);
  names.forEach(name=>sectionPick.add(new Option(name,name)));
  sectionLabel.append(sectionPick);
  const recordLabel=make('label','Record','text-sm font-medium');
  const recordPick=make('select','',inputCss);
  recordLabel.append(recordPick);
  controls.append(sectionLabel,recordLabel);
  const form=make('form','','space-y-4');
  const fields=make('div','','grid gap-4 sm:grid-cols-2');
  const save=make('button','Save changes',primary);
  save.type='submit';
  form.append(fields,save);
  const content=make('div','','space-y-5');
  content.append(controls,form);
  content.hidden=true;
  panel.append(status,auth,content);
  dialog.append(header,panel);
  const toolbar=make('aside','','nba-edit-toolbar flex items-center gap-2 rounded-2xl bg-white border border-black/10 p-2 shadow-lg');
  toolbar.setAttribute('aria-label','Website editing');
  toolbar.hidden=true;
  const add=button('Add record',small,()=>openEditor(activeSection(),''));
  const done=button('Done editing',small,()=>setMode(false));
  toolbar.append(add,done);
  document.body.append(dialog,toolbar);
  let current=null, session=null, popup=null, authNonce='', loaded=null, entry=null, dirty=false, busy=false;
  function message(text) {
    status.textContent=text;
    status.hidden=!text;
  }
  function pending(value) {
    busy=value;
    sectionPick.disabled=recordPick.disabled=value;
    save.disabled=value||pendingPhotos>0;
    fields.querySelectorAll('input, textarea').forEach(field=>{field.disabled=value;});
    connect.disabled=value;
    close.disabled=value;
  }
  function setMode(active) {
    document.body.toggleAttribute('data-nba-editing',active);
    toolbar.hidden=!active;
    if(active)add.focus();
    else {
      if(session)void rpc('close').catch(()=>{});
      session=null;
      authNonce='';
      launcher.focus();
    }
  }
  function activeSection() {
    const page=document.querySelector('.page-view.active')?.id;
    if(page==='page-news')return 'News';
    if(page==='page-home')return 'Home';
    if(page==='page-research')return 'Research';
    if(page==='page-publications'){
      const key=document.querySelector('.pub-btn.bg-appleInk')?.getAttribute('onclick')?.match(/setPubTab\('([^']+)/)?.[1];
      return {patent:'Patents',conference:'Conference Papers'}[key]||'Journal Articles';
    }
    if(page==='page-activities'){
      if(document.querySelector('#act-view-life-archive:not(.hidden)'))return '2014-2024 Activities';
      if(document.querySelector('#act-view-life-2025:not(.hidden)'))return 'Life in the Lab';
      return 'Conference Participation';
    }
    const profile=document.querySelector('#page-profile.active [data-nba-edit-section]')?.dataset.nbaEditSection;
    if(profile)return profile;
    return Object.entries({Members:'members',Alumni:'alumni',Interns:'interns',Collaborators:'collaborators'})
      .find(([,view])=>document.querySelector('#team-view-'+view+':not(.hidden)'))?.[0]||'Members';
  }
  function openEditor(section,id) {
    if(current)return;
    current={section,id,opener:document.activeElement};
    title.textContent=id?'Edit record':'Add record';
    dialog.showModal();
    if(session)void load(section,id);
    else showAuth();
  }
  function closeEditor() {
    if(!current||busy||(dirty&&!confirm('Discard unsaved changes?')))return;
    const {opener}=current;
    current=null;
    dirty=false;
    dialog.close();
    if(opener?.isConnected)opener.focus();
    else add.focus();
  }
  dialog.addEventListener('cancel',event=>{event.preventDefault();closeEditor();});
  function showAuth(text='Connect your Google account to edit this page.') {
    auth.hidden=false;
    content.hidden=true;
    message(text);
  }
  function beginSignIn() {
    if(popup&&!popup.closed){popup.focus();return;}
    authNonce=crypto.randomUUID();
    const url=new URL(config.editorUrl);
    url.searchParams.set('mode','connect');
    url.searchParams.set('nonce',authNonce);
    popup=window.open(url.href,'nbaGoogleEditor','popup,width=560,height=590');
    message(popup?'Finish connecting in the Google window, then return here.':'Allow pop-ups for this site, then connect your Google account.');
  }
  function inPopup(win) {
    for(let j=0;win&&j<5;j++){
      if(win===popup)return true;
      if(win===win.parent)break;
      win=win.parent;
    }
    return false;
  }
  window.addEventListener('message',event=>{
    const value=event.data;
    if(!current||!popup||value?.type!=='nba-editor-session'||value.nonce!==authNonce||
       !/^https:\/\/[a-z0-9-]+-script\.googleusercontent\.com$/.test(event.origin)||
       !inPopup(event.source)||!/^[a-f0-9-]{36}\.[a-f0-9-]{36}$/.test(value.token||''))return;
    event.source.postMessage({type:'nba-editor-connected',nonce:authNonce},event.origin);
    acceptSession(value.token);
  });
  function acceptSession(token) {
    if(!authNonce)return message('Open Connect Google account first.');
    session={token,nonce:authNonce};
    code.value='';
    if(popup&&!popup.closed)popup.close();
    popup=null;
    void load(current.section,current.id);
  }
  async function rpc(action,data={}) {
    const url=new URL(config.editorUrl);
    url.searchParams.set('mode','website-editor');
    const response=await fetch(url.href,{
      method:'POST',credentials:'omit',cache:'no-store',
      headers:{'Content-Type':'text/plain;charset=UTF-8'},
      body:JSON.stringify({...session,action,...data})
    });
    if(!response.ok)throw new Error('The editor could not connect to Google Sheets.');
    const result=await response.json();
    if(!result.ok)throw new Error(result.error);
    return result.data;
  }
  function failed(error) {
    if(/session expired|connect your Google account/i.test(error.message)) {
      session=null;
      showAuth(error.message);
    } else message(error.message||'The editor could not complete the request.');
  }
  async function load(section,id,note='') {
    pending(true);
    message('Loading records…');
    try {
      const result=await rpc('rows',{section});
      loaded=result;
      current.section=section;
      sectionPick.value=section;
      recordPick.replaceChildren(new Option('New record',''));
      const name=result.fields.find(field=>/^(English Name|Title|Announcement|Patent Title|Research Topic|Event|Details)/.test(field));
      for(const item of result.records)recordPick.add(new Option((item.values[name]||item.values['Full Citation']||item.values.ID).slice(0,125),item.values.ID));
      recordPick.value=id||'';
      edit();
      auth.hidden=true;
      content.hidden=false;
      message(note||((id&&!entry)?'This record was not found.':''));
    } catch(error) {
      sectionPick.value=current.section;
      failed(error);
    } finally {pending(false);}
  }
  const jpegPhoto = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/;
  const photoFields = new Set(['Photo URL','Image URL']);
  let pendingPhotos = 0;

  async function preparePhoto(file) {
    if (!['image/jpeg','image/png','image/webp'].includes(file.type)) {
      throw new Error('Choose a JPEG, PNG, or WebP image.');
    }
    if (file.size > 20 * 1024 * 1024) throw new Error('Choose an image under 20 MB.');
    const address = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = address;
      await img.decode();
      if (!img.naturalWidth || !img.naturalHeight) throw new Error('This image could not be opened.');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', {alpha:false});
      const longest = Math.max(img.naturalWidth,img.naturalHeight);
      for (const max of [480,400,320,240]) {
        const scale = Math.min(1,max/longest);
        canvas.width = Math.max(1,Math.round(img.naturalWidth*scale));
        canvas.height = Math.max(1,Math.round(img.naturalHeight*scale));
        ctx.fillStyle = '#fff';
        ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(img,0,0,canvas.width,canvas.height);
        for (const quality of [.86,.72,.58,.44]) {
          const encoded = canvas.toDataURL('image/jpeg',quality);
          if (encoded.length <= 46000 && jpegPhoto.test(encoded)) return encoded;
        }
      }
      throw new Error('This image could not be compressed. Try a smaller image.');
    } finally {
      URL.revokeObjectURL(address);
    }
  }

  function makePhotoField(name,value) {
    const panel = make('div','','space-y-2 sm:col-span-2');
    const hidden = make('input');
    hidden.type='hidden';
    hidden.name=name;
    hidden.value=value;
    const linkLabel=make('label',name,'block text-sm font-medium');
    const url=make('input','',inputCss);
    url.type='url';
    url.value=jpegPhoto.test(value)?'':value;
    linkLabel.append(url);
    const uploadLabel=make('label','Upload photo','block text-sm font-medium');
    const file=make('input','',inputCss);
    file.type='file';
    file.accept='image/jpeg,image/png,image/webp';
    uploadLabel.append(file);
    const preview=make('img','','h-32 w-32 rounded-xl object-cover');
    preview.alt='Photo preview';
    const feedback=make('p','','text-sm text-appleMuted');
    feedback.setAttribute('role','status');
    const remove=button('Remove photo',small,()=>{
      selection++;
      hidden.value=url.value=file.value='';
      feedback.textContent='';
      dirty=true;
      refreshPreview();
    });
    function refreshPreview() {
      const source=hidden.value.trim();
      preview.hidden=!jpegPhoto.test(source)&&!/^https?:\/\//i.test(source);
      if (preview.hidden) preview.removeAttribute('src');
      else preview.src=source;
      remove.hidden=!source;
    }
    let selection=0;
    url.addEventListener('input',()=>{
      selection++;
      file.value='';
      hidden.value=url.value.trim();
      feedback.textContent='';
      refreshPreview();
    });
    file.addEventListener('change',async()=>{
      const picture=file.files[0];
      if (!picture) return;
      const version=++selection;
      pendingPhotos++;
      save.disabled=true;
      feedback.textContent='Preparing photo…';
      try {
        const encoded=await preparePhoto(picture);
        if (!panel.isConnected||version!==selection) return;
        hidden.value=encoded;
        url.value='';
        dirty=true;
        feedback.textContent='Photo ready. Save changes to publish it.';
        refreshPreview();
      } catch(error) {
        if (panel.isConnected&&version===selection) {
          file.value='';
          feedback.textContent=error.message||'This image could not be opened.';
        }
      } finally {
        pendingPhotos--;
        if(!busy&&!pendingPhotos)save.disabled=false;
      }
    });
    panel.append(hidden,linkLabel,uploadLabel,preview,remove,feedback);
    refreshPreview();
    return panel;
  }

  function edit() {
    entry=loaded.records.find(item=>item.values.ID===recordPick.value);
    current.id=entry?.values.ID||'';
    title.textContent=entry?'Edit record':'Add record';
    dirty=false;
    fields.replaceChildren();
    for(const name of loaded.fields) {
      if(name==='ID')continue;
      if(photoFields.has(name)) {
        fields.append(makePhotoField(name,entry?.values[name]||''));
        continue;
      }
      const multiline=/Announcement|Description|Biography|Details|Gallery|Citation|Authors|URLs/.test(name);
      const label=make('label',name,multiline?'text-sm font-medium sm:col-span-2':'text-sm font-medium');
      const control=make(multiline?'textarea':'input','',inputCss);
      if(multiline)control.rows=3;
      if(/Gallery URLs|Related URLs/.test(name))control.placeholder='One URL per line';
      if(name==='Display Order')control.inputMode='numeric';
      control.name=name;
      control.value=entry?.values[name]||'';
      label.append(control);
      fields.append(label);
    }
  }
  const canDiscard=()=>!dirty||confirm('Discard unsaved changes?');
  sectionPick.addEventListener('change',()=>{
    if(canDiscard())void load(sectionPick.value,'');
    else sectionPick.value=current.section;
  });
  recordPick.addEventListener('change',()=>{
    if(canDiscard()){edit();message('');}
    else recordPick.value=current.id;
  });
  form.addEventListener('input',()=>{dirty=true;});
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(busy||pendingPhotos||!current)return;
    const changes=Object.fromEntries([...new FormData(form)].filter(([name,value])=>!entry||value!==entry.values[name]));
    if(entry&&!Object.keys(changes).length){message('No changes to save.');return;}
    pending(true);
    message('Saving…');
    let id;
    try {
      id=await rpc('save',{section:current.section,id:current.id,revision:entry?.revision||'',changes});
      dirty=false;
    } catch(error) {failed(error);return;}
    finally {pending(false);}
    const section=current.section;
    await load(section,id,'Saved to Google Sheets.');
    try {await window.reloadNbaContent?.();} catch(error) {
      if(current)message('Saved to Google Sheets. Refresh the page to display the update.');
    }
  });
  launcher.hidden=false;
  launcher.textContent='Edit this page';
  launcher.href=config.editorUrl;
  launcher.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    setMode(!document.body.hasAttribute('data-nba-editing'));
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
