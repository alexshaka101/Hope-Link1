# HopeLink GitHub 推送腳本
# 
# 使用方法：
# 1. 首先在 GitHub 上創建倉庫 "Hope-Link1"
# 2. 然後在 PowerShell 中執行此腳本

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  HopeLink 專案 GitHub 推送工具" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# 檢查是否已經添加 remote
$remoteExists = git remote get-url origin 2>&1

if ($LASTEXITCODE -ne 0) {
    Write-Host "正在添加遠程倉庫..." -ForegroundColor Yellow
    git remote add origin https://github.com/alexshaka101/Hope-Link1.git
    Write-Host "✓ 遠程倉庫已添加" -ForegroundColor Green
} else {
    Write-Host "遠程倉庫已存在：$remoteExists" -ForegroundColor Green
}

Write-Host ""
Write-Host "正在設置主分支為 main..." -ForegroundColor Yellow
git branch -M main

Write-Host ""
Write-Host "準備推送到 GitHub..." -ForegroundColor Yellow
Write-Host ""
Write-Host "⚠️  注意事項：" -ForegroundColor Red
Write-Host "   1. 請確保您已在 GitHub 上創建了 'Hope-Link1' 倉庫" -ForegroundColor White
Write-Host "   2. 推送時需要輸入 GitHub 認證" -ForegroundColor White
Write-Host "   3. 建議使用 Personal Access Token 作為密碼" -ForegroundColor White
Write-Host ""

$confirm = Read-Host "是否繼續推送？(Y/N)"

if ($confirm -eq 'Y' -or $confirm -eq 'y') {
    Write-Host ""
    Write-Host "開始推送..." -ForegroundColor Yellow
    git push -u origin main
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "================================================" -ForegroundColor Green
        Write-Host "  ✓ 推送成功！" -ForegroundColor Green
        Write-Host "================================================" -ForegroundColor Green
        Write-Host ""
        Write-Host "您的專案已成功上傳到：" -ForegroundColor White
        Write-Host "https://github.com/alexshaka101/Hope-Link1" -ForegroundColor Cyan
        Write-Host ""
    } else {
        Write-Host ""
        Write-Host "================================================" -ForegroundColor Red
        Write-Host "  ✗ 推送失敗" -ForegroundColor Red
        Write-Host "================================================" -ForegroundColor Red
        Write-Host ""
        Write-Host "可能的原因：" -ForegroundColor Yellow
        Write-Host "1. GitHub 倉庫尚未創建" -ForegroundColor White
        Write-Host "2. 認證失敗（需要使用 Personal Access Token）" -ForegroundColor White
        Write-Host "3. 網路連線問題" -ForegroundColor White
        Write-Host ""
        Write-Host "請查看 GITHUB_SETUP.md 文件獲取詳細說明" -ForegroundColor Cyan
    }
} else {
    Write-Host ""
    Write-Host "已取消推送操作" -ForegroundColor Yellow
    Write-Host "稍後可以手動執行以下命令：" -ForegroundColor White
    Write-Host "  git push -u origin main" -ForegroundColor Cyan
}

Write-Host ""
Write-Host "按任意鍵關閉..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

