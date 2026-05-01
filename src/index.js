// filepath: src/index.js
const { Client, GatewayIntentBits, Collection, Events } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Import terminal styles
const terminal = require('./terminal-styles');
const { styles, asciiArt, log } = terminal;

// ═══════════════════════════════════════════════════════════════
// 🤖 CLIENT SETUP
// ═══════════════════════════════════════════════════════════════

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  presence: {
    activities: [{
      name: '🎮 Chơi game',
      type: 0,
    }],
    status: 'online',
  },
});

client.commands = new Collection();

let startTime = Date.now();

// ═════════════════════════════════════════════════════════════
// 📂 LOAD COMMANDS
// ═════════════════════════════════════════════════════════════

function loadCommands() {
  const commandsPath = path.join(__dirname, 'commands');
  let count = 0;
  const categories = {};
  
  // Recursive load from folders
  function loadFromDirectory(dirPath, category = '') {
    const items = fs.readdirSync(dirPath);
    
    for (const item of items) {
      const itemPath = path.join(dirPath, item);
      const stat = fs.statSync(itemPath);
      
      if (stat.isDirectory()) {
        loadFromDirectory(itemPath, item);
      } else if (item.endsWith('.js')) {
        const command = require(itemPath);
        
        if ('data' in command && 'execute' in command) {
          if (category) {
            command.category = category;
            if (!categories[category]) categories[category] = [];
            categories[category].push(command.data.name);
          }
          client.commands.set(command.data.name, command);
          log.cmd(`/${command.data.name}${category ? ` ${styles.gray}[${category}]${styles.reset}` : ''}`);
          count++;
        } else {
          log.warn(`Command ${item} missing "data" or "execute"`);
        }
      }
    }
  }
  
  log.gradientTitle('ĐANG TẢI LỆNH');
  log.info(`${styles.gray}Từ:${styles.reset} ${commandsPath}`);
  log.line();
  loadFromDirectory(commandsPath);
  log.line();
  log.success(`Đã tải ${count} lệnh`);
  
  // Show categories summary
  const categoryCount = Object.keys(categories).length;
  if (categoryCount > 0) {
    log.info(`${categoryCount} danh mục: ${Object.keys(categories).join(', ')}`);
  }
  
  return count;
}

// ═════════════════════════════════════════════════════════════
// ⚡ INTERACTION HANDLER
// ═════════════════════════════════════════════════════════════

client.on(Events.InteractionCreate, async (interaction) => {
  // Handle button interactions
  if (interaction.isButton()) {
    const customId = interaction.customId;
    
    for (const [name, command] of client.commands) {
      if (command.handleButton) {
        const result = await command.handleButton(interaction, customId);
        if (result) {
          await interaction.update(result);
          return;
        }
      }
    }
    return;
  }

  // Handle select menu interactions
  if (interaction.isStringSelectMenu()) {
    const customId = interaction.customId;
    
    for (const [name, command] of client.commands) {
      if (command.handleSelectMenu) {
        const result = await command.handleSelectMenu(interaction);
        if (result) {
          await interaction.update(result);
          return;
        }
      }
    }
    return;
  }

  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);

  if (!command) {
    log.error(`Không tìm thấy lệnh: ${interaction.commandName}`);
    return;
  }

try {
    await command.execute(interaction);
    // Log command to web panel
    addCommandLog({
      command: '/' + interaction.commandName,
      user: interaction.user.username,
      guild: interaction.guild?.name || 'DM',
      success: true,
    });
  } catch (error) {
    addCommandLog({
      command: '/' + interaction.commandName,
      user: interaction.user.username,
      guild: interaction.guild?.name || 'DM',
      success: false,
    });
    log.error(`Lỗi thực thi: ${error.message}`);
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ content: '❌ Có lỗi xảy ra khi thực thi lệnh!', flags: 64 });
    } else {
      await interaction.reply({ content: '❌ Có lỗi xảy ra khi thực thi lệnh!', flags: 64 });
    }
  }
});

// ═════════════════════════════════════════════════════════════════════
// 🎯 BOT READY
// ═════════════════════════════════════════════════════════════

// Biến toàn cục lưu interval của loading animation  
let globalConnectStop = null;
// Export ra bên ngoài để có thể gán được
globalThis.connectStopRef = (fn) => { globalConnectStop = fn; };

client.on(Events.ClientReady, (c) => {
  // Dừng loading animation nếu đang chạy
  if (globalConnectStop) {
    globalConnectStop();
    globalConnectStop = null;
  }
  
  const uptime = Date.now() - startTime;
  const seconds = Math.floor(uptime / 1000);
  
  log.line();
  log.gradientTitle('🤖 BOT ĐÃ SẴN SÀNG');
  log.info(`${styles.gray}Đăng nhập:${styles.reset} ${styles.bright}${styles.green}${c.user.username}${styles.reset}`);
  log.info(`${styles.gray}ID Bot:${styles.reset} ${c.user.id}`);
  log.info(`${styles.gray}Server:${styles.reset} ${styles.cyan}${c.guilds.cache.size}${styles.reset}`);
  log.info(`${styles.gray}Lệnh:${styles.reset} ${styles.magenta}${client.commands.size}${styles.reset}`);
  log.line();
  
// Simple info - gọn gàng
  log.box('BOT INFO', [
    `Status: ${styles.green}Online${styles.reset}`,
    `Uptime: ${seconds}s`,
    `Servers: ${c.guilds.cache.size}`,
    `Commands: ${client.commands.size}`,
  ]);
  
log.success('Bot ready!');
  
  // Start web server
  startWebServer(client);
  
  log.line();
});

process.on('unhandledRejection', (reason, promise) => {
  console.error(`${styles.red}❌ Lỗi không xử lý:${styles.reset}`, reason);
});

process.on('uncaughtException', (error) => {
  console.error(`${styles.red}❌ Lỗi nghiêm trọng:${styles.reset}`, error);
  process.exit(1);
});

// ═════════════════════════════════════════════════════════════════════
// 🚀 START BOT
// ═════════════════════════════════════════════════════════════

// Import web server
const { startWebServer, addCommandLog } = require('./web-server');

// Show ASCII art logo
console.log(asciiArt.logo);
log.line();

// Version info với gradient
log.section('KOSTIN BOT RUNTIME');
log.kv('Version', `${styles.cyan}Kostin${styles.reset}`);

// Connect to MongoDB (async)
(async () => {
  const { connectDB } = require('./database');
  const dbConnected = await connectDB();
  if (dbConnected) {
    log.success(`Database đã kết nối ${styles.green}✓${styles.reset}`);
  } else {
    log.warn(`Kết nối database thất bại - một số tính năng có thể không hoạt động`);
  }
})();
log.kv('Node.js', `${styles.green}${process.version}${styles.reset}`);
log.kv('Platform', `${styles.yellow}${process.platform}${styles.reset}`);
log.line();

// Loading animation cho commands
const loadStop = log.loading('Đang tải lệnh');
const commandCount = loadCommands();
loadStop('completed');
log.line();

log.kv('Discord', `${styles.brightBlue}Connecting...${styles.reset}`);
const connectStop = log.loading('Đang xác thực');
// Lưu interval để dừng khi bot ready
globalThis.connectStopRef(connectStop);
client.login(process.env.DISCORD_TOKEN);
