# GitHub 倉庫設置指南

## 📋 您的專案已經準備好推送到 GitHub！

您的本地 Git 倉庫已成功初始化並提交所有更改。現在請按照以下步驟創建 GitHub 遠程倉庫並推送代碼。

---

## 🚀 方法一：使用 GitHub 網頁介面（推薦）

### 步驟 1: 在 GitHub 上創建新倉庫

1. 打開瀏覽器，前往 [GitHub](https://github.com)
2. 登入您的帳號 **alexshaka101**
3. 點擊右上角的 **"+"** 圖示，選擇 **"New repository"**
4. 填寫倉庫資訊：
   - **Repository name**: `Hope-Link1`
   - **Description**: `人道科技重聚平台 - 協助失散兒童與家屬重聚`
   - **Visibility**: 選擇 Public 或 Private
   - **⚠️ 重要**: **不要勾選** "Initialize this repository with a README"
5. 點擊 **"Create repository"** 按鈕

### 步驟 2: 連接本地倉庫到 GitHub

創建完倉庫後，GitHub 會顯示設置說明。請在 PowerShell 中執行以下命令：

```powershell
# 切換到專案目錄
cd "d:\Download\Media\Cursor\Hope Link_test2"

# 添加遠程倉庫
git remote add origin https://github.com/alexshaka101/Hope-Link1.git

# 設置主分支名稱為 main（如果需要）
git branch -M main

# 推送代碼到 GitHub
git push -u origin main
```

### 步驟 3: 輸入 GitHub 認證

推送時，系統會要求您輸入 GitHub 認證：

- **選項 1 - Personal Access Token (推薦)**:
  1. 前往 GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)
  2. 點擊 "Generate new token (classic)"
  3. 選擇 **repo** 權限
  4. 生成 token 並複製
  5. 在推送時使用 token 作為密碼

- **選項 2 - GitHub CLI**:
  ```powershell
  # 如果還沒安裝，可以使用 winget 安裝
  winget install GitHub.cli
  
  # 然後進行身份驗證
  gh auth login
  ```

---

## 🔧 方法二：使用命令行一鍵推送

如果您已經設置好 GitHub 認證，可以直接執行：

```powershell
cd "d:\Download\Media\Cursor\Hope Link_test2"
git remote add origin https://github.com/alexshaka101/Hope-Link1.git
git branch -M main
git push -u origin main
```

---

## ✅ 驗證推送成功

推送完成後，您可以：

1. 訪問 `https://github.com/alexshaka101/Hope-Link1` 查看您的倉庫
2. 確認所有文件都已上傳：
   - index.html
   - script.js
   - styles.css
   - README.md

---

## 📝 本地倉庫狀態

✅ Git 倉庫已初始化  
✅ Git 用戶配置完成  
   - 用戶名: alexshaka101  
   - 郵箱: alexshaka101@gmail.com  
✅ 所有文件已添加並提交  
✅ README.md 已創建  

**提交記錄**:
- Initial commit: HopeLink humanitarian tech platform (3825+ 行代碼)
- Add README documentation

---

## 🆘 常見問題

### Q: 推送時遇到認證錯誤怎麼辦？

**A**: GitHub 已經不再支援密碼認證，您需要使用以下方式之一：

1. **Personal Access Token**: 
   - 在 GitHub.com 上生成 token
   - 使用 token 作為密碼進行推送

2. **SSH Key**:
   ```powershell
   # 生成 SSH key
   ssh-keygen -t ed25519 -C "alexshaka101@gmail.com"
   
   # 添加到 GitHub: Settings → SSH and GPG keys
   ```

3. **GitHub CLI**: 
   ```powershell
   gh auth login
   ```

### Q: 如何更新已推送的代碼？

**A**: 在修改文件後：
```powershell
cd "d:\Download\Media\Cursor\Hope Link_test2"
git add .
git commit -m "更新說明"
git push
```

### Q: 倉庫名稱可以更改嗎？

**A**: 如果需要使用不同的倉庫名稱，修改 remote URL：
```powershell
git remote set-url origin https://github.com/alexshaka101/新的倉庫名.git
```

---

## 🎉 完成後的下一步

1. 在 GitHub 上啟用 GitHub Pages 來展示您的專案
2. 添加 LICENSE 文件
3. 設置 Issues 和 Projects 來管理開發
4. 邀請協作者共同開發

---

**需要幫助？** 如果遇到任何問題，請查看 [GitHub 官方文檔](https://docs.github.com) 或尋求社群支援。

