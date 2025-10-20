// HopeLink 系統核心 JavaScript 功能
class HopeLinkSystem {
    constructor() {
        this.currentLanguage = 'zh-TW';
        this.currentSection = 'child'; // 預設顯示孩童端
        this.childSession = {
            messages: [],
            emotionLevel: 0.3,
            storyProgress: 0,
            isActive: false
        };
        this.familySearch = {
            results: [],
            currentMatch: null
        };
        this.reporterCases = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadLanguageData();
        this.initializeChildAI();
        this.setupVoiceRecognition();
        this.loadSampleData();
        
        // 確保孩童端介面在頁面載入時正確初始化
        setTimeout(() => {
            if (this.currentSection === 'child') {
                this.initializeChildInterface();
            }
        }, 100);
    }

    setupEventListeners() {
        // 導航事件
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.target.getAttribute('href').substring(1);
                this.showSection(section);
            });
        });

        // 語言選擇
        document.getElementById('languageSelect').addEventListener('change', (e) => {
            this.changeLanguage(e.target.value);
        });

        // 漢堡選單
        document.querySelector('.hamburger').addEventListener('click', () => {
            document.querySelector('.nav-menu').classList.toggle('active');
        });

        // 孩童端輸入
        document.getElementById('childTextInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendChildMessage();
            }
        });

        // 圖片上傳
        document.getElementById('uploadArea').addEventListener('click', () => {
            document.getElementById('childPhoto').click();
        });

        document.getElementById('childPhoto').addEventListener('change', (e) => {
            this.handleImageUpload(e.target.files[0]);
        });
    }

    // 語言系統
    loadLanguageData() {
        this.languages = {
            'zh-TW': {
                nav: {
                    home: '首頁',
                    child: '孩童端',
                    family: '家長端',
                    reporter: '通報者端'
                },
                child: {
                    aiGreeting: '你好！我是小希，我想聽聽你家的故事。你能告訴我你家裡有誰嗎？',
                    inputPlaceholder: '告訴我你家的故事...',
                    emotionLabels: ['平靜', '開心', '緊張'],
                    progressItems: ['家庭成員', '居住環境', '特殊回憶']
                },
                family: {
                    searchPlaceholder: '輸入姓名',
                    ageOptions: ['選擇年齡', '0-3歲', '4-6歲', '7-10歲', '11-15歲'],
                    regionPlaceholder: '輸入地區',
                    keywordsPlaceholder: '例如：小狗、藍色房子'
                },
                reporter: {
                    uploadText: '點擊上傳孩童照片',
                    uploadSubtext: '系統將自動模糊臉部保護隱私',
                    agePlaceholder: '估計年齡',
                    genderOptions: ['選擇性別', '男', '女', '不確定'],
                    clothingPlaceholder: '描述孩童的衣著特徵...',
                    languagePlaceholder: '孩童使用的語言',
                    healthPlaceholder: '觀察到的健康狀況...',
                    locationPlaceholder: '輸入地點或使用GPS定位',
                    environmentPlaceholder: '例如：避難所、街頭'
                }
            },
            'en': {
                nav: {
                    home: 'Home',
                    child: 'Child',
                    family: 'Family',
                    reporter: 'Reporter'
                },
                child: {
                    aiGreeting: 'Hello! I\'m Hope. I\'d love to hear about your family. Can you tell me who lives in your home?',
                    inputPlaceholder: 'Tell me about your family...',
                    emotionLabels: ['Calm', 'Happy', 'Nervous'],
                    progressItems: ['Family Members', 'Home Environment', 'Special Memories']
                },
                family: {
                    searchPlaceholder: 'Enter name',
                    ageOptions: ['Select age', '0-3 years', '4-6 years', '7-10 years', '11-15 years'],
                    regionPlaceholder: 'Enter region',
                    keywordsPlaceholder: 'e.g.: dog, blue house'
                },
                reporter: {
                    uploadText: 'Click to upload child photo',
                    uploadSubtext: 'System will automatically blur face for privacy',
                    agePlaceholder: 'Estimated age',
                    genderOptions: ['Select gender', 'Male', 'Female', 'Unknown'],
                    clothingPlaceholder: 'Describe child\'s clothing...',
                    languagePlaceholder: 'Language used by child',
                    healthPlaceholder: 'Observed health condition...',
                    locationPlaceholder: 'Enter location or use GPS',
                    environmentPlaceholder: 'e.g.: shelter, street'
                }
            }
        };
    }

    changeLanguage(lang) {
        this.currentLanguage = lang;
        this.updateUI();
    }

    updateUI() {
        const langData = this.languages[this.currentLanguage];
        if (!langData) return;

        // 更新導航
        document.querySelectorAll('.nav-link').forEach((link, index) => {
            const keys = ['home', 'child', 'family', 'reporter'];
            if (langData.nav[keys[index]]) {
                link.textContent = langData.nav[keys[index]];
            }
        });

        // 更新孩童端
        if (langData.child) {
            const input = document.getElementById('childTextInput');
            if (input) input.placeholder = langData.child.inputPlaceholder;
        }
    }

    // 導航系統
    showSection(sectionName) {
        // 隱藏所有區段
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        // 顯示目標區段
        const targetSection = document.getElementById(sectionName);
        if (targetSection) {
            targetSection.classList.add('active');
            this.currentSection = sectionName;
        }

        // 更新導航狀態
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[href="#${sectionName}"]`).classList.add('active');

        // 關閉漢堡選單
        document.querySelector('.nav-menu').classList.remove('active');

        // 區段特定初始化
        this.initializeSection(sectionName);
    }

    initializeSection(sectionName) {
        switch (sectionName) {
            case 'child':
                this.initializeChildInterface();
                break;
            case 'family':
                this.initializeFamilyInterface();
                break;
            case 'reporter':
                this.initializeReporterInterface();
                break;
        }
    }

    // 孩童端功能
    initializeChildInterface() {
        this.childSession.isActive = true;
        this.childSession.startTime = new Date();
        this.childSession.messageCount = 0;
        this.childSession.conversationHistory = [];
        this.childSession.emotionHistory = [];
        this.childSession.keywords = [];
        this.childSession.messages = [];
        
        // 確保聊天介面正確初始化
        this.addWelcomeMessage();
        this.updateEmotionIndicator();
        this.updateStoryProgress();
        this.updateChatInsights();
        this.updateMessageCount();
        this.startConversationTimer();
        
        // 設置輸入框自動調整高度
        this.setupTextareaAutoResize();
        
        // 調試：確保輸入區域可見
        setTimeout(() => {
            this.debugInputArea();
        }, 1000);
    }

    initializeChildAI() {
        this.aiQuestions = {
            family: [
                "你家裡有誰？",
                "你的爸爸媽媽叫什麼名字？",
                "你有兄弟姊妹嗎？",
                "你家有寵物嗎？"
            ],
            home: [
                "你住的地方是什麼樣子？",
                "你家是什麼顏色的？",
                "你家附近有什麼特別的地方嗎？",
                "你還記得你家的地址嗎？"
            ],
            preferences: [
                "你喜歡什麼顏色？",
                "你有什麼特別喜歡的東西嗎？",
                "你喜歡吃什麼？",
                "你喜歡什麼遊戲？"
            ],
            memories: [
                "你還記得什麼特別的事情嗎？",
                "你有什麼快樂的回憶嗎？",
                "你記得最後一次和家人在一起是什麼時候嗎？"
            ]
        };
        this.currentCategory = 'family';
        this.currentQuestionIndex = 0;
        this.conversationMode = 'story';
        this.autoSuggestionsEnabled = true;
        this.emotionDetectionEnabled = true;
        this.storyAnalysisEnabled = true;
    }

    sendChildMessage() {
        const input = document.getElementById('childTextInput');
        const message = input.value.trim();
        
        if (!message) return;

        // 添加用戶消息
        this.addChildMessage(message, 'user');
        
        // 清空輸入框並重置高度
        input.value = '';
        input.style.height = 'auto';
        
        // 更新訊息計數
        this.childSession.messageCount++;
        this.updateMessageCount();

        // 分析情緒和關鍵詞
        const emotionScore = this.analyzeEmotion(message);
        this.extractKeywords(message);
        
        // 記錄對話歷史
        this.childSession.conversationHistory.push({
            message,
            timestamp: new Date(),
            emotion: emotionScore,
            category: this.currentCategory
        });

        // 顯示打字指示器
        this.showTypingIndicator();

        // AI 回應
        setTimeout(() => {
            this.hideTypingIndicator();
            this.generateAIResponse(message);
        }, 1500 + Math.random() * 1000);

        // 更新進度和洞察
        this.updateStoryProgress();
        this.updateChatInsights();
    }

    addChildMessage(content, sender, suggestions = null) {
        const messagesContainer = document.getElementById('childChatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        // 創建訊息ID
        const messageId = Date.now();
        messageDiv.setAttribute('data-message-id', messageId);
        
        // 添加頭像
        const messageAvatar = document.createElement('div');
        messageAvatar.className = 'message-avatar';
        messageAvatar.textContent = sender === 'ai' ? '🤖' : '👤';
        
        // 創建訊息內容容器
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        
        // 添加訊息文字
        const messageText = document.createElement('div');
        messageText.className = 'message-text';
        messageText.innerHTML = this.formatMessage(content);
        
        messageContent.appendChild(messageText);
        
        // 如果是AI訊息且有建議，添加建議按鈕
        if (sender === 'ai' && suggestions && suggestions.length > 0) {
            const suggestionsContainer = document.createElement('div');
            suggestionsContainer.className = 'message-suggestions';
            
            suggestions.forEach(suggestion => {
                const suggestionBtn = document.createElement('button');
                suggestionBtn.className = 'suggestion-btn';
                suggestionBtn.textContent = suggestion;
                suggestionBtn.onclick = () => this.sendSuggestion(suggestion);
                suggestionsContainer.appendChild(suggestionBtn);
            });
            
            messageContent.appendChild(suggestionsContainer);
        }
        
        // 添加時間戳
        const messageTime = document.createElement('div');
        messageTime.className = 'message-time';
        messageTime.textContent = this.formatTime(new Date());
        
        // 添加訊息操作按鈕（僅AI訊息）
        const messageActions = document.createElement('div');
        messageActions.className = 'message-actions';
        if (sender === 'ai') {
            const likeBtn = document.createElement('button');
            likeBtn.className = 'action-btn';
            likeBtn.innerHTML = '👍';
            likeBtn.onclick = () => this.likeMessage(messageId);
            
            const copyBtn = document.createElement('button');
            copyBtn.className = 'action-btn';
            copyBtn.innerHTML = '📋';
            copyBtn.onclick = () => this.copyMessage(messageId);
            
            messageActions.appendChild(likeBtn);
            messageActions.appendChild(copyBtn);
        }
        
        // 組裝訊息
        messageDiv.appendChild(messageAvatar);
        messageDiv.appendChild(messageContent);
        messageDiv.appendChild(messageTime);
        if (sender === 'ai') {
            messageDiv.appendChild(messageActions);
        }
        
        messagesContainer.appendChild(messageDiv);
        
        // 滾動到底部
        this.scrollToBottom();
        
        // 儲存到會話
        this.childSession.messages.push({
            content,
            sender,
            timestamp: new Date(),
            messageId,
            suggestions
        });
    }

    generateAIResponse(userMessage) {
        let response = '';
        let suggestions = [];
        
        // 根據對話模式和關鍵詞生成智能回應
        const messageLower = userMessage.toLowerCase();
        
        // 分析用戶情緒
        const emotionScore = this.analyzeEmotion(userMessage);
        const isPositive = emotionScore > 0.5;
        const isNegative = emotionScore < 0.3;
        
        // 根據關鍵詞和情緒生成回應
        if (messageLower.includes('家') || messageLower.includes('家人') || messageLower.includes('爸爸') || messageLower.includes('媽媽')) {
            this.currentCategory = 'family';
            response = isPositive ? 
                "聽起來你的家人很溫暖！👨‍👩‍👧‍👦 你能告訴我更多關於他們的事情嗎？" :
                "我了解你想念家人。你能告訴我一些關於你家人的事情嗎？";
            suggestions = ['我的爸爸叫...', '我的媽媽叫...', '我有兄弟姊妹', '我家有寵物'];
            
        } else if (messageLower.includes('房子') || messageLower.includes('住') || messageLower.includes('家')) {
            this.currentCategory = 'home';
            response = "你的家聽起來很特別！🏠 你能告訴我更多關於你住的地方嗎？";
            suggestions = ['我家是藍色的', '我家附近有公園', '我家有花園', '我不記得了'];
            
        } else if (messageLower.includes('喜歡') || messageLower.includes('愛') || messageLower.includes('顏色')) {
            this.currentCategory = 'preferences';
            response = "這很有趣！🎨 你還有其他喜歡的東西嗎？";
            suggestions = ['我喜歡藍色', '我喜歡畫畫', '我喜歡小狗', '我喜歡吃...'];
            
        } else if (messageLower.includes('記得') || messageLower.includes('回憶') || messageLower.includes('以前')) {
            this.currentCategory = 'memories';
            response = isPositive ? 
                "這些回憶聽起來很美好！✨ 你還記得其他特別的事情嗎？" :
                "慢慢想，不用急。你還有其他記得的事情嗎？";
            suggestions = ['我記得和家人一起...', '我記得我的房間', '我記得我的玩具', '我不記得了'];
            
        } else if (messageLower.includes('害怕') || messageLower.includes('擔心') || messageLower.includes('緊張')) {
            response = "我了解你的感受。😊 這裡很安全，我會陪著你。你想告訴我什麼都可以。";
            suggestions = ['我想回家', '我想媽媽', '我不記得了', '我累了'];
            
        } else if (messageLower.includes('不記得') || messageLower.includes('忘記')) {
            response = "沒關係的！😌 記不起來是正常的。你可以告訴我任何你記得的事情，哪怕是很小的事情。";
            suggestions = ['我記得我的名字', '我記得我幾歲', '我記得我的學校', '我真的不記得了'];
            
        } else {
            // 使用智能問題生成
            const categoryQuestions = this.aiQuestions[this.currentCategory];
            if (this.currentQuestionIndex < categoryQuestions.length) {
                response = categoryQuestions[this.currentQuestionIndex];
                this.currentQuestionIndex++;
            } else {
                // 切換到下一個類別
                this.switchToNextCategory();
                response = this.getNextCategoryQuestion();
            }
            
            // 生成通用建議
            suggestions = this.generateSuggestionsForCategory(this.currentCategory);
        }
        
        // 根據情緒調整回應語氣
        if (isNegative) {
            response = "我理解你的感受。" + response;
        }
        
        this.addChildMessage(response, 'ai', suggestions);
    }

    // 新增的LLM輔助函數
    switchToNextCategory() {
        const categories = ['family', 'home', 'preferences', 'memories'];
        const currentIndex = categories.indexOf(this.currentCategory);
        this.currentCategory = categories[(currentIndex + 1) % categories.length];
        this.currentQuestionIndex = 0;
    }
    
    getNextCategoryQuestion() {
        const categoryQuestions = this.aiQuestions[this.currentCategory];
        return categoryQuestions[0];
    }
    
    generateSuggestionsForCategory(category) {
        const suggestions = {
            family: ['我的爸爸叫...', '我的媽媽叫...', '我有兄弟姊妹', '我家有寵物'],
            home: ['我家是藍色的', '我家附近有公園', '我家有花園', '我不記得了'],
            preferences: ['我喜歡藍色', '我喜歡畫畫', '我喜歡小狗', '我喜歡吃...'],
            memories: ['我記得和家人一起...', '我記得我的房間', '我記得我的玩具', '我不記得了']
        };
        return suggestions[category] || [];
    }
    
    formatMessage(content) {
        // 格式化訊息內容，支援表情符號和特殊格式
        return content.replace(/\n/g, '<br>');
    }
    
    formatTime(date) {
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        
        if (minutes < 1) return '剛剛';
        if (minutes < 60) return `${minutes}分鐘前`;
        if (minutes < 1440) return `${Math.floor(minutes / 60)}小時前`;
        return date.toLocaleDateString();
    }
    
    scrollToBottom() {
        const messagesContainer = document.getElementById('childChatMessages');
        setTimeout(() => {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
            // 確保輸入區域始終可見
            const inputContainer = document.querySelector('.chat-input-container');
            if (inputContainer) {
                inputContainer.scrollIntoView({ behavior: 'smooth', block: 'end' });
            }
        }, 100);
    }
    
    showTypingIndicator() {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) {
            indicator.style.display = 'flex';
            this.scrollToBottom();
        }
    }
    
    hideTypingIndicator() {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) {
            indicator.style.display = 'none';
        }
    }
    
    updateMessageCount() {
        const countElement = document.getElementById('messageCount');
        if (countElement) {
            const totalMessages = this.childSession.messageCount + this.childSession.messages.filter(m => m.sender === 'ai').length;
            countElement.textContent = `${totalMessages} 則訊息`;
        }
    }
    
    extractKeywords(message) {
        const keywords = ['家', '家人', '爸爸', '媽媽', '房子', '顏色', '喜歡', '記得', '學校', '朋友', '寵物'];
        keywords.forEach(keyword => {
            if (message.includes(keyword) && !this.childSession.keywords.includes(keyword)) {
                this.childSession.keywords.push(keyword);
            }
        });
    }
    
    updateChatInsights() {
        // 更新對話洞察
        const conversationCount = document.getElementById('conversationCount');
        const conversationTime = document.getElementById('conversationTime');
        const keyWords = document.getElementById('keyWords');
        
        if (conversationCount) {
            conversationCount.textContent = this.childSession.messageCount;
        }
        
        if (conversationTime && this.childSession.startTime) {
            const duration = Math.floor((new Date() - this.childSession.startTime) / 60000);
            conversationTime.textContent = `${duration}分鐘`;
        }
        
        if (keyWords) {
            keyWords.textContent = this.childSession.keywords.slice(0, 5).join('、');
        }
    }
    
    startConversationTimer() {
        this.conversationTimer = setInterval(() => {
            this.updateChatInsights();
        }, 60000); // 每分鐘更新一次
    }

    analyzeEmotion(text) {
        // 增強的情緒分析
        const positiveWords = ['開心', '快樂', '喜歡', '愛', '好', '棒', '開心', '高興', '興奮', '溫暖', '美好'];
        const negativeWords = ['害怕', '擔心', '難過', '哭', '痛', '不好', '討厭', '孤單', '緊張', '焦慮', '痛苦'];
        const neutralWords = ['記得', '知道', '想', '說', '告訴', '沒有', '不是'];
        
        let emotionScore = 0.4; // 預設稍微平靜偏正面
        
        const textLower = text.toLowerCase();
        
        positiveWords.forEach(word => {
            if (textLower.includes(word)) emotionScore += 0.15;
        });
        
        negativeWords.forEach(word => {
            if (textLower.includes(word)) emotionScore -= 0.2;
        });
        
        neutralWords.forEach(word => {
            if (textLower.includes(word)) emotionScore += 0.02;
        });
        
        // 限制在 0-1 範圍內
        emotionScore = Math.max(0, Math.min(1, emotionScore));
        this.childSession.emotionLevel = emotionScore;
        
        // 記錄情緒歷史
        this.childSession.emotionHistory.push({
            score: emotionScore,
            timestamp: new Date(),
            text: text.substring(0, 50)
        });
        
        this.updateEmotionIndicator();
        
        // 如果情緒過於負面，觸發安全機制
        if (emotionScore < 0.2) {
            this.triggerSafetyMechanism();
        }
        
        return emotionScore;
    }

    updateEmotionIndicator() {
        const emotionBar = document.getElementById('emotionBar');
        if (emotionBar) {
            const percentage = this.childSession.emotionLevel * 100;
            emotionBar.style.width = `${percentage}%`;
        }
    }

    updateStoryProgress() {
        const progressItems = document.querySelectorAll('.progress-item');
        const progress = Math.min(this.childSession.messages.length / 3, 1);
        
        progressItems.forEach((item, index) => {
            item.classList.remove('completed', 'active');
            if (index < progress * progressItems.length) {
                item.classList.add('completed');
            } else if (index === Math.floor(progress * progressItems.length)) {
                item.classList.add('active');
            }
        });
    }

    triggerSafetyMechanism() {
        // 顯示安全提示
        this.showModal('安全提醒', '偵測到孩童情緒變化，建議暫停對話並尋求專業協助。');
        
        // 暫停 AI 回應
        this.childSession.isActive = false;
        
        // 顯示協助按鈕
        const helpBtn = document.querySelector('.safety-btn');
        if (helpBtn) {
            helpBtn.style.background = '#E74C3C';
            helpBtn.style.color = '#FFFFFF';
        }
    }
    
    // 新增的LLM功能實現
    likeMessage(messageId) {
        // 實現點讚功能
        const message = this.childSession.messages.find(m => m.messageId === messageId);
        if (message) {
            message.liked = !message.liked;
            this.showModal('提示', message.liked ? '已點讚這則訊息' : '已取消點讚');
        }
    }
    
    copyMessage(messageId) {
        // 實現複製功能
        const message = this.childSession.messages.find(m => m.messageId === messageId);
        if (message) {
            navigator.clipboard.writeText(message.content).then(() => {
                this.showModal('提示', '訊息已複製到剪貼簿');
            });
        }
    }
    
    clearChat() {
        if (confirm('確定要清空所有對話嗎？')) {
            const messagesContainer = document.getElementById('childChatMessages');
            messagesContainer.innerHTML = '';
            
            // 重置會話數據
            this.childSession.messages = [];
            this.childSession.messageCount = 0;
            this.childSession.conversationHistory = [];
            this.childSession.keywords = [];
            
            // 重新添加歡迎訊息
            this.addWelcomeMessage();
            
            this.updateMessageCount();
            this.showModal('提示', '對話已清空');
        }
    }
    
    exportChat() {
        // 實現匯出對話功能
        const chatData = {
            messages: this.childSession.messages,
            conversationHistory: this.childSession.conversationHistory,
            emotionHistory: this.childSession.emotionHistory,
            keywords: this.childSession.keywords,
            exportTime: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(chatData, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `chat-export-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        this.showModal('提示', '對話已匯出');
    }
    
    showEmojiPicker() {
        const picker = document.getElementById('emojiPicker');
        if (picker) {
            picker.style.display = picker.style.display === 'none' ? 'block' : 'none';
        }
    }
    
    insertEmoji(emoji) {
        const input = document.getElementById('childTextInput');
        input.value += emoji;
        input.focus();
        
        // 隱藏表情選擇器
        const picker = document.getElementById('emojiPicker');
        if (picker) {
            picker.style.display = 'none';
        }
    }
    
    changeChatMode() {
        const modeSelect = document.getElementById('chatMode');
        if (modeSelect) {
            this.conversationMode = modeSelect.value;
            this.showModal('提示', `已切換到${modeSelect.options[modeSelect.selectedIndex].text}模式`);
        }
    }
    
    emergencyStop() {
        if (confirm('確定要緊急停止對話嗎？這將立即中斷所有AI互動。')) {
            this.childSession.isActive = false;
            clearInterval(this.conversationTimer);
            this.showModal('緊急停止', '對話已緊急停止，工作人員將盡快前來協助。');
            
            // 記錄緊急停止事件
            console.log('Emergency stop triggered at:', new Date());
        }
    }
    
    addWelcomeMessage() {
        const welcomeMessage = `
            <div class="welcome-message">
                <div class="welcome-icon">🌟</div>
                <h4>歡迎來到HopeLink！</h4>
                <p>我是小希，你的AI朋友。我會陪伴你聊天，聽你分享故事，並幫助你找到家人。</p>
            </div>
            <div class="message ai-message" data-message-id="1">
                <div class="message-avatar">🤖</div>
                <div class="message-content">
                    <div class="message-text">
                        你好！我是小希 👋 很高興認識你！我想聽聽你的故事。你可以告訴我：
                        <ul>
                            <li>🏠 你家是什麼樣子？</li>
                            <li>👨‍👩‍👧‍👦 你家裡有誰？</li>
                            <li>🎨 你喜歡什麼顏色或東西？</li>
                        </ul>
                        慢慢說，不用急，我會仔細聽的！
                    </div>
                    <div class="message-suggestions">
                        <button class="suggestion-btn" onclick="sendSuggestion('我家有爸爸媽媽')">我家有爸爸媽媽</button>
                        <button class="suggestion-btn" onclick="sendSuggestion('我住在藍色的房子裡')">我住在藍色的房子裡</button>
                        <button class="suggestion-btn" onclick="sendSuggestion('我喜歡畫畫')">我喜歡畫畫</button>
                    </div>
                </div>
                <div class="message-time">剛剛</div>
                <div class="message-actions">
                    <button class="action-btn" onclick="likeMessage(1)">👍</button>
                    <button class="action-btn" onclick="copyMessage(1)">📋</button>
                </div>
            </div>
        `;
        
        const messagesContainer = document.getElementById('childChatMessages');
        messagesContainer.innerHTML = welcomeMessage;
    }
    
    setupTextareaAutoResize() {
        const textarea = document.getElementById('childTextInput');
        if (textarea) {
            // 確保textarea可見
            textarea.style.display = 'block';
            textarea.style.visibility = 'visible';
            textarea.style.opacity = '1';
            
            textarea.addEventListener('input', function() {
                this.style.height = 'auto';
                this.style.height = Math.min(this.scrollHeight, 120) + 'px';
            });
            
            textarea.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    hopeLink.sendChildMessage();
                }
            });
            
            // 當輸入框獲得焦點時，確保它可見
            textarea.addEventListener('focus', () => {
                setTimeout(() => {
                    textarea.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 100);
            });
            
            // 確保輸入框獲得焦點
            setTimeout(() => {
                textarea.focus();
            }, 500);
        }
    }
    
    debugInputArea() {
        const textarea = document.getElementById('childTextInput');
        const container = document.querySelector('.chat-input-container');
        
        console.log('=== 輸入區域調試 ===');
        console.log('Textarea元素:', textarea);
        console.log('Container元素:', container);
        
        if (textarea) {
            console.log('Textarea樣式:', {
                display: getComputedStyle(textarea).display,
                visibility: getComputedStyle(textarea).visibility,
                opacity: getComputedStyle(textarea).opacity,
                height: getComputedStyle(textarea).height,
                width: getComputedStyle(textarea).width
            });
            
            // 強制設置樣式
            textarea.style.display = 'block';
            textarea.style.visibility = 'visible';
            textarea.style.opacity = '1';
            textarea.style.minHeight = '50px';
            textarea.style.height = '50px';
        }
        
        if (container) {
            console.log('Container樣式:', {
                display: getComputedStyle(container).display,
                visibility: getComputedStyle(container).visibility,
                opacity: getComputedStyle(container).opacity,
                height: getComputedStyle(container).height
            });
            
            // 強制設置樣式
            container.style.display = 'block';
            container.style.visibility = 'visible';
            container.style.opacity = '1';
        }
    }

    // 語音功能
    setupVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = this.currentLanguage === 'zh-TW' ? 'zh-TW' : 'en-US';
            
            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                document.getElementById('childTextInput').value = transcript;
                this.sendChildMessage();
            };
            
            this.recognition.onerror = (event) => {
                console.error('語音識別錯誤:', event.error);
            };
        }
    }

    startVoiceInput() {
        if (this.recognition) {
            this.recognition.start();
            document.querySelector('.voice-btn').classList.add('active');
        } else {
            this.showModal('提示', '您的瀏覽器不支援語音識別功能。');
        }
    }

    toggleInputMode(mode) {
        document.querySelectorAll('.input-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`.${mode}-btn`).classList.add('active');
    }

    // 圖片處理
    handleImageUpload(file) {
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            this.processChildImage(e.target.result);
        };
        reader.readAsDataURL(file);
    }

    processChildImage(imageData) {
        // 模擬圖片處理（實際應用中會使用 AI 進行臉部模糊）
        this.showModal('圖片處理', '圖片已上傳並進行隱私保護處理。');
        
        // 添加到聊天記錄
        this.addChildMessage('📷 [已上傳圖片]', 'user');
    }

    // 家長端功能
    initializeFamilyInterface() {
        this.loadSearchResults();
    }

    searchChildren() {
        const name = document.getElementById('searchName').value;
        const age = document.getElementById('searchAge').value;
        const region = document.getElementById('searchRegion').value;
        const keywords = document.getElementById('searchKeywords').value;
        
        // 模擬搜尋
        this.performSearch({ name, age, region, keywords });
    }

    performSearch(criteria) {
        // 模擬搜尋結果
        const mockResults = [
            {
                id: 'CH001',
                name: '小明',
                age: '8歲',
                region: '台北',
                description: '喜歡藍色，家裡有隻叫小白的狗',
                matchScore: 85
            },
            {
                id: 'CH002',
                name: '小華',
                age: '6歲',
                region: '高雄',
                description: '住在紅色房子裡，喜歡畫畫',
                matchScore: 72
            }
        ];
        
        this.displaySearchResults(mockResults);
    }

    displaySearchResults(results) {
        const resultsList = document.getElementById('resultsList');
        resultsList.innerHTML = '';
        
        results.forEach(result => {
            const resultItem = document.createElement('div');
            resultItem.className = 'result-item';
            resultItem.innerHTML = `
                <h5>${result.name} (${result.age})</h5>
                <p>${result.description}</p>
                <div class="result-meta">
                    <span>地區: ${result.region}</span>
                    <span>相符度: ${result.matchScore}%</span>
                </div>
            `;
            resultItem.addEventListener('click', () => {
                this.selectChildForMatching(result);
            });
            resultsList.appendChild(resultItem);
        });
    }

    selectChildForMatching(child) {
        this.familySearch.currentMatch = child;
        this.generateStoryMatchQuestions(child);
    }

    generateStoryMatchQuestions(child) {
        // 根據孩童敘事生成驗證問題
        const questions = [
            {
                question: "根據孩童敘事，家裡有一隻寵物，請問是什麼動物？",
                expectedAnswer: "狗"
            },
            {
                question: "孩童提到喜歡的顏色是什麼？",
                expectedAnswer: "藍色"
            },
            {
                question: "孩童居住的地區是哪裡？",
                expectedAnswer: "台北"
            }
        ];
        
        this.displayMatchQuestions(questions);
    }

    displayMatchQuestions(questions) {
        const questionsList = document.getElementById('questionsList');
        const responseForm = document.getElementById('responseForm');
        
        questionsList.innerHTML = '';
        responseForm.innerHTML = '';
        
        questions.forEach((q, index) => {
            // 顯示問題
            const questionDiv = document.createElement('div');
            questionDiv.className = 'question-item';
            questionDiv.innerHTML = `
                <h5>問題 ${index + 1}</h5>
                <p>${q.question}</p>
            `;
            questionsList.appendChild(questionDiv);
            
            // 創建回答表單
            const responseDiv = document.createElement('div');
            responseDiv.className = 'response-item';
            responseDiv.innerHTML = `
                <label>回答 ${index + 1}:</label>
                <textarea placeholder="請輸入您的回答..."></textarea>
            `;
            responseForm.appendChild(responseDiv);
        });
    }

    submitResponses() {
        const responses = [];
        const textareas = document.querySelectorAll('#responseForm textarea');
        
        textareas.forEach(textarea => {
            responses.push(textarea.value.trim());
        });
        
        // 模擬比對分析
        const matchScore = this.calculateMatchScore(responses);
        this.displayMatchResult(matchScore);
    }

    calculateMatchScore(responses) {
        // 簡單的比對邏輯（實際應用中會使用 AI 語意分析）
        const expectedAnswers = ['狗', '藍色', '台北'];
        let correctCount = 0;
        
        responses.forEach((response, index) => {
            if (expectedAnswers[index] && response.toLowerCase().includes(expectedAnswers[index].toLowerCase())) {
                correctCount++;
            }
        });
        
        return Math.round((correctCount / expectedAnswers.length) * 100);
    }

    displayMatchResult(score) {
        const matchResult = document.getElementById('matchResult');
        const scoreNumber = document.getElementById('matchScore');
        
        scoreNumber.textContent = `${score}%`;
        matchResult.style.display = 'block';
        
        // 根據分數顯示不同顏色
        const scoreCircle = document.querySelector('.score-circle');
        if (score >= 80) {
            scoreCircle.style.background = '#27AE60';
        } else if (score >= 60) {
            scoreCircle.style.background = '#F39C12';
        } else {
            scoreCircle.style.background = '#E74C3C';
        }
    }

    requestReunion() {
        this.showModal('申請重聚', '重聚申請已提交，將由當地 NGO 進行核實。您將收到後續通知。');
    }

    // 通報者端功能
    initializeReporterInterface() {
        this.loadReporterCases();
        this.setupLocationServices();
    }

    setupLocationServices() {
        if (navigator.geolocation) {
            // 地理位置服務已準備就緒
            console.log('地理位置服務已啟用');
        }
    }

    getCurrentLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lng = position.coords.longitude;
                    document.getElementById('discoveryLocation').value = `${lat}, ${lng}`;
                    this.showModal('定位成功', `已獲取位置: ${lat}, ${lng}`);
                },
                (error) => {
                    this.showModal('定位失敗', '無法獲取地理位置，請手動輸入。');
                }
            );
        } else {
            this.showModal('不支援', '您的瀏覽器不支援地理位置服務。');
        }
    }

    submitReport() {
        const reportData = {
            photo: document.getElementById('childPhoto').files[0],
            age: document.getElementById('childAge').value,
            gender: document.getElementById('childGender').value,
            clothing: document.getElementById('clothingDesc').value,
            language: document.getElementById('childLanguage').value,
            health: document.getElementById('healthStatus').value,
            location: document.getElementById('discoveryLocation').value,
            time: document.getElementById('discoveryTime').value,
            environment: document.getElementById('environmentDesc').value
        };
        
        // 驗證必填欄位
        if (!reportData.age || !reportData.gender || !reportData.location) {
            this.showModal('錯誤', '請填寫所有必填欄位。');
            return;
        }
        
        // 模擬提交
        this.processReport(reportData);
    }

    processReport(data) {
        const caseId = `HL-${new Date().getFullYear()}-${String(this.reporterCases.length + 1).padStart(3, '0')}`;
        
        const newCase = {
            id: caseId,
            timestamp: new Date(),
            status: 'processing',
            data: data
        };
        
        this.reporterCases.push(newCase);
        this.updateCaseTracking();
        
        this.showModal('提交成功', `通報已提交，案件編號: ${caseId}`);
        this.clearReportForm();
    }

    updateCaseTracking() {
        const trackingList = document.getElementById('trackingList');
        trackingList.innerHTML = '';
        
        this.reporterCases.forEach(case_ => {
            const caseItem = document.createElement('div');
            caseItem.className = 'tracking-item';
            caseItem.innerHTML = `
                <div class="case-info">
                    <h4>案件 #${case_.id}</h4>
                    <p>提交時間：${case_.timestamp.toLocaleString()}</p>
                </div>
                <div class="case-status">
                    <span class="status-badge status-${case_.status}">${this.getStatusText(case_.status)}</span>
                </div>
                <div class="case-actions">
                    <button class="btn btn-small" onclick="hopeLink.viewCaseDetails('${case_.id}')">
                        查看詳情
                    </button>
                </div>
            `;
            trackingList.appendChild(caseItem);
        });
    }

    getStatusText(status) {
        const statusMap = {
            'processing': '處理中',
            'matched': '已比對',
            'reunited': '已重聚'
        };
        return statusMap[status] || status;
    }

    viewCaseDetails(caseId) {
        const case_ = this.reporterCases.find(c => c.id === caseId);
        if (case_) {
            this.showModal('案件詳情', `案件編號: ${case_.id}<br>狀態: ${this.getStatusText(case_.status)}<br>提交時間: ${case_.timestamp.toLocaleString()}`);
        }
    }

    clearReportForm() {
        document.getElementById('childPhoto').value = '';
        document.getElementById('childAge').value = '';
        document.getElementById('childGender').value = '';
        document.getElementById('clothingDesc').value = '';
        document.getElementById('childLanguage').value = '';
        document.getElementById('healthStatus').value = '';
        document.getElementById('discoveryLocation').value = '';
        document.getElementById('discoveryTime').value = '';
        document.getElementById('environmentDesc').value = '';
    }

    saveDraft() {
        // 儲存草稿功能
        this.showModal('草稿儲存', '草稿已儲存，您可以稍後繼續填寫。');
    }

    // 安全功能
    pauseSession() {
        this.childSession.isActive = false;
        this.showModal('會話暫停', '對話已暫停，如需繼續請聯繫工作人員。');
    }

    requestHelp() {
        this.showModal('協助請求', '已發送協助請求，工作人員將盡快前來協助。');
    }

    // 模態框系統
    showModal(title, content) {
        const modal = document.getElementById('modal');
        const modalBody = document.getElementById('modalBody');
        
        modalBody.innerHTML = `
            <h3>${title}</h3>
            <p>${content}</p>
        `;
        
        modal.style.display = 'block';
    }

    closeModal() {
        document.getElementById('modal').style.display = 'none';
    }

    // 樣本資料載入
    loadSampleData() {
        // 載入一些樣本資料用於演示
        this.reporterCases = [
            {
                id: 'HL-2024-001',
                timestamp: new Date('2024-01-15T14:30:00'),
                status: 'processing',
                data: {
                    age: '8',
                    gender: 'male',
                    clothing: '藍色上衣，黑色褲子',
                    location: '台北車站',
                    environment: '避難所'
                }
            }
        ];
        
        this.updateCaseTracking();
    }

    // 資料加密模擬
    encryptData(data) {
        // 模擬資料加密（實際應用中會使用真正的加密算法）
        return btoa(JSON.stringify(data));
    }

    decryptData(encryptedData) {
        // 模擬資料解密
        return JSON.parse(atob(encryptedData));
    }
}

// 全域函數（為了 HTML 中的 onclick 事件）
function showSection(sectionName) {
    hopeLink.showSection(sectionName);
}

function sendChildMessage() {
    hopeLink.sendChildMessage();
}

function startVoiceInput() {
    hopeLink.startVoiceInput();
}

function toggleInputMode(mode) {
    hopeLink.toggleInputMode(mode);
}

function uploadImage() {
    document.getElementById('childPhoto').click();
}

// 新增的LLM聊天功能函數
function sendSuggestion(suggestion) {
    const input = document.getElementById('childTextInput');
    input.value = suggestion;
    hopeLink.sendChildMessage();
}

function sendQuickMessage(message) {
    const input = document.getElementById('childTextInput');
    input.value = message;
    hopeLink.sendChildMessage();
}

function likeMessage(messageId) {
    hopeLink.likeMessage(messageId);
}

function copyMessage(messageId) {
    hopeLink.copyMessage(messageId);
}

function clearChat() {
    hopeLink.clearChat();
}

function exportChat() {
    hopeLink.exportChat();
}

function toggleTypingIndicator() {
    hopeLink.toggleTypingIndicator();
}

function showEmojiPicker() {
    hopeLink.showEmojiPicker();
}

function insertEmoji(emoji) {
    hopeLink.insertEmoji(emoji);
}

function changeChatMode() {
    hopeLink.changeChatMode();
}

function emergencyStop() {
    hopeLink.emergencyStop();
}

function pauseSession() {
    hopeLink.pauseSession();
}

function requestHelp() {
    hopeLink.requestHelp();
}

function searchChildren() {
    hopeLink.searchChildren();
}

function submitResponses() {
    hopeLink.submitResponses();
}

function requestReunion() {
    hopeLink.requestReunion();
}

function getCurrentLocation() {
    hopeLink.getCurrentLocation();
}

function submitReport() {
    hopeLink.submitReport();
}

function saveDraft() {
    hopeLink.saveDraft();
}

function viewCaseDetails(caseId) {
    hopeLink.viewCaseDetails(caseId);
}

function closeModal() {
    hopeLink.closeModal();
}

// 初始化系統
let hopeLink;
document.addEventListener('DOMContentLoaded', () => {
    hopeLink = new HopeLinkSystem();
});

// 點擊模態框外部關閉
window.addEventListener('click', (event) => {
    const modal = document.getElementById('modal');
    if (event.target === modal) {
        hopeLink.closeModal();
    }
});

// 鍵盤快捷鍵
document.addEventListener('keydown', (event) => {
    // ESC 關閉模態框
    if (event.key === 'Escape') {
        hopeLink.closeModal();
    }
    
    // Ctrl+1-4 切換區段
    if (event.ctrlKey) {
        switch (event.key) {
            case '1':
                event.preventDefault();
                hopeLink.showSection('home');
                break;
            case '2':
                event.preventDefault();
                hopeLink.showSection('child');
                break;
            case '3':
                event.preventDefault();
                hopeLink.showSection('family');
                break;
            case '4':
                event.preventDefault();
                hopeLink.showSection('reporter');
                break;
        }
    }
});

// 響應式設計處理
window.addEventListener('resize', () => {
    // 處理響應式佈局調整
    if (window.innerWidth <= 768) {
        document.querySelector('.nav-menu').classList.remove('active');
    }
});

// 頁面載入動畫
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
    
    // 添加淡入動畫
    document.querySelectorAll('.section').forEach((section, index) => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            section.style.transition = 'all 0.6s ease';
            section.style.opacity = '1';
            section.style.transform = 'translateY(0)';
        }, index * 100);
    });
});

// 錯誤處理
window.addEventListener('error', (event) => {
    console.error('系統錯誤:', event.error);
    // 在生產環境中，這裡可以發送錯誤報告到後端
});

// 離線檢測
window.addEventListener('online', () => {
    console.log('網路連線已恢復');
    // 可以顯示連線恢復通知
});

window.addEventListener('offline', () => {
    console.log('網路連線已中斷');
    // 可以顯示離線模式通知
});
