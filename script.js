// ======================== 全局变量 ========================
let currentPet = {
    hunger: 50,
    energy: 70,
    affection: 0,
    totalInteractions: 0,
    lastLoginDate: '',
    dailyMood: '开心',
    unlockedTricks: [],
    collectedItems: [],
    diaryEntries: [],
    memories: [],        // 好奇问答答案
    sleepRecords: [],    // { date, sleepTime, wakeTime }
    userAnswers: {}      // 好奇问答存储
};

let voiceEnabled = true;
let companionMode = false; // 伴读模式开关
let lastKeyTime = Date.now();

// DOM 元素
const petImg = document.getElementById('petImg');
const hungerBar = document.getElementById('hungerBar');
const energyBar = document.getElementById('energyBar');
const affectionBar = document.getElementById('affectionBar');
const totalInteractionsSpan = document.getElementById('totalInteractions');
const dailyMoodSpan = document.getElementById('dailyMood');
const chatLog = document.getElementById('chatLog');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const feedBtn = document.getElementById('feedBtn');
const petBtn = document.getElementById('petBtn');
const sleepBtn = document.getElementById('sleepBtn');
const trickBtn = document.getElementById('trickBtn');
const storyBtn = document.getElementById('storyBtn');
const companionModeBtn = document.getElementById('companionModeBtn');
const exportDataBtn = document.getElementById('exportDataBtn');
const voiceToggleBtn = document.getElementById('voiceToggleBtn');
const createRoomBtn = document.getElementById('createRoomBtn');
const roomIdInput = document.getElementById('roomIdInput');
const joinRoomBtn = document.getElementById('joinRoomBtn');
const presetPet = document.getElementById('presetPet');
const uploadPet = document.getElementById('uploadPet');
const applyCustom = document.getElementById('applyCustom');
const diaryText = document.getElementById('diaryText');
const diaryImage = document.getElementById('diaryImage');
const addDiaryBtn = document.getElementById('addDiaryBtn');
const diaryList = document.getElementById('diaryList');
const collectionList = document.getElementById('collectionList');

// ======================== 初始化 & 加载数据 ========================
function loadData() {
    const saved = localStorage.getItem('aiPetData');
    if (saved) {
        try {
            const data = JSON.parse(saved);
            currentPet = { ...currentPet, ...data };
        } catch(e) {}
    }
    // 检查每日重置
    const today = new Date().toDateString();
    if (currentPet.lastLoginDate !== today) {
        // 每日礼盒
        dailyGift();
        // 随机心情
        const moods = ['😊 开心', '😴 慵懒', '😢 忧郁', '🤪 调皮'];
        currentPet.dailyMood = moods[Math.floor(Math.random() * moods.length)];
        currentPet.lastLoginDate = today;
        // 减少饥饿精力 (随时间)
        currentPet.hunger = Math.min(100, currentPet.hunger + 5);
        currentPet.energy = Math.max(0, currentPet.energy - 5);
        saveData();
    }
    updateUI();
    renderDiary();
    renderCollection();
    // 检查节日彩蛋
    applyFestivalDeco();
    // 夜间模式
    checkNightMode();
    // 启动想念定时器
    startMissingTimer();
}

function saveData() {
    localStorage.setItem('aiPetData', JSON.stringify(currentPet));
}

function updateUI() {
    hungerBar.value = currentPet.hunger;
    energyBar.value = currentPet.energy;
    affectionBar.value = currentPet.affection;
    totalInteractionsSpan.innerText = currentPet.totalInteractions;
    dailyMoodSpan.innerText = currentPet.dailyMood;
    document.getElementById('hungerVal').innerText = currentPet.hunger;
    document.getElementById('energyVal').innerText = currentPet.energy;
    document.getElementById('affectionVal').innerText = currentPet.affection;
    // 成长阶段
    let stage = '幼崽';
    if (currentPet.totalInteractions > 200) stage = '伙伴';
    else if (currentPet.totalInteractions > 50) stage = '成年';
    document.getElementById('petImg').title = `${stage}形态`;
}

// 每日礼盒
function dailyGift() {
    const gifts = ['🍎 +10饥饿', '❤️ +5亲密度', '🎁 收集品:星星', '⚡ +20精力'];
    const gift = gifts[Math.floor(Math.random() * gifts.length)];
    if (gift.includes('饥饿')) currentPet.hunger = Math.min(100, currentPet.hunger+10);
    else if (gift.includes('亲密度')) currentPet.affection = Math.min(100, currentPet.affection+5);
    else if (gift.includes('精力')) currentPet.energy = Math.min(100, currentPet.energy+20);
    else if (gift.includes('收集品')) {
        if (!currentPet.collectedItems.includes('✨星星')) {
            currentPet.collectedItems.push('✨星星');
            renderCollection();
        }
    }
    addSystemMsg(`🎁 每日礼盒: ${gift}`);
    saveData();
}

// 收集品掉落
function tryDropCollection() {
    if (Math.random() < 0.15) {
        const items = ['🍂 落叶', '🌰 橡果', '💎 小水晶', '🪶 羽毛'];
        const newItem = items[Math.floor(Math.random() * items.length)];
        if (!currentPet.collectedItems.includes(newItem)) {
            currentPet.collectedItems.push(newItem);
            renderCollection();
            addSystemMsg(`🎉 捡到了【${newItem}】！已加入收藏图鉴`);
            saveData();
        }
    }
}

function renderCollection() {
    collectionList.innerHTML = currentPet.collectedItems.map(item => `<div class="collect-badge">${item}</div>`).join('');
}

// 成长解锁动作
function checkUnlockTricks() {
    const tricks = [];
    if (currentPet.affection >= 30) tricks.push('🐾 翻跟头');
    if (currentPet.affection >= 60) tricks.push('💃 跳舞');
    if (currentPet.affection >= 90) tricks.push('❤️ 比心');
    currentPet.unlockedTricks = tricks;
}

// 表演动作
function performTrick() {
    checkUnlockTricks();
    if (currentPet.unlockedTricks.length === 0) {
        addPetMsg('呜～我还不会表演，再亲密一点吧～');
        return;
    }
    const trick = currentPet.unlockedTricks[Math.floor(Math.random() * currentPet.unlockedTricks.length)];
    addPetMsg(`✨ 我表演${trick}给你看！ ✨`);
    // 简单动画效果
    const img = document.getElementById('petImg');
    img.style.transform = 'scale(1.1)';
    setTimeout(() => img.style.transform = '', 500);
}

// 节日装饰
function applyFestivalDeco() {
    const today = new Date();
    const month = today.getMonth()+1, day = today.getDate();
    const deco = document.getElementById('petDeco');
    if (month === 1 && day === 1) deco.style.backgroundImage = "url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22%3E%3Ctext y=%2215%22 font-size=%2240%22%3E🎉%3C/text%3E%3C/svg%3E')";
    else if (month === 2 && day === 14) deco.style.backgroundImage = "url('data:image/svg+xml,%3Csvg ... %3E❤️%3C/svg%3E')";
    else if (month === 6 && day === 1) deco.style.backgroundImage = "url('data:image/svg+xml,%3Csvg ... %3E🎈%3C/svg%3E')";
    else deco.style.backgroundImage = 'none';
}

// 夜间模式
function checkNightMode() {
    const hour = new Date().getHours();
    if (hour >= 22 || hour < 6) {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
}

// 打字速度反应
function onTyping() {
    const now = Date.now();
    const diff = now - lastKeyTime;
    if (diff > 5000 && diff < 10000) {
        addPetMsg('（小声）主人打字好慢，是在想我吗～');
    } else if (diff < 300 && diff > 0) {
        addPetMsg('哇！主人打字好快，今天心情激动吗？');
    }
    lastKeyTime = now;
}

// 情绪传染
function analyzeSentiment(text) {
    const neg = ['笨', '讨厌', '笨蛋', '生气', '烦'];
    const pos = ['可爱', '喜欢', '棒', '乖', '爱你'];
    let delta = 0;
    for (let w of neg) if (text.includes(w)) delta -= 5;
    for (let w of pos) if (text.includes(w)) delta += 5;
    if (delta !== 0) {
        currentPet.affection = Math.min(100, Math.max(0, currentPet.affection + delta));
        updateUI();
        saveData();
        if (delta < 0) addPetMsg('（委屈）主人不要凶我...');
        else if (delta > 0) addPetMsg('（摇尾巴）主人夸我啦！❤️');
    }
}

// ======================== 大模型对话 ========================
const API_KEY = ''; // 用户自己输入，稍后添加配置面板
const API_URL = 'https://api.deepseek.com/v1/chat/completions';

async function callLLM(userMessage) {
    if (!API_KEY) {
        addPetMsg('请先在控制台设置你的API Key (deepseek)');
        return '请先配置API Key';
    }
    // 构建系统提示（包含记忆、状态、日常）
    const recentDiary = currentPet.diaryEntries.slice(-3).map(d => d.text).join('；');
    const memoriesText = Object.entries(currentPet.userAnswers).map(([q,a])=>`用户曾回答: ${q} → ${a}`).join('\n');
    const systemPrompt = `你是主人的AI宠物，名叫“绒绒”。当前状态：饥饿${currentPet.hunger}，精力${currentPet.energy}，亲密度${currentPet.affection}，今日心情${currentPet.dailyMood}。
    你记得的日常：${recentDiary}。
    你记得的问答：${memoriesText}。
    规则：如果饥饿>80就撒娇要吃的；精力<20说困了；根据心情改变语气。每句话简短可爱，20字以内。主动回忆日常。`;
    
    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${API_KEY}` },
            body: JSON.stringify({
                model: 'deepseek-chat',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userMessage }
                ],
                temperature: 0.9,
                max_tokens: 80
            })
        });
        const data = await res.json();
        return data.choices[0].message.content;
    } catch(e) {
        console.error(e);
        return '呜呜，我暂时说不了话~';
    }
}

// 晚安故事
async function tellGoodnightStory() {
    if (new Date().getHours() < 20) {
        addPetMsg('还没到睡觉时间呢，晚上再给你讲睡前故事吧🌙');
        return;
    }
    addPetMsg('🐾 给你讲个小小的睡前故事：');
    const story = await callLLM('请讲一个30字以内的温馨睡前故事');
    addPetMsg(story);
}

// 好奇提问
async function askCuriousQuestion() {
    const questions = [
        '你最喜欢的颜色是什么呀？',
        '你小时候的梦想是什么？',
        '你最害怕的事情是什么？',
        '如果有一天你变成了动物，你想变成什么？'
    ];
    const q = questions[Math.floor(Math.random() * questions.length)];
    addPetMsg(`❓ ${q}`);
    // 等待用户下一次回答时存入记忆
    window.pendingQuestion = q;
}

// 处理用户回答
function handleAnswer(text) {
    if (window.pendingQuestion) {
        currentPet.userAnswers[window.pendingQuestion] = text;
        saveData();
        addPetMsg(`✨ 我记住啦！以后会一直记得你的答案~`);
        delete window.pendingQuestion;
        return true;
    }
    return false;
}

// 伴读模式
async function companionRead(text) {
    if (!text) return;
    const summary = await callLLM(`请用一句话总结这段文字的主要内容：${text}`);
    addPetMsg(`📖 伴读小助手：${summary}`);
}

// 作息记录
function addSleepRecord(type) {
    const now = new Date();
    const today = now.toDateString();
    let record = currentPet.sleepRecords.find(r => r.date === today);
    if (!record) {
        record = { date: today };
        currentPet.sleepRecords.push(record);
    }
    if (type === 'sleep') record.sleepTime = now.toLocaleTimeString();
    else if (type === 'wake') record.wakeTime = now.toLocaleTimeString();
    saveData();
    addPetMsg(`🛌 已记录${type==='sleep'?'睡觉':'起床'}时间`);
}

// 导出数据
function exportData() {
    const dataStr = JSON.stringify(currentPet, null, 2);
    const blob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pet_backup_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addPetMsg('📁 数据已导出');
}

// 添加消息到聊天框
function addUserMsg(text) {
    const div = document.createElement('div');
    div.className = 'user-msg';
    div.innerText = text;
    chatLog.appendChild(div);
    chatLog.scrollTop = chatLog.scrollHeight;
}
function addPetMsg(text) {
    const div = document.createElement('div');
    div.className = 'pet-msg';
    div.innerText = text;
    chatLog.appendChild(div);
    chatLog.scrollTop = chatLog.scrollHeight;
    if (voiceEnabled && window.speechSynthesis) {
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 0.9;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
    }
}
function addSystemMsg(text) {
    const div = document.createElement('div');
    div.style.textAlign = 'center';
    div.style.fontSize = '0.8rem';
    div.style.color = '#888';
    div.innerText = text;
    chatLog.appendChild(div);
}

// 发送消息主流程
async function sendMessage() {
    let text = userInput.value.trim();
    if (!text) return;
    addUserMsg(text);
    userInput.value = '';
    // 情绪传染
    analyzeSentiment(text);
    // 处理好奇提问
    if (handleAnswer(text)) return;
    // 伴读模式
    if (companionMode) {
        await companionRead(text);
        companionMode = false;
        companionModeBtn.innerText = '📖 伴读模式(关)';
        return;
    }
    // 日常交互更新
    currentPet.totalInteractions++;
    currentPet.hunger = Math.min(100, currentPet.hunger + 2);
    currentPet.energy = Math.max(0, currentPet.energy - 1);
    if (currentPet.affection < 100) currentPet.affection += 0.5;
    updateUI();
    saveData();
    tryDropCollection();
    // 调用大模型
    const reply = await callLLM(text);
    addPetMsg(reply);
}

// 动作按钮
function feed() {
    currentPet.hunger = Math.max(0, currentPet.hunger - 20);
    currentPet.affection = Math.min(100, currentPet.affection + 2);
    updateUI(); saveData();
    addPetMsg('吧唧吧唧～ 真好吃！');
}
function petAction() {
    currentPet.energy = Math.min(100, currentPet.energy + 10);
    currentPet.affection = Math.min(100, currentPet.affection + 3);
    updateUI(); saveData();
    addPetMsg('咕噜咕噜～ 好舒服～');
}
function sleep() {
    currentPet.energy = 100;
    currentPet.hunger = Math.min(100, currentPet.hunger + 5);
    updateUI(); saveData();
    addPetMsg('zzZ... 睡饱啦！');
}

// 日常记录
function addDiary() {
    const text = diaryText.value.trim();
    if (!text) return;
    const imageFile = diaryImage.files[0];
    let imageBase64 = null;
    if (imageFile) {
        const reader = new FileReader();
        reader.onload = function(e) {
            imageBase64 = e.target.result;
            saveDiaryEntry(text, imageBase64);
        };
        reader.readAsDataURL(imageFile);
    } else {
        saveDiaryEntry(text, null);
    }
}
function saveDiaryEntry(text, imageBase64) {
    const entry = { id: Date.now(), date: new Date().toLocaleString(), text, image: imageBase64 };
    currentPet.diaryEntries.unshift(entry);
    if (currentPet.diaryEntries.length > 20) currentPet.diaryEntries.pop();
    saveData();
    renderDiary();
    diaryText.value = '';
    diaryImage.value = '';
    addSystemMsg('日常已记录，宠物会记住哦');
}
function renderDiary() {
    diaryList.innerHTML = currentPet.diaryEntries.map(e => `
        <div class="diary-item">
            <small>${e.date}</small>
            <p>${e.text}</p>
            ${e.image ? `<img src="${e.image}" width="50">` : ''}
        </div>
    `).join('');
}

// 想念推送（需要HTTPS且用户授权）
function startMissingTimer() {
    if (!("Notification" in window)) return;
    if (Notification.permission === "granted") {
        setInterval(() => {
            const lastActive = localStorage.getItem('lastActiveTime');
            if (lastActive && Date.now() - parseInt(lastActive) > 8*3600*1000) {
                new Notification("🐾 你的宠物想你了", { body: "快来看看我吧~" });
            }
        }, 60000);
    } else if (Notification.permission !== "denied") {
        Notification.requestPermission();
    }
    setInterval(() => localStorage.setItem('lastActiveTime', Date.now()), 60000);
}

// 语音输入
function startVoiceInput() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        alert('浏览器不支持语音输入');
        return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'zh-CN';
    recognition.onresult = (e) => {
        const text = e.results[0][0].transcript;
        userInput.value = text;
        sendMessage();
    };
    recognition.start();
}

// 共享房间 (Firebase 需要配置)
// 请到 https://console.firebase.google.com/ 创建项目，获取配置对象
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_AUTH_DOMAIN",
    databaseURL: "YOUR_DATABASE_URL",
    projectId: "YOUR_PROJECT_ID"
};
let db = null;
function initFirebase() {
    if (firebase.apps.length === 0 && firebaseConfig.apiKey !== "YOUR_API_KEY") {
        firebase.initializeApp(firebaseConfig);
        db = firebase.database();
    }
}
async function createRoom() {
    initFirebase();
    if (!db) { alert('请先配置Firebase'); return; }
    const roomId = 'room_' + Math.random().toString(36).substr(2, 8);
    await db.ref(`rooms/${roomId}`).set(currentPet);
    prompt('房间已创建，分享此链接:', `${location.origin}${location.pathname}?room=${roomId}`);
}
async function joinRoom() {
    const roomId = roomIdInput.value.trim();
    if (!roomId) return;
    initFirebase();
    if (!db) return;
    const ref = db.ref(`rooms/${roomId}`);
    const snap = await ref.get();
    if (snap.exists()) {
        currentPet = snap.val();
        saveData();
        updateUI();
        addSystemMsg('已加入共享房间，宠物状态同步');
        ref.on('value', (s) => {
            if (s.exists()) {
                currentPet = s.val();
                saveData();
                updateUI();
            }
        });
    } else {
        alert('房间不存在');
    }
}

// 初始化事件绑定
function bindEvents() {
    sendBtn.onclick = sendMessage;
    feedBtn.onclick = feed;
    petBtn.onclick = petAction;
    sleepBtn.onclick = sleep;
    trickBtn.onclick = performTrick;
    storyBtn.onclick = tellGoodnightStory;
    companionModeBtn.onclick = () => { companionMode = !companionMode; companionModeBtn.innerText = companionMode ? '📖 伴读模式(开)' : '📖 伴读模式(关)'; };
    exportDataBtn.onclick = exportData;
    voiceToggleBtn.onclick = () => { voiceEnabled = !voiceEnabled; voiceToggleBtn.innerText = voiceEnabled ? '🔊 语音开' : '🔇 语音关'; };
    createRoomBtn.onclick = createRoom;
    joinRoomBtn.onclick = joinRoom;
    applyCustom.onclick = () => {
        const selected = presetPet.value;
        petImg.src = selected;
        localStorage.setItem('petAvatar', selected);
    };
    uploadPet.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const url = URL.createObjectURL(file);
            petImg.src = url;
            localStorage.setItem('petAvatar', url);
        }
    };
    addDiaryBtn.onclick = addDiary;
    document.querySelectorAll('.quickReply').forEach(btn => {
        btn.onclick = () => { userInput.value = btn.innerText; sendMessage(); };
    });
    userInput.addEventListener('keydown', onTyping);
    voiceInputBtn.onclick = startVoiceInput;
    
    // 作息按钮 (简单添加两个按钮)
    const sleepRecordBtn = document.createElement('button');
    sleepRecordBtn.innerText = '😴 记录睡觉';
    sleepRecordBtn.onclick = () => addSleepRecord('sleep');
    const wakeRecordBtn = document.createElement('button');
    wakeRecordBtn.innerText = '🌞 记录起床';
    wakeRecordBtn.onclick = () => addSleepRecord('wake');
    document.querySelector('.quick-actions').append(sleepRecordBtn, wakeRecordBtn);
    
    // 好奇提问按钮
    const curiousBtn = document.createElement('button');
    curiousBtn.innerText = '❓ 好奇提问';
    curiousBtn.onclick = askCuriousQuestion;
    document.querySelector('.quick-actions').append(curiousBtn);
}

// 启动
window.onload = () => {
    loadData();
    bindEvents();
    // 恢复自定义头像
    const savedAvatar = localStorage.getItem('petAvatar');
    if (savedAvatar) petImg.src = savedAvatar;
    // 设置API Key (用户可在此输入，或从env读取，这里简单添加一个输入框)
    const keyInput = document.createElement('input');
    keyInput.placeholder = '输入DeepSeek API Key';
    keyInput.style.margin = '10px';
    const keyBtn = document.createElement('button');
    keyBtn.innerText = '设置Key';
    keyBtn.onclick = () => { window.API_KEY = keyInput.value; alert('API Key已设置'); };
    document.querySelector('.pet-header').append(keyInput, keyBtn);
};