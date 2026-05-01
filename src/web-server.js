// Web Panel Server - Express + Socket.io
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const { styles, asciiArt, log } = require('./terminal-styles');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const PORT = process.env.PORT || 3000;

// Bot status global
let botStatus = {
  online: false,
  servers: 0,
  users: 0,
  commands: 0,
  uptime: 0,
  ping: 0,
  memoryUsage: 0,
  platform: process.platform,
  nodeVersion: process.version,
  botTag: 'Kostin',
  avatarUrl: '',
  startTime: null,
  commandsList: [],
};

// Command logs - lưu lịch sử lệnh
const commandLogs = [];
const MAX_LOGS = 100;
const consoleLogs = [];
const MAX_CONSOLE_LOGS = 200;

function addConsoleLog(text, type = 'info') {
  const entry = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    text,
    type,
    time: new Date().toISOString(),
  };
  consoleLogs.unshift(entry);
  if (consoleLogs.length > MAX_CONSOLE_LOGS) consoleLogs.pop();
  io.emit('consoleLog', entry);
  return entry;
}

// Add command log
function addCommandLog(data) {
  const log = {
    id: Date.now(),
    command: data.command,
    user: data.user,
    guild: data.guild,
    time: new Date().toISOString(),
    success: data.success,
  };
  commandLogs.unshift(log);
  if (commandLogs.length > MAX_LOGS) commandLogs.pop();
  io.emit('commandLog', log);
}

function getTotalUsers(client) {
  if (!client || !client.guilds?.cache) return 0;
  let total = 0;
  client.guilds.cache.forEach((guild) => {
    total += guild.memberCount || 0;
  });
  return total;
}

function collectRealtimeStats(client) {
  if (!client) return {};

  const uptimeMs = client.uptime || (botStatus.startTime ? Date.now() - botStatus.startTime : 0);
  return {
    online: !!client.isReady?.(),
    servers: client.guilds?.cache?.size || 0,
    users: getTotalUsers(client),
    commands: client.commands?.size || 0,
    uptime: Math.floor(uptimeMs / 1000),
    ping: client.ws?.ping || 0,
    memoryUsage: Math.round((process.memoryUsage().heapUsed / 1024 / 1024) * 10) / 10,
    platform: process.platform,
    nodeVersion: process.version,
    botTag: client.user?.tag || client.user?.username || botStatus.botTag,
    avatarUrl: client.user?.displayAvatarURL?.({ extension: 'png', size: 256 }) || '',
  };
}

// Serve static files
app.use(express.static(path.join(__dirname, '..', 'public')));

// API endpoints
app.get('/api/status', (req, res) => {
  if (botClient) {
    botStatus = { ...botStatus, ...collectRealtimeStats(botClient) };
  }
  res.json(botStatus);
});

app.get('/api/commands', (req, res) => {
  res.json({ commands: botStatus.commandsList });
});

app.get('/api/logs', (req, res) => {
  res.json({ logs: commandLogs });
});

async function getGuildChannelsPayload() {
  if (!botClient) return [];
  const guilds = Array.from(botClient.guilds.cache.values());
  const payload = [];

  for (const guild of guilds) {
    let channels = [];
    try {
      const fetched = await guild.channels.fetch();
      channels = Array.from(fetched.values())
        .filter((channel) => !!channel && typeof channel.isTextBased === 'function' && channel.isTextBased())
        .map((channel) => ({
          id: channel.id,
          name: channel.name || `channel-${channel.id}`,
          type: String(channel.type),
        }))
        .sort((a, b) => a.name.localeCompare(b.name));
    } catch (error) {
      addConsoleLog(`Không thể tải channels của guild ${guild.id}: ${error.message}`, 'error');
    }

    payload.push({
      id: guild.id,
      name: guild.name,
      channels,
    });
  }

  return payload;
}

app.get('/api/console-logs', (req, res) => {
  res.json({ logs: consoleLogs });
});

app.get('/api/guilds-channels', async (req, res) => {
  if (!botClient) return res.json({ success: false, message: 'Bot not ready!', guilds: [] });
  try {
    const guilds = await getGuildChannelsPayload();
    return res.json({ success: true, guilds });
  } catch (error) {
    return res.json({
      success: false,
      message: error?.message || 'Không thể tải danh sách guild/channels',
      guilds: [],
    });
  }
});

async function sendDmToUser(userId, message) {
  const user = await botClient.users.fetch(userId);
  await user.send(message);
  return user;
}

async function sendMessageToChannel(channelId, message) {
  const channel = await botClient.channels.fetch(channelId);
  if (!channel || !channel.isTextBased()) {
    throw new Error('Channel không hợp lệ hoặc không hỗ trợ gửi text');
  }
  await channel.send(message);
  return channel;
}

async function handleConsoleCommand(rawInput) {
  const input = String(rawInput || '').trim();
  if (!input) {
    return { success: false, message: 'Vui lòng nhập lệnh console' };
  }

  const [command, ...args] = input.split(' ');
  const normalized = command.toLowerCase();

  if (normalized === 'help') {
    return {
      success: true,
      message: 'Lệnh hỗ trợ: help, status, guilds, dm <userId> <message>, say <channelId> <message>',
    };
  }

  if (normalized === 'status') {
    return {
      success: true,
      message: `Online=${botStatus.online} | Servers=${botStatus.servers} | Users=${botStatus.users} | Ping=${botStatus.ping}ms`,
    };
  }

  if (normalized === 'guilds') {
    const guildText = botClient.guilds.cache
      .map((guild) => `${guild.name} (${guild.id})`)
      .slice(0, 10)
      .join(' | ');
    return { success: true, message: guildText || 'Không có guild nào' };
  }

  if (normalized === 'dm') {
    const userId = args[0];
    const message = args.slice(1).join(' ').trim();
    if (!userId || !message) {
      return { success: false, message: 'Cú pháp: dm <userId> <message>' };
    }
    const user = await sendDmToUser(userId, message);
    return { success: true, message: `Đã gửi DM tới ${user.tag || user.username} (${user.id})` };
  }

  if (normalized === 'say') {
    const channelId = args[0];
    const message = args.slice(1).join(' ').trim();
    if (!channelId || !message) {
      return { success: false, message: 'Cú pháp: say <channelId> <message>' };
    }
    const channel = await sendMessageToChannel(channelId, message);
    return { success: true, message: `Đã gửi tin nhắn tới channel ${channel.id}` };
  }

  return { success: false, message: `Lệnh không hợp lệ: ${normalized}. Gõ help để xem lệnh.` };
}

// Execute command via web console
app.post('/api/console/execute', express.json(), async (req, res) => {
  const { input } = req.body;

  if (!botClient) {
    res.json({ success: false, message: 'Bot not ready!' });
    return;
  }

  try {
    addConsoleLog(`> ${input}`, 'input');
    const result = await handleConsoleCommand(input);
    addConsoleLog(result.message, result.success ? 'success' : 'error');
    res.json(result);
  } catch (error) {
    const message = error?.message || 'Lỗi khi thực thi lệnh console';
    addConsoleLog(message, 'error');
    res.json({ success: false, message });
  }
});

app.post('/api/message/user', express.json(), async (req, res) => {
  const { userId, message } = req.body;
  if (!botClient) return res.json({ success: false, message: 'Bot not ready!' });
  if (!userId || !message) return res.json({ success: false, message: 'Thiếu userId hoặc message' });

  try {
    const user = await sendDmToUser(String(userId).trim(), String(message).trim());
    addConsoleLog(`Đã gửi DM tới ${user.tag || user.username} (${user.id})`, 'success');
    return res.json({ success: true, message: `Đã gửi DM tới ${user.tag || user.username}` });
  } catch (error) {
    const err = error?.message || 'Gửi DM thất bại';
    addConsoleLog(err, 'error');
    return res.json({ success: false, message: err });
  }
});

app.post('/api/message/channel', express.json(), async (req, res) => {
  const { channelId, message } = req.body;
  if (!botClient) return res.json({ success: false, message: 'Bot not ready!' });
  if (!channelId || !message) return res.json({ success: false, message: 'Thiếu channelId hoặc message' });

  try {
    const channel = await sendMessageToChannel(String(channelId).trim(), String(message).trim());
    addConsoleLog(`Đã gửi tin nhắn vào channel ${channel.id}`, 'success');
    return res.json({ success: true, message: `Đã gửi tin nhắn vào channel ${channel.id}` });
  } catch (error) {
    const err = error?.message || 'Gửi tin nhắn channel thất bại';
    addConsoleLog(err, 'error');
    return res.json({ success: false, message: err });
  }
});

// Socket.io connection
io.on('connection', (socket) => {
  log.info('Web client connected');
  socket.emit('botStatus', botStatus);
  socket.emit('consoleHistory', consoleLogs);
  
  socket.on('disconnect', () => {
    log.info('Web client disconnected');
  });
});

// Update bot status from main bot
function updateBotStatus(data) {
  botStatus = { ...botStatus, ...data };
  io.emit('botStatus', botStatus);
}

let metricsInterval = null;

// Start web server
function startWebServer(botClientRef) {
  // Store bot client reference for command execution
  botClient = botClientRef;
  
  botStatus.online = true;
  botStatus.startTime = Date.now();
  if (botClientRef) {
    botStatus = { ...botStatus, ...collectRealtimeStats(botClientRef) };
    // Tạo commandsList với category
    const commandsList = [];
    const keys = Array.from(botClientRef.commands.keys());
    const values = Array.from(botClientRef.commands.values());
    for (let i = 0; i < keys.length; i++) {
      const name = keys[i];
      const cmd = values[i];
      const cat = cmd.category || 'general';
      commandsList.push({
        name: name,
        category: cat,
        description: cmd.data?.description || 'Không có mô tả',
      });
    }
    botStatus.commandsList = commandsList;
  }

  if (metricsInterval) clearInterval(metricsInterval);
  metricsInterval = setInterval(() => {
    if (!botClient) return;
    botStatus = { ...botStatus, ...collectRealtimeStats(botClient) };
    io.emit('botStatus', botStatus);
  }, 5000);
  
  server.listen(PORT, () => {
    log.success(`Web Panel: http://localhost:${PORT}`);
    log.info(`Socket.io ready`);
  });
  
  return io;
}

// Bot client reference for executing commands
let botClient = null;

function executeCommand(commandName, args, user) {
  if (!botClient) return { success: false, message: 'Bot not ready' };
  
  const command = botClient.commands.get(commandName);
  if (!command) {
    return { success: false, message: `Command /${commandName} not found` };
  }
  
  // Create mock interaction
  // This is simplified - real implementation needs proper interaction object
  return { success: true, message: `Executing /${commandName}` };
}

module.exports = { startWebServer, updateBotStatus, addCommandLog, io, executeCommand };
