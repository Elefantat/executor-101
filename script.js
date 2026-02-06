// Executor 101 Chat Dashboard - JavaScript

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const messageInput = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');
    const messagesContainer = document.getElementById('messagesContainer');
    const greetingSection = document.getElementById('greetingSection');
    const historyList = document.getElementById('historyList');
    const newChatBtn = document.getElementById('newChatBtn');
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');

    // State
    let currentChatId = 1;
    let chats = {
        1: { title: 'Getting Started Guide', messages: [] },
        2: { title: 'Superannuation Claims', messages: [] },
        3: { title: 'Tax Obligations Help', messages: [] }
    };

    // Sample AI Responses for different topics
    const aiResponses = {
        default: `I understand you're going through a difficult time, and I'm here to help guide you through the estate administration process.

As an executor, your main responsibilities include:
- Locating and securing the deceased's assets
- Notifying relevant institutions and government bodies
- Applying for probate if required
- Managing tax obligations
- Distributing assets according to the will

What specific aspect would you like to explore first?`,

        firstSteps: `Here are the immediate steps to take after someone passes away:

**Within the first few days:**
1. **Obtain the death certificate** - Contact the funeral director or Births, Deaths & Marriages WA
2. **Locate the will** - Check with solicitors, banks, or home safe
3. **Secure the property** - Change locks if needed, redirect mail

**Within the first week:**
1. **Notify Centrelink** (if applicable) - Call 132 300
2. **Contact their bank(s)** - Accounts will be frozen for estate purposes
3. **Notify their employer** - Arrange final pay and entitlements

**Within the first month:**
1. **Apply for probate** if the estate requires it
2. **Notify the ATO** - Lodge a date of death tax return
3. **Contact superannuation funds** - Death benefit claims

Would you like more details on any of these steps?`,

        superannuation: `Claiming superannuation death benefits involves several steps:

**1. Locate all super funds**
- Check payslips and tax returns for fund names
- Use the ATO's online services to find lost super
- Contact the employer's HR department

**2. Contact each fund directly**
Most major funds have dedicated deceased estate teams:
- **AustralianSuper**: 1300 300 273
- **REST**: 1300 300 778
- **Hostplus**: 1300 467 875

**3. Required documents typically include:**
- Certified copy of death certificate
- Certified copy of the will
- Probate/Letters of Administration (if granted)
- Proof of identity for beneficiaries

**4. Understand the payment options**
The trustee will determine beneficiaries based on:
- Binding nominations (if valid)
- The will and dependants

**Important:** Super doesn't automatically form part of the estate - it's paid at the fund's discretion unless there's a valid binding nomination.

Would you like information about a specific super fund?`,

        tax: `Here's what you need to know about tax obligations for a deceased estate:

**Date of Death Tax Return**
- Covers income from 1 July to date of death
- Due by the following 31 October (or later if using a tax agent)
- Lodge through the ATO portal or a registered agent

**Trust Tax Return (if applicable)**
- Required if the estate earns income after death
- Covers income earned by estate assets before distribution
- Different tax rates may apply

**Key ATO Resources:**
- ATO Deceased Estates line: 13 28 61
- Online: ato.gov.au/deceased-estates

**Capital Gains Tax Considerations:**
- Assets may have CGT implications when sold
- Main residence exemption may apply to the family home
- Different rules apply depending on when assets were acquired

**TFN for the Estate:**
You may need to apply for a separate Tax File Number for the estate if it will earn income.

Would you like specific information about any of these tax matters?`,

        shares: `Managing shares and investments in a deceased estate:

**Step 1: Identify all holdings**
- Check share statements, dividend notices, and tax returns
- Search for unclaimed money at moneysmart.gov.au
- Contact likely share registries

**Major Share Registries in Australia:**
- **Computershare**: 1300 850 505
- **Link Market Services**: 1300 554 474
- **Boardroom**: 1300 737 760

**Step 2: Notify the registry**
Required documents usually include:
- Certified death certificate
- Certified copy of grant of probate
- Completed transmission form

**Step 3: Choose your approach**
- **Transfer to beneficiaries** - Shares transferred in specie
- **Sell and distribute** - Registry can arrange sale
- Each has different CGT implications

**Step 4: Dividends and payments**
- Notify registries to update payment details
- Dividends may continue during administration
- Keep records for the estate tax return

**DRP (Dividend Reinvestment Plans):**
Consider cancelling DRPs to simplify administration and receive cash instead.

Need help with a specific share registry or investment type?`
    };

    // Create overlay for mobile
    const overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);

    // Sidebar toggle functionality
    sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('hidden');
        sidebarToggle.classList.toggle('collapsed');
    });

    // Close sidebar when clicking overlay (mobile)
    overlay.addEventListener('click', () => {
        sidebar.classList.add('hidden');
        sidebarToggle.classList.add('collapsed');
        overlay.classList.remove('active');
    });

    // Auto-resize textarea
    messageInput.addEventListener('input', () => {
        messageInput.style.height = 'auto';
        messageInput.style.height = Math.min(messageInput.scrollHeight, 150) + 'px';
    });

    // Send message on Enter (without Shift)
    messageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Send button click
    sendBtn.addEventListener('click', sendMessage);

    // New chat button
    newChatBtn.addEventListener('click', () => {
        startNewChat();
    });

    // History item click
    historyList.addEventListener('click', (e) => {
        const historyItem = e.target.closest('.history-item');
        if (historyItem) {
            const chatId = parseInt(historyItem.dataset.id);
            switchChat(chatId);
        }
    });

    // Guide card click
    const guideCards = document.querySelectorAll('.guide-card');
    guideCards.forEach(card => {
        card.addEventListener('click', () => {
            const prompt = card.dataset.prompt;
            if (prompt) {
                messageInput.value = prompt;
                messageInput.focus();
                // Close sidebar on mobile
                if (window.innerWidth <= 768) {
                    sidebar.classList.add('hidden');
                    sidebarToggle.classList.add('collapsed');
                    overlay.classList.remove('active');
                }
            }
        });
    });

    // Send message function
    function sendMessage() {
        const message = messageInput.value.trim();
        if (!message) return;

        // Hide greeting, show messages
        greetingSection.style.display = 'none';
        messagesContainer.classList.add('active');

        // Add user message
        addMessage(message, 'user');
        messageInput.value = '';
        messageInput.style.height = 'auto';

        // Save to current chat
        if (!chats[currentChatId]) {
            chats[currentChatId] = { title: message.slice(0, 30) + '...', messages: [] };
        }
        chats[currentChatId].messages.push({ role: 'user', content: message });

        // Show typing indicator
        showTypingIndicator();

        // Simulate AI response
        setTimeout(() => {
            removeTypingIndicator();
            const response = getAIResponse(message);
            addMessage(response, 'assistant');
            chats[currentChatId].messages.push({ role: 'assistant', content: response });
        }, 1500 + Math.random() * 1000);
    }

    // Add message to DOM
    function addMessage(content, role) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${role}`;
        
        // SVG icons instead of emojis
        const userIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="12" cy="7" r="4" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
        
        const assistantIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" fill="white"/>
        </svg>`;
        
        const avatar = role === 'user' ? userIcon : assistantIcon;
        
        messageDiv.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content">
                ${formatMessage(content)}
            </div>
        `;
        
        messagesContainer.appendChild(messageDiv);
        scrollToBottom();
    }

    // Format message with markdown-like syntax
    function formatMessage(content) {
        return content
            .split('\n\n')
            .map(para => {
                // Handle bold
                para = para.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                // Handle bullet points
                if (para.startsWith('- ') || para.startsWith('* ')) {
                    const items = para.split('\n').map(item => {
                        return item.replace(/^[\*\-]\s*/, '');
                    });
                    return '<ul>' + items.map(i => `<li>${i}</li>`).join('') + '</ul>';
                }
                // Handle numbered lists
                if (/^\d+\.\s/.test(para)) {
                    const items = para.split('\n').map(item => {
                        return item.replace(/^\d+\.\s*/, '');
                    });
                    return '<ol>' + items.map(i => `<li>${i}</li>`).join('') + '</ol>';
                }
                return `<p>${para}</p>`;
            })
            .join('');
    }

    // Get AI response based on message content
    function getAIResponse(message) {
        const lowerMessage = message.toLowerCase();
        
        if (lowerMessage.includes('first step') || lowerMessage.includes('after someone') || 
            lowerMessage.includes('passes away') || lowerMessage.includes('just died') ||
            lowerMessage.includes('immediate') || lowerMessage.includes('what should i do')) {
            return aiResponses.firstSteps;
        }
        
        if (lowerMessage.includes('super') || lowerMessage.includes('superannuation')) {
            return aiResponses.superannuation;
        }
        
        if (lowerMessage.includes('tax') || lowerMessage.includes('ato') || 
            lowerMessage.includes('tax return')) {
            return aiResponses.tax;
        }
        
        if (lowerMessage.includes('share') || lowerMessage.includes('investment') ||
            lowerMessage.includes('stock') || lowerMessage.includes('dividend')) {
            return aiResponses.shares;
        }
        
        return aiResponses.default;
    }

    // Typing indicator
    function showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message assistant typing';
        typingDiv.id = 'typingIndicator';
        
        const assistantIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" fill="white"/>
        </svg>`;
        
        typingDiv.innerHTML = `
            <div class="message-avatar">${assistantIcon}</div>
            <div class="message-content">
                <div class="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        messagesContainer.appendChild(typingDiv);
        scrollToBottom();
    }

    function removeTypingIndicator() {
        const typing = document.getElementById('typingIndicator');
        if (typing) typing.remove();
    }

    // Scroll to bottom of messages
    function scrollToBottom() {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    // Start new chat
    function startNewChat() {
        const newId = Math.max(...Object.keys(chats).map(Number)) + 1;
        chats[newId] = { title: 'New Conversation', messages: [] };
        
        // Add to history
        const newItem = document.createElement('li');
        newItem.className = 'history-item';
        newItem.dataset.id = newId;
        newItem.innerHTML = `
            <span class="history-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </span>
            <div class="history-content">
                <span class="history-title">New Conversation</span>
                <span class="history-date">Just now</span>
            </div>
        `;
        historyList.insertBefore(newItem, historyList.firstChild);
        
        switchChat(newId);
        
        // Close mobile sidebar
        if (window.innerWidth <= 768) {
            sidebar.classList.add('hidden');
            sidebarToggle.classList.add('collapsed');
            overlay.classList.remove('active');
        }
    }

    // Switch between chats
    function switchChat(chatId) {
        currentChatId = chatId;
        
        // Update active state
        document.querySelectorAll('.history-item').forEach(item => {
            item.classList.toggle('active', parseInt(item.dataset.id) === chatId);
        });
        
        // Clear messages
        messagesContainer.innerHTML = '';
        
        // Load chat messages or show greeting
        const chat = chats[chatId];
        if (chat && chat.messages.length > 0) {
            greetingSection.style.display = 'none';
            messagesContainer.classList.add('active');
            chat.messages.forEach(msg => {
                addMessage(msg.content, msg.role);
            });
        } else {
            greetingSection.style.display = 'flex';
            messagesContainer.classList.remove('active');
        }
        
        // Close mobile sidebar
        if (window.innerWidth <= 768) {
            sidebar.classList.add('hidden');
            sidebarToggle.classList.add('collapsed');
            overlay.classList.remove('active');
        }
    }

    // Time-based greeting
    function getTimeGreeting() {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 18) return 'Good afternoon';
        return 'Good evening';
    }

    // Update greeting with time
    const greetingTitle = document.querySelector('.greeting-title');
    if (greetingTitle) {
        greetingTitle.textContent = `${getTimeGreeting()}, welcome to Executor 101`;
    }
});
