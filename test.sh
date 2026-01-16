#!/bin/bash

echo "=== 测试记事本应用 ==="
echo

# 测试后端API
echo "1. 测试后端API..."
BACKEND_URL="http://localhost:8080/api/v1"

# 创建用户
echo "创建测试用户..."
REGISTER_RESPONSE=$(curl -s -X POST $BACKEND_URL/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser2","email":"test2@example.com","password":"password123"}')

TOKEN=$(echo $REGISTER_RESPONSE | grep -o '"token":"[^"]*' | cut -d'"' -f4)
echo "Token: $TOKEN"

# 创建笔记
echo "创建测试笔记..."
curl -s -X POST $BACKEND_URL/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title":"测试笔记","content":"这是测试内容"}' > /dev/null

echo "后端测试完成！"
echo

# 测试前端
echo "2. 前端应用已启动在: http://localhost:3000"
echo "请访问以下URL测试："
echo "- 注册页面: http://localhost:3000/register"
echo "- 登录页面: http://localhost:3000/login"
echo "- 仪表板: http://localhost:3000/dashboard (需要先登录)"
echo
echo "测试账号："
echo "- 邮箱: test@example.com"
echo "- 密码: password123"
echo
echo "=== 测试完成 ==="