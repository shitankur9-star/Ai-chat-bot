/**
 * API Automated Test Suite (Day 7 Roadmap Verification)
 * 
 * Tests:
 * 1. Health check endpoint
 * 2. User Registration (JWT generation)
 * 3. User Login (Password verification)
 * 4. Get Current User Profile (Auth middleware)
 * 5. Create Conversation
 * 6. Send Message & Receive AI Response
 * 7. Retrieve Chat History
 * 8. Submit Feedback & Rating
 * 9. Admin Analytics
 */

const { server, app } = require('../server');
const assert = require('assert');

const PORT = 5001; // Test port

const runTests = async () => {
  console.log('\n=============================================');
  console.log('🧪 Starting Chatbot API Automated Test Suite');
  console.log('=============================================\n');

  let testServer;
  try {
    testServer = await new Promise((resolve) => {
      const s = app.listen(PORT, () => resolve(s));
    });

    const baseUrl = `http://localhost:${PORT}/api`;

    const request = async (path, options = {}) => {
      const res = await fetch(`${baseUrl}${path}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {})
        }
      });
      const data = await res.json();
      return { status: res.status, data };
    };

    // Test 1: Health check
    console.log('▶ Test 1: GET /api/health');
    const health = await request('/health');
    assert.strictEqual(health.status, 200, 'Health check failed');
    console.log('  ✔ Health check passed!\n');

    // Test 2: User Registration & Input Validation
    console.log('▶ Test 2: POST /api/auth/register (validation + signup)');
    const badEmailRes = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Bad Email',
        email: 'not-an-email',
        password: 'Password123!'
      })
    });
    assert.strictEqual(badEmailRes.status, 400, 'Expected 400 for invalid email');

    const testUserEmail = `tester_${Date.now()}@example.com`;
    const regRes = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Jane Doe',
        email: testUserEmail,
        password: 'Password123!'
      })
    });
    assert.strictEqual(regRes.status, 201, `Register failed: ${JSON.stringify(regRes.data)}`);
    assert.ok(regRes.data.token, 'Token missing in registration');
    const token = regRes.data.token;
    console.log('  ✔ User registration & validation successful! JWT token issued.\n');

    // Test 3: User Login
    console.log('▶ Test 3: POST /api/auth/login');
    const loginRes = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: testUserEmail,
        password: 'Password123!'
      })
    });
    assert.strictEqual(loginRes.status, 200, 'Login failed');
    assert.strictEqual(loginRes.data.user.email, testUserEmail, 'Email mismatch in login');
    console.log('  ✔ Login successful! Credentials verified.\n');

    // Test 4: Get Profile with Auth Token
    console.log('▶ Test 4: GET /api/auth/me');
    const meRes = await request('/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.strictEqual(meRes.status, 200, 'Get profile failed');
    assert.strictEqual(meRes.data.user.name, 'Jane Doe', 'Profile name mismatch');
    console.log('  ✔ Profile fetched securely with JWT.\n');

    // Test 5: Create Conversation with Category
    console.log('▶ Test 5: POST /api/chat/conversations');
    const convRes = await request('/chat/conversations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: 'Project Roadmap Chat',
        category: 'casual'
      })
    });
    assert.strictEqual(convRes.status, 201, 'Conversation creation failed');
    assert.strictEqual(convRes.data.conversation.category, 'casual', 'Category mismatch');
    const convId = convRes.data.conversation._id;
    console.log(`  ✔ Conversation created with ID: ${convId} (category: ${convRes.data.conversation.category})\n`);

    // Test 6: Send Message & Receive AI Response + Request Cache Check
    console.log('▶ Test 6: POST /api/chat/message (AI Response & Caching)');
    const queryText = 'Hello, what is Next.js and how does it relate to React?';
    const msgRes = await request('/chat/message', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        conversationId: convId,
        content: queryText
      })
    });
    assert.strictEqual(msgRes.status, 200, 'Send message failed');
    assert.ok(msgRes.data.aiMessage, 'AI message missing in response');
    const aiMessageId = msgRes.data.aiMessage._id;

    // Second identical single-turn query in a fresh conversation should hit AI cache
    const cacheConvRes = await request('/chat/conversations', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ title: 'Cache Check Chat', category: 'coding' })
    });
    assert.strictEqual(cacheConvRes.status, 201, 'Cache test conversation creation failed');
    const repeatRes = await request('/chat/message', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        conversationId: cacheConvRes.data.conversation._id,
        content: queryText
      })
    });
    assert.strictEqual(repeatRes.status, 200, 'Repeated message failed');
    console.log(`  ✔ AI response generated (${msgRes.data.aiMessage.content.slice(0, 40)}...)\n`);

    // Test 7: Retrieve History
    console.log('▶ Test 7: GET /api/chat/conversations/:id');
    const historyRes = await request(`/chat/conversations/${convId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.strictEqual(historyRes.status, 200, 'History retrieval failed');
    assert.ok(historyRes.data.messages.length >= 2, 'Message history count insufficient');
    console.log(`  ✔ Chat history retrieved successfully (${historyRes.data.messages.length} messages found).\n`);

    // Test 8: Submit Feedback
    console.log('▶ Test 8: POST /api/feedback');
    const fbRes = await request('/feedback', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        conversationId: convId,
        messageId: aiMessageId,
        rating: 5,
        tag: 'helpful',
        comment: 'Great explanation!'
      })
    });
    assert.strictEqual(fbRes.status, 201, 'Feedback submission failed');
    console.log('  ✔ 5-star feedback submitted and logged.\n');

    // Test 9: Admin Analytics with default admin credentials
    console.log('▶ Test 9: Admin Login & Analytics');
    const adminLogin = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'admin@example.com',
        password: 'admin123'
      })
    });
    assert.strictEqual(adminLogin.status, 200, 'Admin login failed');
    const adminToken = adminLogin.data.token;

    const analyticsRes = await request('/admin/analytics', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.strictEqual(analyticsRes.status, 200, 'Admin analytics failed');
    assert.ok(analyticsRes.data.data.systemStatus.cacheHits >= 1, 'Expected at least 1 cache hit on repeated query');
    console.log('  ✔ Admin analytics overview fetched successfully:', {
      totalUsers: analyticsRes.data.data.totalUsers,
      totalConversations: analyticsRes.data.data.totalConversations,
      totalMessages: analyticsRes.data.data.totalMessages,
      avgRating: analyticsRes.data.data.avgRating,
      cacheHits: analyticsRes.data.data.systemStatus.cacheHits
    });

    console.log('\n=============================================');
    console.log('🎉 ALL 9 AUTOMATED BACKEND TESTS PASSED 100%!');
    console.log('=============================================\n');

  } catch (err) {
    console.error('\x1b[31m❌ Test suite encountered an error:\x1b[0m', err);
    process.exit(1);
  } finally {
    if (testServer) {
      testServer.close();
    }
    process.exit(0);
  }
};

runTests();
