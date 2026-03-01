document.addEventListener('DOMContentLoaded', function() {
    const terminal = document.getElementById('terminal');
    const output = document.getElementById('output');
    const commandInput = document.getElementById('commandInput');
    const initialTyping = document.getElementById('initialTyping');
    const authorBtn = document.getElementById('authorBtn');
    
    // 自定义头像URL - 替换为您自己的图片URL
    const avatarUrl = 'http://q1.qlogo.cn/g?b=qq&nk=2070545068&s=100';
    
    // 初始打字效果
    const initialText = "sudo initialize system --access-level=admin";
    let i = 0;
    
    const typeWriter = () => {
        if (i < initialText.length) {
            initialTyping.textContent += initialText.charAt(i);
            i++;
            setTimeout(typeWriter, Math.random() * 100 + 50);
        } else {
            // 打字完成后添加响应
            setTimeout(() => {
                addResponse("访问权限已授予。欢迎回来，管理员。", "success");
                addResponse("系统时间: " + new Date().toLocaleString(), "info");
                addResponse("上次登录: " + new Date(Date.now() - 86400000).toLocaleString(), "info");
                addResponse("系统状态: 所有服务正常运行", "success");
                addResponse("输入 'help' 查看可用命令", "system");
                addCommandLine();
            }, 500);
        }
    };
    
    // 开始打字效果
    setTimeout(typeWriter, 1000);
    
    // 添加命令输入行
    const addCommandLine = () => {
        const inputLine = document.createElement('div');
        inputLine.className = 'input-line';
        inputLine.innerHTML = `
            <span class="prompt">user@neoterminal:~$</span>
            <input type="text" class="command-input" autofocus>
        `;
        output.appendChild(inputLine);
        
        const newInput = inputLine.querySelector('.command-input');
        newInput.focus();
        
        newInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                const command = this.value.trim();
                if (command) {
                    processCommand(command);
                }
                this.value = '';
            }
        });
        
        // 移除旧的输入行
        if (commandInput.parentNode) {
            commandInput.parentNode.remove();
        }
    };
    
    // 添加命令响应
    const addResponse = (text, type = '') => {
        const response = document.createElement('div');
        response.className = `command-line command-${type}`;
        response.textContent = text;
        output.appendChild(response);
        terminal.scrollTop = terminal.scrollHeight;
    };
    
    // 处理命令
    const processCommand = (command) => {
        // 添加用户输入的命令
        const commandLine = document.createElement('div');
        commandLine.className = 'command-line';
        commandLine.innerHTML = `<span class="prompt">user@neoterminal:~$</span> ${command}`;
        output.appendChild(commandLine);
        
        // 处理命令
        switch (command.toLowerCase()) {
            case 'help':
                addResponse("可用命令:", "system");
                addResponse("help - 显示帮助信息", "info");
                addResponse("clear - 清空终端", "info");
                addResponse("about - 显示系统信息", "info");
                addResponse("scan - 执行网络扫描", "info");
                addResponse("connect [ip] - 连接到远程主机", "info");
                addResponse("bruteforce - 启动暴力破解攻击(演示)", "info");
                addResponse("encrypt [file] - 加密指定文件", "info");
                addResponse("decrypt [file] - 解密指定文件", "info");
                addResponse("ddos [目标] - 对目标启动DDoS攻击模拟", "info");
                addResponse("geoip [ip] - IP地理位置查询", "info");
                addResponse("exit - 关闭终端", "info");
                break;
                
            case 'clear':
                output.innerHTML = '';
                break;
                
            case 'about':
                addResponse("NeoTerminal v3.1.4", "system");
                addResponse("具有加密通道的安全访问终端", "info");
                addResponse("操作系统: NeoLinux 5.4.0-42-generic", "info");
                addResponse("内核: x86_64 Linux 5.4.0-42-generic", "info");
                addResponse("运行时间: " + Math.floor(Math.random() * 100) + " 天", "info");
                addResponse("CPU: Intel Xeon E5-2678 v3 @ 2.50GHz (24核)", "info");
                addResponse("内存: 64GB DDR4 ECC", "info");
                break;
                
            case 'scan':
                simulateNetworkScan();
                break;
                
            case 'bruteforce':
                simulateBruteForce();
                break;
                
            case command.match(/^ddos (.+)$/)?.input:
                const target = command.split(' ')[1];
                simulateDDOS(target);
                break;
                
            case 'exit':
                addResponse("正在关闭终端会话...", "system");
                setTimeout(() => {
                    document.body.innerHTML = '<div class="command-line" style="text-align: center; margin-top: 40vh;">会话已终止</div>';
                    document.body.style.display = 'flex';
                    document.body.style.justifyContent = 'center';
                }, 1000);
                break;
                
            case command.match(/^connect (.+)$/)?.input:
                const ip = command.split(' ')[1];
                simulateConnect(ip);
                break;
                
            case command.match(/^geoip (.+)$/)?.input:
                const geoIp = command.split(' ')[1];
                simulateGeoIP(geoIp);
                break;
                
            case command.match(/^encrypt (.+)$/)?.input:
                const fileToEncrypt = command.split(' ')[1];
                simulateEncrypt(fileToEncrypt);
                break;
                
            case command.match(/^decrypt (.+)$/)?.input:
                const fileToDecrypt = command.split(' ')[1];
                simulateDecrypt(fileToDecrypt);
                break;
                
            default:
                addResponse(`未找到命令: ${command}`, "error");
                addResponse("输入 'help' 查看可用命令", "system");
        }
        
        addCommandLine();
    };
    
    // 模拟网络扫描
    const simulateNetworkScan = () => {
        addResponse("正在启动网络扫描...", "system");
        
        const ips = [
            "192.168.1.1", "192.168.1.2", "192.168.1.5", 
            "192.168.1.10", "192.168.1.15", "192.168.1.20"
        ];
        
        const services = [
            "SSH (22/tcp)", "HTTP (80/tcp)", "HTTPS (443/tcp)", 
            "FTP (21/tcp)", "RDP (3389/tcp)", "MySQL (3306/tcp)"
        ];
        
        const osList = [
            "Linux 3.2-4.9", "Windows 10", "Ubuntu 18.04", 
            "Debian 10", "CentOS 7", "FreeBSD 12"
        ];
        
        let delay = 500;
        
        ips.forEach(ip => {
            setTimeout(() => {
                const randService = services[Math.floor(Math.random() * services.length)];
                const randOS = osList[Math.floor(Math.random() * osList.length)];
                const isUp = Math.random() > 0.3;
                
                if (isUp) {
                    addResponse(`主机: ${ip} (在线) - ${randOS} - 开放端口: ${randService}`, "success");
                } else {
                    addResponse(`主机: ${ip} (离线)`, "error");
                }
            }, delay);
            
            delay += 500 + Math.random() * 1000;
        });
        
        setTimeout(() => {
            addResponse("扫描完成。已扫描6台主机。", "system");
        }, delay);
    };
    
    // 模拟暴力破解
    const simulateBruteForce = () => {
        addResponse("正在初始化暴力破解模块...", "system");
        addResponse("目标: ssh://admin@192.168.1.10", "info");
        addResponse("字典: /usr/share/wordlists/rockyou.txt", "info");
        addResponse("开始攻击...", "system");
        
        const passwords = [
            "password", "123456", "admin", "qwerty", "letmein",
            "password123", "welcome", "monkey", "sunshine", "shadow"
        ];
        
        let attempts = 0;
        const interval = setInterval(() => {
            attempts++;
            const pass = passwords[Math.floor(Math.random() * passwords.length)];
            const delay = Math.random() * 1000 + 500;
            
            setTimeout(() => {
                addResponse(`尝试 ${attempts}: 正在测试 '${pass}'...`, "warning");
                
                if (attempts >= 8 && Math.random() > 0.7) {
                    clearInterval(interval);
                    setTimeout(() => {
                        addResponse("找到有效凭证!", "success");
                        addResponse("用户名: admin", "success");
                        addResponse("密码: shadow", "success");
                        addResponse("已授予对192.168.1.10的访问权限", "success");
                    }, 1000);
                } else if (attempts >= 15) {
                    clearInterval(interval);
                    addResponse("攻击失败。未找到有效凭证。", "error");
                }
            }, delay);
        }, 1000);
    };
    
    // 模拟DDOS攻击
    const simulateDDOS = (target) => {
        if (!target) {
            addResponse("错误: 必须指定目标，例如: ddos example.com", "error");
            return;
        }

        addResponse("正在初始化DDoS攻击模块...", "system");
        addResponse(`目标: ${target}`, "info");
        addResponse("攻击类型: HTTP洪水攻击", "info");
        addResponse("线程数: 500", "info");
        addResponse("开始攻击...", "system");
        
        let packets = 0;
        const interval = setInterval(() => {
            packets += Math.floor(Math.random() * 500) + 100;
            addResponse(`正在向 ${target} 发送数据包... 总计 ${packets}`, "warning");
            
            if (packets >= 5000) {
                clearInterval(interval);
                addResponse("攻击完成。", "system");
                addResponse(`目标 ${target} 已成功中断。`, "success");
            }
        }, 500);
    };
    
    // 模拟连接
    const simulateConnect = (ip) => {
        addResponse(`正在尝试连接到 ${ip}...`, "system");
        
        setTimeout(() => {
            if (Math.random() > 0.3) {
                addResponse(`已连接到 ${ip}`, "success");
                addResponse("Linux 4.15.0-112-generic #113-Ubuntu", "info");
                addResponse("欢迎使用 Ubuntu 18.04.5 LTS", "info");
                addResponse("上次登录: 2021年9月15日 09:32:45 来自192.168.1.100", "info");
            } else {
                addResponse(`连接到 ${ip} 失败: 连接超时`, "error");
            }
        }, 2000);
    };
    
    // 模拟GeoIP查询
    const simulateGeoIP = (ip) => {
        addResponse(`正在查询 ${ip} 的地理位置...`, "system");
        
        const locations = [
            "美国纽约",
            "英国伦敦",
            "日本东京",
            "德国柏林",
            "俄罗斯莫斯科",
            "中国北京",
            "澳大利亚悉尼"
        ];
        
        const isp = [
            "Comcast Cable", "AT&T", "Verizon", 
            "Deutsche Telekom", "中国电信", "NTT Communications"
        ];
        
        setTimeout(() => {
            addResponse(`IP: ${ip}`, "info");
            addResponse(`位置: ${locations[Math.floor(Math.random() * locations.length)]}`, "info");
            addResponse(`ISP: ${isp[Math.floor(Math.random() * isp.length)]}`, "info");
            addResponse(`ASN: AS${Math.floor(Math.random() * 20000) + 1000}`, "info");
        }, 1500);
    };
    
    // 模拟加密
    const simulateEncrypt = (file) => {
        addResponse(`正在为 ${file} 初始化AES-256加密...`, "system");
        
        setTimeout(() => {
            addResponse("正在生成加密密钥...", "info");
            setTimeout(() => {
                addResponse("密钥已生成: 7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069", "info");
                setTimeout(() => {
                    addResponse(`正在加密 ${file}...`, "info");
                    setTimeout(() => {
                        addResponse("加密完成。", "success");
                        addResponse(`原始文件: ${file} (已删除)`, "info");
                        addResponse(`加密文件: ${file}.enc`, "success");
                    }, 1000);
                }, 800);
            }, 800);
        }, 500);
    };
    
    // 模拟解密
    const simulateDecrypt = (file) => {
        addResponse(`正在为 ${file} 初始化AES-256解密...`, "system");
        
        setTimeout(() => {
            addResponse("正在验证加密密钥...", "info");
            setTimeout(() => {
                addResponse("密钥已验证。", "info");
                setTimeout(() => {
                    addResponse(`正在解密 ${file}...`, "info");
                    setTimeout(() => {
                        addResponse("解密完成。", "success");
                        addResponse(`加密文件: ${file} (已删除)`, "info");
                        addResponse(`解密文件: ${file.replace('.enc', '')}`, "success");
                    }, 1000);
                }, 800);
            }, 800);
        }, 500);
    };
    
    // 作者按钮点击事件
    authorBtn.addEventListener('click', function() {
        // 创建新窗口内容
        document.body.innerHTML = `
            <div class="author-window">
                <div class="author-content">
                    <img src="${avatarUrl}" alt="瞬光" class="author-avatar" onerror="this.src='data:image/svg+xml;charset=UTF-8,<svg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 100 100\'><rect width=\'100\' height=\'100\' fill=\'%230f0\'/><text x=\'50\' y=\'60\' font-size=\'50\' text-anchor=\'middle\' fill=\'%23000\'>瞬</text></svg>'">
                    <h2 class="author-name">瞬光</h2>
                    <p class="author-desc">黑客终端模拟器开发者</p>
                    <button id="douyinBtn" class="btn">作者抖音</button>
                    <button id="backBtn" class="btn">返回终端</button>
                </div>
            </div>
        `;
        
        // 抖音按钮事件
        document.getElementById('douyinBtn').addEventListener('click', function() {
            window.open('https://m.douyin.com/share/user/MS4wLjABAAAAKhm0m-W2FXRAuEjUDw_IvfX8qdphylkxKkTjZLIufxU', '_blank');
        });
        
        // 返回按钮事件
        document.getElementById('backBtn').addEventListener('click', function() {
            location.reload();
        });
    });
    
    // 添加Matrix雨效果
    const addMatrixRain = () => {
        const canvas = document.createElement('canvas');
        canvas.className = 'matrix-rain';
        document.body.appendChild(canvas);
        
        const ctx = canvas.getContext('2d');
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        
        const katakana = 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン';
        const latin = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const nums = '0123456789';
        
        const alphabet = katakana + latin + nums;
        
        const fontSize = 16;
        const columns = canvas.width / fontSize;
        
        const rainDrops = [];
        
        for (let x = 0; x < columns; x++) {
            rainDrops[x] = 1;
        }
        
        const draw = () => {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            ctx.fillStyle = '#0f0';
            ctx.font = fontSize + 'px monospace';
            
            for (let i = 0; i < rainDrops.length; i++) {
                const text = alphabet.charAt(Math.floor(Math.random() * alphabet.length));
                ctx.fillText(text, i * fontSize, rainDrops[i] * fontSize);
                
                if (rainDrops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                    rainDrops[i] = 0;
                }
                rainDrops[i]++;
            }
        };
        
        setInterval(draw, 30);
    };
    
    // 启动Matrix雨效果
    addMatrixRain();
    
    // 窗口大小调整时重新设置canvas大小
    window.addEventListener('resize', function() {
        const canvas = document.querySelector('.matrix-rain');
        if (canvas) {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
    });
    
    // 终端窗口控制按钮效果
    document.querySelector('.control.minimize').addEventListener('click', function() {
        terminal.style.display = 'none';
        setTimeout(() => {
            terminal.style.display = 'flex';
        }, 1000);
    });
    
    document.querySelector('.control.maximize').addEventListener('click', function() {
        terminal.classList.toggle('maximized');
    });
    
    document.querySelector('.control.close').addEventListener('click', function() {
        document.body.innerHTML = '<div class="command-line" style="text-align: center; margin-top: 40vh;">连接已关闭</div>';
        document.body.style.display = 'flex';
        document.body.style.justifyContent = 'center';
    });
});