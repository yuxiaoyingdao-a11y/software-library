const keywordInput = document.getElementById('keyword');
const searchBtn = document.getElementById('searchBtn');
const loading = document.getElementById('loading');
const noResult = document.getElementById('noResult');
const resultTitle = document.getElementById('resultTitle');
const stickerList = document.getElementById('stickerList');

// WebCat环境专用复制函数（基础DOM操作，稳定性优先）
function copyToClipboard(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'absolute';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);

    try {
        textarea.focus();
        textarea.select();
        const success = document.execCommand('copy');
        return success ? Promise.resolve() : Promise.reject(new Error('复制命令执行失败'));
    } catch (err) {
        return Promise.reject(err);
    } finally {
        setTimeout(() => document.body.removeChild(textarea), 100);
    }
}

// 搜索逻辑
searchBtn.addEventListener('click', async () => {
    const keyword = keywordInput.value.trim();
    if (!keyword) {
        alert('请输入搜索关键词');
        return;
    }

    loading.style.display = 'block';
    noResult.style.display = 'none';
    resultTitle.style.display = 'none';
    stickerList.innerHTML = '';

    try {
        const encodedKeyword = encodeURIComponent(keyword);
        const apiUrl = `https://api.jkyai.top/API/wxbqss.php?count=10&msg=${encodedKeyword}`;
        
        const response = await fetch(apiUrl);
        const data = await response.json();

        // 提取有效图片链接
        const stickerLinks = [];
        if (data.code === 200) {
            const tempArr = Array.isArray(data.data) ? data.data : [data.data];
            tempArr.forEach(item => {
                const link = typeof item === 'string' ? item : (item?.img || '');
                if (link && link.startsWith('http')) {
                    stickerLinks.push(link);
                }
            });
        }

        if (stickerLinks.length > 0) {
            resultTitle.textContent = `找到 ${stickerLinks.length} 个「${keyword}」相关表情包`;
            resultTitle.style.display = 'block';

            stickerLinks.forEach(link => {
                const item = document.createElement('div');
                item.className = 'sticker-item';
                item.innerHTML = `
                    <img src="${link}" class="sticker-img" alt="表情包" onerror="this.alt='图片加载失败'">
                    <button class="copy-btn" data-link="${link}">复制链接</button>
                `;
                stickerList.appendChild(item);
            });

            // 绑定复制按钮（WebCat兼容）
            document.querySelectorAll('.copy-btn').forEach(btn => {
                btn.onclick = function() {
                    const link = this.dataset.link;
                    copyToClipboard(link)
                        .then(() => alert('复制成功！')) // 成功只提示文字，不显示链接
                        .catch(() => alert('复制失败，请手动复制：\n' + link)); // 失败才显示链接
                };
            });
        } else {
            noResult.style.display = 'block';
        }
    } catch (error) {
        alert('搜索失败，请检查网络或稍后重试');
        noResult.style.display = 'block';
    } finally {
        loading.style.display = 'none';
    }
});

// 回车键触发搜索
keywordInput.onkeydown = function(e) {
    if (e.key === 'Enter') searchBtn.click();
};