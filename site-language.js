(() => {
  const zh = {
    'Connect Google account':'連結 Google 帳戶','Use a connection code':'使用連線代碼','Connection code':'連線代碼','Use code':'使用代碼','Website section':'網站區段','Record':'資料','New record':'新增資料','Save changes':'儲存變更','Saving…':'儲存中…','Saved to Google Sheets.':'已儲存至 Google 試算表。','Loading records…':'正在載入資料…','One URL per line':'每行一個網址',
    'Biography':'個人簡介','Edit':'編輯','Edit this page':'編輯本頁','Edit record':'編輯資料','Add record':'新增資料','Done editing':'完成編輯','Open standalone editor':'開啟獨立編輯器','NBA Lab content editor':'實驗室內容編輯器','Website editing':'網站編輯','Connecting to the Google Sheets editor…':'正在連線至 Google 試算表編輯器…','Saved. The page is up to date.':'已儲存，頁面已更新。','Saved. Updating the website…':'已儲存，正在更新網站…',
    'Upload photo':'上傳照片','Photo preview':'照片預覽','Remove photo':'移除照片','Preparing photo…':'正在處理照片…','Photo ready. Save changes to publish it.':'照片已準備好。儲存變更即可發布。','Choose a JPEG, PNG, or WebP image.':'請選擇 JPEG、PNG 或 WebP 圖片。','Choose an image under 20 MB.':'請選擇小於 20 MB 的圖片。','This image could not be opened.':'無法開啟此圖片。','This image could not be compressed. Try a smaller image.':'無法壓縮此圖片。請改用較小的圖片。',
    'Loading latest content…':'正在載入最新內容…','Could not load the latest content.':'無法載入最新內容。','This profile or update could not be found.':'找不到此簡介或最新消息。','Retry':'重試','Explore conference participation and life in the lab.':'探索研討會參與及實驗室生活。','Browse the lab’s journal articles, conference papers, and patents.':'瀏覽實驗室的期刊論文、研討會論文與專利。',
    'Home':'首頁','Research':'研究方向','Publications':'研究成果','Team':'團隊','Activities':'實驗室活動','News':'最新消息',
    'Join Us':'加入我們','Menu':'選單','Members':'實驗室成員','Alumni':'畢業成員','Interns':'實習生','Collaborators':'合作夥伴',
    'Principal Investigator':'主持教授','Principal investigator profile':'主持教授簡介','Current Researchers':'現任研究成員',
    'Lab Members.':'實驗室成員','Collaborators.':'合作夥伴','Lab Alumni.':'畢業成員','Visiting & TEEP Interns.':'訪問與 TEEP 實習生',
    'View profile':'查看個人簡介','View Profile ›':'查看個人簡介 ›','Institutional profile':'機構簡介','Read details':'查看詳情',
    'Read more':'閱讀更多','Watch video':'觀看影片','Video':'影片','Related link':'相關連結','Related resource':'相關資源','Event link':'活動連結',
    'Back to Members':'返回成員名單','Back to Alumni':'返回畢業成員','Back to Interns':'返回實習生','Back to Collaborators':'返回合作夥伴',
    'Open photo':'查看照片','View gallery':'查看相簿','Research Impact at Scale.':'研究成果與影響力','Overview':'概覽','Research Area':'研究領域',
    'Click any person to view their affiliation, education, and research focus.':'選擇成員即可查看其所屬機構、學歷與研究方向。',
    'Click any alumnus to view their thesis and current career affiliation.':'選擇畢業成員即可查看其論文與現任機構。',
    'Click any intern to view their home university affiliation and research field.':'選擇實習生即可查看其原就讀學校與研究領域。',
    'Back to Home':'返回首頁','Back to News':'返回最新消息','Affiliation':'所屬機構','Education':'學歷','Research interests':'研究興趣','Research Field / Topic':'研究領域',
    'Contact':'聯絡方式','Details available upon request.':'如需詳細資訊，請與實驗室聯繫。','Thesis':'論文',
    'Awards':'獎項','Awards & Honors':'獎項與榮譽','Employment history':'工作經歷','Home university':'原就讀學校',
    'Conference Presentations & Works':'研討會發表與作品','All':'全部','Postdocs & Staff':'博士後研究員與職員','Ph.D.':'博士班',
    "Master's & Undergrad":'碩士班與大學生',"Master's Student":'碩士班學生','Undergraduate Student':'大學部專題生',
    'Postdoc':'博士後研究員','Ph.D. candidate':'博士候選人','Ph.D. student':'博士班學生','Research Assistant':'研究助理',
    'Administrative Assistant':'行政助理','TEEP Intern':'TEEP 實習生','Published':'已出版','In preparation':'準備投稿',
    'Under review':'審查中','Major revision':'大幅修改','Minor revision':'小幅修改','Submitted':'已投稿',
    'Accepted':'已接受','In press':'即將出版','Pending':'申請中','Patent':'專利','Patents':'專利',
    'Journal Articles':'期刊論文','Journal Article':'期刊論文','Conference Papers':'研討會論文','Conference Paper':'研討會論文',
    'Publications & Patents.':'論文與專利','Search title, journal, year...':'搜尋標題、期刊、年份…','No matching outputs found.':'找不到符合的研究成果。',
    'No records to display.':'目前沒有可顯示的資料。','Article':'論文','Conference paper':'研討會論文','Research Focus':'研究重點',
    'Research areas':'研究領域','Lab highlights':'實驗室精選','Four Pillars of Nanomedicine.':'奈米醫學的四大研究方向',
    'Life in the Lab':'實驗室生活','Life in the Lab (2025–2026).':'實驗室生活（2025–2026）','Life in the Lab (2014–2024).':'實驗室生活（2014–2024）',
    'Participation in Conferences':'參加研討會','Participation in Conferences.':'參加研討會','New':'最新',
    '2025 – 2026 Highlights':'2025–2026 精選活動','2014 – 2024 Archive':'2014–2024 活動紀錄','Edit website content':'編輯網站內容',
    'Core Lab Technologies':'實驗室核心技術','Microneedle':'微針','Biosensor':'生物感測器','Lab-on-the-Needles':'微針檢測平台',
    'Smart Biosensors & Nanozymes':'智慧生物感測器與奈米酵素','Smart Drug Delivery & Theranostics':'智慧藥物遞送與診療整合',
    'Microneedle Theranostic Platforms':'微針診療平台','Bioengineered VLPs & RNAi Therapy':'生物工程病毒樣顆粒與 RNAi 治療',
    'Lab News & Global TEEP.':'實驗室消息與國際 TEEP 計畫','MOE TEEP Program':'教育部 TEEP 計畫',
    'International Research Internship':'國際研究實習','People & Network':'團隊成員與合作網絡',
    'Close':'關閉','Copy Email':'複製電子郵件','✓ Email Copied!':'✓ 已複製電子郵件',
    'Laboratory of Nanobiomaterials Application (NBA Lab)':'奈米生醫材料應用實驗室（NBA Lab）',
    'NBA Lab | Laboratory of Nanobiomaterials Application — NCKU':'奈米生醫材料應用實驗室｜國立成功大學',
    'Profile | NBA Lab — NCKU':'個人簡介｜成大 NBA Lab','Team | NBA Lab — NCKU':'團隊｜成大 NBA Lab',
    'Research | NBA Lab — NCKU':'研究方向｜成大 NBA Lab','Publications | NBA Lab — NCKU':'研究成果｜成大 NBA Lab',
    'Activities | NBA Lab — NCKU':'實驗室活動｜成大 NBA Lab','News | NBA Lab — NCKU':'最新消息｜成大 NBA Lab'
  };
  const en = {'奈米生醫材料應用實驗室':'Laboratory of Nanobiomaterials Application','碩士生申請方式':'Master’s Student Application','大學部專題生申請方式':'Undergraduate Research Application'};
  const catalog = {en, 'zh-TW':zh};
  const textState = new WeakMap();
  const attrState = new WeakMap();
  const attributes = ['placeholder','aria-label','title','alt'];
  const ignored = 'script,style,code,pre,[data-language-control],[data-translation-ignore]';
  const normalize = value => value.replace(/\s+/g,' ').trim();
  function getPreference() {
    try { return localStorage.getItem('nba-lab-language') === 'zh-TW' ? 'zh-TW' : 'en'; }
    catch { return 'en'; }
  }
  let language = getPreference();
  const toggle = document.querySelector('[data-language-control]');
  function translate(value, target = language) {
    const original = String(value ?? '');
    const pair = original.match(/^EN:\s*([\s\S]+?)\n(?:ZH|中文)[:：]\s*([\s\S]+)$/i);
    if (pair) return pair[target === 'zh-TW' ? 2 : 1].trim();
    const key = normalize(original);
    const dict = catalog[target] || en;
    if (!key) return original;
    if (Object.hasOwn(dict,key)) return original.replace(original.trim(),dict[key]);
    if (target === 'zh-TW') {
      const cohort = key.match(/^(\d+)(?:st|nd|rd|th) Class – (Master’s Degree|Master’s Student|Ph\.D\. Graduate|Bachelor’s Graduate|Master’s Graduate|PhD Graduate|Undergraduate Student|Undergraduate Thesis Student) \(([\d, ]+)\)$/);
      if (cohort) {
        const roles = {'Bachelor’s Graduate':'學士畢業','Master’s Graduate':'碩士畢業','PhD Graduate':'博士畢業','Master’s Degree':'碩士畢業','Master’s Student':'碩士班學生','Ph.D. Graduate':'博士畢業','Undergraduate Student':'大學生','Undergraduate Thesis Student':'大學部專題生'};
        return '第 ' + cohort[1] + ' 屆 · ' + roles[cohort[2]] + '（' + cohort[3].replace(/, /g,'、') + '）';
      }
      const gallery = key.match(/^View gallery \((\d+)\)$/);
      if (gallery) return '查看相簿（' + gallery[1] + ' 張）';
      const photo = key.match(/^Open photo (\d+)$/);
      if (photo) return '查看第 ' + photo[1] + ' 張照片';
      const numbered = key.match(/^(.*) (\d+)$/);
      if (numbered && Object.hasOwn(dict,numbered[1])) return dict[numbered[1]] + ' ' + numbered[2];
    }
    if (original.includes(' · ') || original.includes('\n')) {
      return original.split(/( · |\n)/).map(part => {
        const cleaned=normalize(part);
        return Object.hasOwn(dict,cleaned) ? part.replace(part.trim(),dict[cleaned]) : part;
      }).join('');
    }
    return original;
  }
  function updateText(node) {
    if (!node.parentElement || node.parentElement.closest(ignored)) return;
    const previous = textState.get(node);
    const raw = previous && node.data === previous.rendered ? previous.raw : node.data;
    const rendered = translate(raw);
    textState.set(node,{raw,rendered});
    if (node.data !== rendered) node.data = rendered;
  }
  function updateAttrs(element) {
    if (element.closest(ignored)) return;
    const previous = attrState.get(element) || {};
    for (const name of attributes) {
      if (!element.hasAttribute(name)) continue;
      const value=element.getAttribute(name);
      const raw=previous[name] && value===previous[name].rendered ? previous[name].raw : value;
      const rendered=translate(raw);
      previous[name]={raw,rendered};
      if (rendered!==value) element.setAttribute(name,rendered);
    }
    attrState.set(element,previous);
  }
  function scan(root) {
    if (root.nodeType === Node.TEXT_NODE) return updateText(root);
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(ignored)) return;
    updateAttrs(root);
    const walker = document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
    while (walker.nextNode()) {
      const node=walker.currentNode;
      if (node.nodeType===Node.TEXT_NODE) updateText(node);
      else if (attributes.some(name=>node.hasAttribute(name))) updateAttrs(node);
    }
  }
  const observer = new MutationObserver(mutations => {
    observer.disconnect();
    for (const mutation of mutations) {
      if (mutation.type==='attributes') updateAttrs(mutation.target);
      else if (mutation.type==='characterData') updateText(mutation.target);
      else mutation.addedNodes.forEach(scan);
    }
    watch();
  });
  function watch() {
    observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes});
  }
  function apply() {
    observer.disconnect();
    document.documentElement.lang=language;
    toggle.textContent=language==='en'?'繁體中文':'English';
    toggle.lang=language==='en'?'zh-TW':'en';
    toggle.setAttribute('aria-label',language==='en'?'切換為繁體中文':'Switch to English');
    scan(document.body);
    scan(document.querySelector('title'));
    watch();
    document.dispatchEvent(new CustomEvent('nba-language-change',{detail:{language}}));
  }
  window.nbaTranslate=translate;
  toggle.addEventListener('click',()=>{
    language=language==='en'?'zh-TW':'en';
    try {localStorage.setItem('nba-lab-language',language);} catch {}
    apply();
  });
  apply();
  fetch('website-translations.json').then(response=>{
    if(!response.ok)throw new Error('Translation catalog unavailable');
    return response.json();
  }).then(data=>{
    for(const target of ['en','zh-TW']) catalog[target]={...data[target],...catalog[target]};
    apply();
  }).catch(error=>console.warn(error.message));
})();
