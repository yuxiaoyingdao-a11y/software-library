// 确保DOM完全加载后执行
document.addEventListener('DOMContentLoaded', function() {
    // Supabase配置
    const SUPABASE_URL = 'https://abegndxarrdpakmdhest.supabase.co';
    const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiZWduZHhhcnJkcGFrbWRoZXN0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUyMDQzNDIsImV4cCI6MjA3MDc4MDM0Mn0.f84mLUAgDdKEGKoxqBPC7mllDeB9aj_uPrDMH6ntEO4';
    
    // 创建Supabase客户端
    let supabase;
    try {
        supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
        console.log('Supabase客户端已初始化');
    } catch (error) {
        console.error('Supabase初始化失败:', error);
        showNotification('Supabase初始化失败: ' + error.message, false);
    }
    
    // ======================
    // DOM元素
    // ======================
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const clearUsernameBtn = document.getElementById('clear-username');
    const togglePasswordBtn = document.getElementById('toggle-password');
    const rememberCheckbox = document.getElementById('remember');
    const loginBtn = document.getElementById('login-btn');
    const notification = document.getElementById('notification');
    
    // ======================
    // 交互功能
    // ======================
    
    // 清除用户名
    clearUsernameBtn.addEventListener('click', function() {
        usernameInput.value = '';
        usernameInput.focus();
    });
    
    // 显示/隐藏密码
    let passwordVisible = false;
    togglePasswordBtn.addEventListener('click', function() {
        passwordVisible = !passwordVisible;
        passwordInput.type = passwordVisible ? 'text' : 'password';
        togglePasswordBtn.textContent = passwordVisible ? '🙈' : '👁';
    });
    
    // 登录功能
    loginBtn.addEventListener('click', async function() {
        const username = usernameInput.value.trim();
        const password = passwordInput.value;
        
        if (!username) {
            showNotification('请输入用户名', false);
            usernameInput.focus();
            return;
        }
        
        if (!password) {
            showNotification('请输入密码', false);
            passwordInput.focus();
            return;
        }
        
        try {
            // 显示加载状态
            loginBtn.innerHTML = '<span class="loader"></span> 登录中...';
            loginBtn.disabled = true;
            
            if (supabase) {
                const { data, error } = await supabase.auth.signInWithPassword({
                    email: username,
                    password: password
                });
                
                if (error) {
                    if (error.message.includes('Invalid login credentials')) {
                        throw new Error('邮箱或密码错误');
                    } else {
                        throw new Error(error.message);
                    }
                }
                
                showNotification('登录成功！', true);
                
                // 跳转页面功能--可以后期添加
                setTimeout(function() {
                    showNotification(`欢迎回来，${data.user.email}！`, true);
                    window.location.href = '#';
                    // 重置登录按钮状态
                    resetLoginButton();
                }, 1000);
            } else {
                // 模拟登录（当Supabase未配置时）
                await new Promise(resolve => setTimeout(resolve, 1500));
                
                // 模拟登录成功
                showNotification('模拟登录成功！', true);
                
                setTimeout(function() {
                    showNotification(`欢迎回来，${username}！`, true);
                    resetLoginButton();
                }, 1000);
            }
            
        } catch (error) {
            showNotification(`登录失败: ${error.message}`, false);
            console.error('登录错误:', error);
            resetLoginButton();
        }
    });
    
    // 重置登录按钮
    function resetLoginButton() {
        loginBtn.innerHTML = '登录';
        loginBtn.disabled = false;
    }
    
    // ======================
    // 辅助功能
    // ======================
    
    // 显示通知
    function showNotification(message, isSuccess) {
        notification.textContent = message;
        notification.className = 'notification';
        notification.classList.add('show');
        notification.classList.add(isSuccess ? 'success' : 'error');
        
        setTimeout(function() {
            notification.classList.remove('show');
        }, 3000);
    }
    
    // 记住用户名功能
    rememberCheckbox.addEventListener('change', function() {
        if (rememberCheckbox.checked) {
            localStorage.setItem('rememberedUsername', usernameInput.value);
        } else {
            localStorage.removeItem('rememberedUsername');
        }
    });
    
    // 检查本地存储中是否有记住的用户名
    const savedUsername = localStorage.getItem('rememberedUsername');
    if (savedUsername) {
        usernameInput.value = savedUsername;
        rememberCheckbox.checked = true;
    }
    
    // 添加键盘事件支持
    document.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            loginBtn.click();
        }
    });
    
    // 初始状态检查
    if (!supabase) {
        showNotification('未配置Supabase，使用模拟登录功能', false);
    }
});