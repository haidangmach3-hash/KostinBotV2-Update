// filepath: src/deploy-commands.js
const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Import terminal styles
const terminal = require('./terminal-styles');
const { styles, asciiArt, log } = terminal;

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
const categories = {};

// Load all commands (bao gồm subfolders)
function loadAllCommands(dirPath, category = '') {
  const items = fs.readdirSync(dirPath);
  
  for (const item of items) {
    const itemPath = path.join(dirPath, item);
    const stat = fs.statSync(itemPath);
    
    if (stat.isDirectory()) {
      loadAllCommands(itemPath, item);
      if (!categories[item]) categories[item] = 0;
    } else if (item.endsWith('.js')) {
      const command = require(itemPath);
      
      if ('data' in command && 'execute' in command) {
        commands.push(command.data.toJSON());
        
        if (category) {
          categories[category] = (categories[category] || 0) + 1;
        }
        
        log.cmd(`/${command.data.name}${category ? ` ${styles.gray}[${category}]${styles.reset}` : ''}`);
      } else {
        log.warn(`Command ${item} missing "data" or "execute"`);
      }
    }
  }
}

// Show ASCII art banner
console.log(asciiArt.deploy);
log.line();

log.section('DISCORD COMMAND DEPLOY');
log.kv('Source', `${styles.cyan}${commandsPath}${styles.reset}`);
log.line();

loadAllCommands(commandsPath);

log.line();
log.success(`Tìm thấy ${commands.length} lệnh`);

// Show categories
const categoryList = Object.entries(categories);
if (categoryList.length > 0) {
  log.info(`${styles.gray}Danh mục:${styles.reset}`);
  categoryList.forEach(([cat, count]) => {
    log.info(`  ${styles.cyan}•${styles.reset} ${cat}: ${styles.green}${count}${styles.reset}`);
  });
}

log.line();
log.kv('Discord API', `${styles.blue}v10${styles.reset}`);
log.kv('Token', `${process.env.DISCORD_TOKEN ? styles.green + 'Configured ✓' : styles.red + 'Missing ✕'}${styles.reset}`);

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
const isGlobal = process.argv.includes('global');

(function() {
  (async () => {
    try {
      log.line();
      log.kv('Preparation', `${styles.brightCyan}Starting deployment...${styles.reset}`);
      log.kv('Command count', `${styles.bright}${commands.length}${styles.reset}`);
      
      let route, type;
      if (isGlobal) {
        route = Routes.applicationCommands(process.env.CLIENT_ID);
        type = 'Global';
        log.kv('Deploy type', `${styles.magenta}${type}${styles.reset}`);
        log.warn(`${styles.yellow}⚠ Lệnh Global có thể mất đến 1 giờ để cập nhật!${styles.reset}`);
      } else {
        route = Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID);
        type = 'Guild';
        log.kv('Deploy type', `${styles.cyan}${type}${styles.reset}`);
        log.kv('Guild ID', `${styles.green}${process.env.GUILD_ID}${styles.reset}`);
      }
      
      log.line();
      
      // Loading animation
      const deployStop = log.loading('Đang đăng ký lên Discord');
      const data = await rest.put(route, { body: commands });
      deployStop('done');
      
      log.line();
      log.success(`Đã đăng ký ${data.length} lệnh ${styles.green}✓${styles.reset}`);
      log.gradientTitle('🎉 ĐĂNG KÝ HOÀN TẤT');
      
      // Summary box
      log.box('TÓM TẮT KOSTIN', [
        `${styles.gray}Tổng lệnh:${styles.reset} ${styles.green}${data.length}${styles.reset}`,
        `${styles.gray}Loại:${styles.reset} ${styles.cyan}${type}${styles.reset}`,
        `${styles.gray}Trạng thái:${styles.reset} ${styles.green}Thành công${styles.reset}`,
      ], styles.green);
      
    } catch (error) {
      log.line();
      log.error(`Đăng ký thất bại: ${error.message}`);
      if (error.code === 50001) {
        log.error('Thiếu quyền truy cập! Kiểm tra quyền của bot.');
      } else if (error.code === 50013) {
        log.error('Bị giới hạn rate! Thử lại sau.');
      }
    }
  })();
})();
