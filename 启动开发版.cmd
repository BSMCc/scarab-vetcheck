@echo off
chcp 65001 >nul
setlocal
set "ROOT=%~dp0"
set "NODE_EXE=C:\Users\BSMC\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
if not exist "%NODE_EXE%" set "NODE_EXE=node"
echo 正在启动“圣甲虫宠检”开发服务（http://127.0.0.1:5173）...
start "圣甲虫宠检开发服务" /min "%NODE_EXE%" "%ROOT%node_modules\vite\bin\vite.js" --host 127.0.0.1 --port 5173
ping -n 3 127.0.0.1 >nul
start "" "http://127.0.0.1:5173"
endlocal
