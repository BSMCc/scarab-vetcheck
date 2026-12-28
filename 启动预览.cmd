@echo off
chcp 65001 >nul
setlocal
set "ROOT=%~dp0"
set "NODE_EXE=C:\Users\BSMC\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
if not exist "%NODE_EXE%" set "NODE_EXE=node"
if not exist "%ROOT%dist\index.html" (
  echo 未找到 dist 构建产物，请先在项目目录执行 pnpm build。
  pause
  exit /b 1
)
echo 正在启动“圣甲虫宠检”本地预览服务（http://127.0.0.1:4173）...
start "圣甲虫宠检预览服务" /min "%NODE_EXE%" "%ROOT%node_modules\vite\bin\vite.js" preview --host 127.0.0.1 --port 4173 --strictPort
ping -n 3 127.0.0.1 >nul
start "" "http://127.0.0.1:4173"
endlocal
