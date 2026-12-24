const STORAGE_KEY = 'wordspace-vocabulary-v1';
const defaultWords = [
  { id: 'serendipity', word: 'serendipity', translation: '意外發現珍奇事物的才能；機緣巧合', partOfSpeech: '名詞 · noun', pronunciation: '/ˌser.ənˈdɪp.ə.ti/', example: 'Finding this little bookshop was pure serendipity.', exampleTranslation: '找到這間小書店，純粹是意外的驚喜。', rootAnalysis: '源自 Serendip（斯里蘭卡的古稱）；指偶然發現美好事物的能力。' },
  { id: 'ephemeral', word: 'ephemeral', translation: '短暫的；轉瞬即逝的', partOfSpeech: '形容詞 · adjective', pronunciation: '/ɪˈfem.ər.əl/', example: 'The beauty of the sunset was ephemeral.', exampleTranslation: '夕陽的美只持續了短短一瞬。', rootAnalysis: '希臘文 ephēmeros，字面為「只持續一天的」；epi（在）＋ hēmera（一天）。' },
  { id: 'luminous', word: 'luminous', translation: '發光的；明亮的', partOfSpeech: '形容詞 · adjective', pronunciation: '/ˈluː.mɪ.nəs/', example: 'Stars looked luminous against the dark sky.', exampleTranslation: '星星映在深色夜空裡，顯得格外明亮。', rootAnalysis: '源自拉丁文 lumen（光）；lum- 與光、明亮相關。' },
  { id: 'resilient', word: 'resilient', translation: '有韌性的；能迅速復原的', partOfSpeech: '形容詞 · adjective', pronunciation: '/rɪˈzɪl.i.ənt/', example: 'Young plants are surprisingly resilient.', exampleTranslation: '幼苗的復原能力出奇地好。', rootAnalysis: '拉丁文 resilire，意為「向後跳、彈回」；re-（回）＋ salire（跳）。' }
];
function loadWords() { try { const data = JSON.parse(localStorage.getItem(STORAGE_KEY)); return Array.isArray(data) && data.length ? data : defaultWords; } catch { return defaultWords; } }
function saveWords(words) { localStorage.setItem(STORAGE_KEY, JSON.stringify(words)); }
let words = loadWords();
const $ = (id) => document.getElementById(id);
function escapeHtml(value = '') { return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])); }

function initStudy() {
  const card = $('flashcard'); if (!card) return;
  let index = 0;
  const today = new Intl.DateTimeFormat('zh-TW', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date());
  $('todayLabel').textContent = today;
  function render() {
    const item = words[index]; if (!item) return;
    card.classList.remove('is-flipped');
    $('frontWord').textContent = item.word; $('frontPos').textContent = item.partOfSpeech || 'WORD OF THE DAY';
    $('backWord').textContent = item.word; $('backPron').textContent = item.pronunciation || '音標尚未提供';
    $('backTranslation').textContent = item.translation || '翻譯尚未提供'; $('backPos').textContent = item.partOfSpeech || '尚未提供';
    $('backRoot').textContent = item.rootAnalysis || '尚未提供字根分析'; $('backExample').textContent = item.example || '尚未提供例句。';
    $('backExampleTranslation').textContent = item.exampleTranslation || '';
    const current = String(index + 1).padStart(2, '0'), total = String(words.length).padStart(2, '0');
    $('cardNumber').textContent = current; $('backNumber').textContent = current;
    $('frontCount').textContent = `${current} — ${total}`; $('progressText').textContent = `${current} / ${total}`;
    $('progressBar').style.width = `${((index + 1) / words.length) * 100}%`;
  }
  card.addEventListener('click', () => card.classList.toggle('is-flipped'));
  $('nextButton').addEventListener('click', () => { index = (index + 1) % words.length; render(); });
  $('prevButton').addEventListener('click', () => { index = (index - 1 + words.length) % words.length; render(); });
  $('shuffleButton').addEventListener('click', () => { if (words.length > 1) { let next; do { next = Math.floor(Math.random() * words.length); } while (next === index); index = next; render(); } });
  document.addEventListener('keydown', (event) => { if (event.target.matches('input, textarea, button, a')) return; if (event.code === 'Space') { event.preventDefault(); card.classList.toggle('is-flipped'); } if (event.key === 'ArrowRight') $('nextButton').click(); if (event.key === 'ArrowLeft') $('prevButton').click(); });
  render();
}

function initManager() {
  const form = $('wordForm'); if (!form) return;
  const fields = ['word', 'translation', 'partOfSpeech', 'pronunciation', 'example', 'exampleTranslation', 'rootAnalysis'];
  const value = (key) => $(key).value.trim();
  function renderList() {
    $('wordCount').textContent = words.length; $('collectionBadge').textContent = `${words.length} ${words.length === 1 ? 'WORD' : 'WORDS'}`;
    $('wordList').innerHTML = words.length ? words.map((item) => `<article class="word-row"><div class="word-row-copy"><h3>${escapeHtml(item.word)}</h3><p>${escapeHtml(item.translation || '尚未填寫翻譯')}<span class="row-divider">·</span>${escapeHtml(item.partOfSpeech || '詞性未填寫')}</p></div><div class="row-actions"><button class="icon-button" type="button" data-edit="${escapeHtml(item.id)}" aria-label="編輯 ${escapeHtml(item.word)}">✎</button><button class="icon-button delete-button" type="button" data-delete="${escapeHtml(item.id)}" aria-label="刪除 ${escapeHtml(item.word)}">×</button></div></article>`).join('') : '<div class="empty-state"><span>✳</span><p>單字庫還是空的</p><small>新增第一個單字，開始建立自己的詞彙集。</small></div>';
  }
  function resetForm() { form.reset(); $('wordId').value = ''; $('formTitle').textContent = '新增單字'; $('saveButton').innerHTML = '儲存單字 <span aria-hidden="true">→</span>'; $('cancelEditButton').classList.add('hidden'); $('formStatus').textContent = ''; }
  function editWord(id) { const item = words.find((entry) => entry.id === id); if (!item) return; $('wordId').value = item.id; fields.forEach((key) => { $(key).value = item[key] || ''; }); $('formTitle').textContent = '編輯單字'; $('saveButton').innerHTML = '更新單字 <span aria-hidden="true">→</span>'; $('cancelEditButton').classList.remove('hidden'); $('englishWord').focus(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  form.addEventListener('submit', (event) => { event.preventDefault(); const word = value('word'); if (!word) return; const id = $('wordId').value || `${word.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`; const item = { id }; fields.forEach((key) => { item[key] = value(key); }); const existing = words.findIndex((entry) => entry.id === id); if (existing >= 0) words[existing] = item; else words.unshift(item); saveWords(words); renderList(); resetForm(); $('formStatus').textContent = '已儲存，回到練習頁就能看到更新。'; });
  $('cancelEditButton').addEventListener('click', resetForm);
  $('wordList').addEventListener('click', (event) => { const edit = event.target.closest('[data-edit]'); const remove = event.target.closest('[data-delete]'); if (edit) editWord(edit.dataset.edit); if (remove) { words = words.filter((item) => item.id !== remove.dataset.delete); saveWords(words); renderList(); if ($('wordId').value === remove.dataset.delete) resetForm(); } });
  $('autoFillButton').addEventListener('click', async () => {
    const query = value('word'); const status = $('formStatus');
    if (!query) { $('englishWord').focus(); status.textContent = '先輸入英文單字，再按自動填入。'; return; }
    const button = $('autoFillButton'); button.disabled = true; button.innerHTML = '<span class="spinner"></span> 查詢中'; status.textContent = '正在查詢字典與翻譯…';
    try {
      const encoded = encodeURIComponent(query.toLowerCase());
      const [dictionaryResult, translationResult] = await Promise.allSettled([
        fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encoded}`).then((r) => { if (!r.ok) throw new Error('dictionary'); return r.json(); }),
        fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(query)}&langpair=en|zh-TW`).then((r) => { if (!r.ok) throw new Error('translation'); return r.json(); })
      ]);
      const entry = dictionaryResult.status === 'fulfilled' && dictionaryResult.value[0];
      const translated = translationResult.status === 'fulfilled' && translationResult.value?.responseData?.translatedText;
      if (!entry && !translated) throw new Error('找不到可用的資料');
      if (translated && !value('translation')) $('translation').value = translated;
      if (entry) {
        const phonetic = entry.phonetics?.find((item) => item.text)?.text || '';
        const meaning = entry.meanings?.find((item) => item.definitions?.length);
        const definition = meaning?.definitions?.find((item) => item.example) || meaning?.definitions?.[0];
        if (phonetic && !value('pronunciation')) $('pronunciation').value = phonetic;
        if (meaning && !value('partOfSpeech')) { const pos = { noun: '名詞', verb: '動詞', adjective: '形容詞', adverb: '副詞', preposition: '介系詞', conjunction: '連接詞', interjection: '感嘆詞', pronoun: '代名詞' }[meaning.partOfSpeech] || meaning.partOfSpeech; $('partOfSpeech').value = `${pos} · ${meaning.partOfSpeech}`; }
        if (definition?.example && !value('example')) $('example').value = definition.example;
        if (definition?.definition && !value('rootAnalysis')) $('rootAnalysis').value = `字典釋義：${definition.definition}（詞源與字根建議自行核對補充）`;
      }
      if (value('example') && !value('exampleTranslation')) {
        try { const result = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(value('example'))}&langpair=en|zh-TW`); const data = await result.json(); if (data.responseData?.translatedText) $('exampleTranslation').value = data.responseData.translatedText; } catch { /* Translation is optional if the secondary request fails. */ }
      }
      status.textContent = entry ? '已填入找到的資料；請檢查翻譯與字根分析後儲存。' : '已填入翻譯，字典資料沒有找到。';
    } catch { status.textContent = '自動填入暫時無法取得資料，請檢查單字拼法或稍後再試。'; }
    finally { button.disabled = false; button.innerHTML = '<span aria-hidden="true">✧</span> 自動填入'; }
  });
  renderList();
}
initStudy(); initManager();
