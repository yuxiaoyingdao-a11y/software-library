const API_BASE_URL = 'https://api.mail.tm';
        let currentEmail = '';
        let refreshInterval = null;
        let accountId = '';
        let token = '';
        let lastRefreshTime = null;
        
        const emailDisplay = document.getElementById('email-address');
        const generateBtn = document.getElementById('generate-btn');
        const copyBtn = document.getElementById('copy-btn');
        const emailList = document.getElementById('email-list');
        const emailCount = document.getElementById('email-count');
        const statusText = document.getElementById('status-text');
        const statusDot = document.getElementById('status-dot');
        const emailDetail = document.getElementById('email-detail');
        const closeDetailBtn = document.getElementById('close-detail');
        const emailError = document.getElementById('email-error');
        const emailSuccess = document.getElementById('email-success');
        const emailLoader = document.getElementById('email-loader');
        const lastRefreshElement = document.getElementById('last-refresh');
        
        function formatTime(dateString) {
            if (!dateString) return '';
            const date = new Date(dateString);
            const now = new Date();
            const diffMinutes = Math.floor((now - date) / (1000 * 60));
            if (diffMinutes < 1) return '刚刚';
            if (diffMinutes < 60) return `${diffMinutes}分钟前`;
            const diffHours = Math.floor(diffMinutes / 60);
            if (diffHours < 24) return `${diffHours}小时前`;
            const diffDays = Math.floor(diffHours / 24);
            return `${diffDays}天前`;
        }
        
        function getCurrentTime() {
            const now = new Date();
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');
            return `${hours}:${minutes}:${seconds}`;
        }
        
        function updateLastRefreshTime() {
            const timeString = lastRefreshTime ? getCurrentTime() : '从未刷新';
            lastRefreshElement.textContent = `最后刷新: ${timeString}`;
        }
        
        function updateStatus(message, type = 'default') {
            statusText.textContent = message;
            statusDot.className = 'status-dot';
            switch(type) {
                case 'loading':
                    statusDot.classList.add('loading');
                    break;
                case 'success':
                    statusDot.style.background = 'var(--success)';
                    break;
                case 'error':
                    statusDot.classList.add('error');
                    break;
                default:
                    statusDot.style.background = 'var(--success)';
            }
        }
        
        function showError(message) {
            emailError.textContent = message;
            emailError.style.display = 'block';
            emailSuccess.style.display = 'none';
            setTimeout(() => {
                emailError.style.display = 'none';
            }, 5000);
        }
        
        function showSuccess(message) {
            emailSuccess.textContent = message;
            emailSuccess.style.display = 'block';
            emailError.style.display = 'none';
            setTimeout(() => {
                emailSuccess.style.display = 'none';
            }, 5000);
        }
        
        function showLoader(show) {
            if (show) {
                emailDisplay.classList.add('loading');
                updateStatus('正在生成邮箱...', 'loading');
            } else {
                emailDisplay.classList.remove('loading');
            }
        }
        
        async function generateRandomEmail() {
            showLoader(true);
            emailError.style.display = 'none';
            emailSuccess.style.display = 'none';
            try {
                const domainsResponse = await fetch(`${API_BASE_URL}/domains`);
                if (!domainsResponse.ok) {
                    throw new Error('获取域名失败');
                }
                const domainsData = await domainsResponse.json();
                if (!domainsData || !domainsData['hydra:member'] || domainsData['hydra:member'].length === 0) {
                    throw new Error('没有可用的邮箱域名');
                }
                const domain = domainsData['hydra:member'][0].domain;
                const randomUsername = `user${Math.floor(Math.random() * 1000000)}`;
                const randomPassword = `pass${Math.floor(Math.random() * 1000000)}`;
                const email = `${randomUsername}@${domain}`;
                const createAccountResponse = await fetch(`${API_BASE_URL}/accounts`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        address: email,
                        password: randomPassword
                    })
                });
                if (!createAccountResponse.ok) {
                    throw new Error('创建邮箱账户失败');
                }
                const accountData = await createAccountResponse.json();
                accountId = accountData.id;
                const tokenResponse = await fetch(`${API_BASE_URL}/token`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        address: email,
                        password: randomPassword
                    })
                });
                if (!tokenResponse.ok) {
                    throw new Error('获取访问令牌失败');
                }
                const tokenData = await tokenResponse.json();
                token = tokenData.token;
                currentEmail = email;
                emailDisplay.textContent = currentEmail;
                startEmailCheck();
                updateStatus('邮箱已生成', 'success');
                showSuccess('邮箱生成成功！');
            } catch (error) {
                updateStatus('生成邮箱失败', 'error');
                showError(`错误: ${error.message}`);
                console.error('生成邮箱失败:', error);
            } finally {
                showLoader(false);
            }
        }
        
        function startEmailCheck() {
            if (refreshInterval) {
                clearInterval(refreshInterval);
            }
            checkEmails();
            refreshInterval = setInterval(checkEmails, 5000);
        }
        
        async function checkEmails() {
            if (!currentEmail || !token) return;
            updateStatus('正在检查邮件...', 'loading');
            try {
                const response = await fetch(`${API_BASE_URL}/messages`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (!response.ok) {
                    if (response.status === 401) {
                        throw new Error('授权已过期，请重新生成邮箱');
                    }
                    throw new Error('获取邮件失败');
                }
                const emailsData = await response.json();
                const emails = emailsData['hydra:member'] || [];
                
                // 更新最后刷新时间
                lastRefreshTime = new Date();
                updateLastRefreshTime();
                
                if (emails.length > 0) {
                    emailCount.textContent = emails.length;
                    renderEmailList(emails);
                    updateStatus(`已加载 ${emails.length} 封邮件`, 'success');
                } else {
                    showEmptyInbox();
                    updateStatus('没有新邮件', 'success');
                }
            } catch (error) {
                updateStatus('获取邮件失败', 'error');
                console.error('检查邮件失败:', error);
            }
        }
        
        function showEmptyInbox() {
            emailList.innerHTML = `
                <div class="empty-inbox">
                    <i class="fas fa-inbox"></i>
                    <p>收件箱为空</p>
                    <p>发送到该地址的邮件将显示在这里</p>
                </div>
            `;
            emailCount.textContent = '0';
        }
        
        function renderEmailList(emails) {
            emails.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            emailList.innerHTML = emails.map(email => {
                const sender = email.from ? email.from.name || email.from.address : '未知发件人';
                const subject = email.subject || '无主题';
                const date = email.createdAt;
                const id = email.id;
                const read = false;
                return `
                    <div class="email-item ${!read ? 'unread' : ''}" data-id="${id}">
                        <div class="email-icon">
                            <i class="fas fa-envelope${read ? '-open' : ''}"></i>
                        </div>
                        <div class="email-content">
                            <div class="email-sender">${sender}</div>
                            <div class="email-subject">${subject}</div>
                        </div>
                        <div class="email-time">${formatTime(date)}</div>
                    </div>
                `;
            }).join('');
            document.querySelectorAll('.email-item').forEach(item => {
                item.addEventListener('click', () => {
                    const emailId = item.getAttribute('data-id');
                    viewEmailDetails(emailId);
                });
            });
        }
        
        async function viewEmailDetails(emailId) {
            if (!currentEmail || !token) return;
            updateStatus('正在加载邮件...', 'loading');
            try {
                const response = await fetch(`${API_BASE_URL}/messages/${emailId}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (!response.ok) {
                    throw new Error('加载邮件失败');
                }
                const email = await response.json();
                if (email) {
                    document.getElementById('detail-subject').textContent = email.subject || '无主题';
                    let senderName = '未知发件人';
                    let senderAddress = '';
                    if (email.from) {
                        senderName = email.from.name || email.from.address || '未知发件人';
                        senderAddress = email.from.address || '';
                    }
                    document.getElementById('sender-name').textContent = senderName;
                    document.getElementById('sender-email').textContent = senderAddress;
                    document.getElementById('email-received').textContent = formatTime(email.createdAt);
                    const senderAvatar = document.getElementById('sender-avatar');
                    if (senderName) {
                        senderAvatar.textContent = senderName.charAt(0).toUpperCase();
                    }
                    let body = email.text || email.html || '无内容';
                    if (email.html) {
                        document.getElementById('email-body').innerHTML = email.html;
                    } else {
                        document.getElementById('email-body').textContent = body;
                    }
                    emailDetail.style.display = 'block';
                    updateStatus('邮件已加载', 'success');
                } else {
                    throw new Error('无法加载邮件');
                }
            } catch (error) {
                updateStatus('加载邮件失败', 'error');
                console.error('查看邮件详情失败:', error);
            }
        }
        
        function copyEmailToClipboard() {
            if (!currentEmail) {
                updateStatus('请先生成邮箱', 'error');
                showError('请先生成邮箱地址');
                return;
            }
            navigator.clipboard.writeText(currentEmail)
                .then(() => {
                    const originalText = copyBtn.innerHTML;
                    copyBtn.innerHTML = '<i class="fas fa-check"></i> 已复制';
                    setTimeout(() => {
                        copyBtn.innerHTML = originalText;
                    }, 2000);
                    updateStatus('邮箱已复制', 'success');
                    showSuccess('邮箱地址已复制到剪贴板');
                })
                .catch(err => {
                    updateStatus('复制失败', 'error');
                    showError('无法复制到剪贴板，请手动复制');
                });
        }
        
        document.addEventListener('DOMContentLoaded', () => {
            generateBtn.addEventListener('click', generateRandomEmail);
            copyBtn.addEventListener('click', copyEmailToClipboard);
            closeDetailBtn.addEventListener('click', () => {
                emailDetail.style.display = 'none';
            });
            
            updateLastRefreshTime();
        });