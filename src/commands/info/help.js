// filepath: src/commands/info/help.js
const { 
  SlashCommandBuilder, 
  EmbedBuilder, 
  ActionRowBuilder, 
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  ButtonBuilder,
  ButtonStyle
} = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();
const { infoEmbed } = require('../../command-ui');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Xem danh sách tất cả commands')
    .setNameLocalizations({
      'vi': 'help',
    })
    .setDescriptionLocalizations({
      'vi': 'Xem danh sách tất cả commands',
    })
    .addStringOption(option =>
      option.setName('command')
        .setDescription('Tên lệnh cần xem chi tiết')
        .setNameLocalizations({
          'vi': 'lệnh',
        })
        .setDescriptionLocalizations({
          'vi': 'Tên của lệnh cụ thể mà bạn muốn tìm hiểu cách sử dụng',
        })
        .setRequired(false)
    ),

  category: 'info',

  async execute(interaction) {
    const commandName = interaction.options.getString('command');
    
    // Nếu có tên lệnh cụ thể, hiển thị chi tiết lệnh đó
    if (commandName) {
      return this.showCommandDetail(interaction, commandName);
    }

    const commandsPath = path.join(__dirname, '..');
    const categories = this.loadCategories(commandsPath);
    const bannerUrl = process.env.BANNER_URL || null;
    
    const totalCommands = categories.reduce((sum, cat) => sum + cat.commands.length, 0);
    
    // Tạo embed chính với thiết kế đẹp hơn
    const mainEmbed = new EmbedBuilder()
      .setColor(0x5865F2) // Discord Blurple
      .setAuthor({
        name: `${interaction.client.user.username} - Menu Trợ Giúp`,
        iconURL: interaction.client.user.displayAvatarURL()
      })
      .setTitle('📚 Danh Sách Commands')
      .setDescription(
        '> Chào mừng bạn đến với hệ thống trợ giúp!\n' +
        '> Chọn **category** bên dưới để xem chi tiết các lệnh.\n\n' +
        '**📋 Categories có sẵn:**\n' +
        categories.map(cat => 
          `${cat.emoji} **${cat.name}** • \`${cat.commands.length} lệnh\`\n└ *${cat.description}*`
        ).join('\n\n')
      )
      .addFields(
        { 
          name: '📊 Thống Kê', 
          value: `\`\`\`yml\nTổng lệnh: ${totalCommands}\nCategories: ${categories.length}\nServers: ${interaction.client.guilds.cache.size}\`\`\``, 
          inline: true 
        },
        { 
          name: '💡 Mẹo', 
          value: '```\n• Dùng /help <tên_lệnh>\n  để xem chi tiết\n• Chọn menu bên dưới\n  để xem category```', 
          inline: true 
        }
      )
      .setFooter({ 
        text: `Yêu cầu bởi ${interaction.user.username} • Kostin Bot V2`,
        iconURL: interaction.user.displayAvatarURL()
      })
      .setTimestamp();

    // Thêm banner nếu có
    if (bannerUrl) {
      mainEmbed.setImage(bannerUrl);
    }

    // Tạo select menu cho categories
    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('help_category')
      .setPlaceholder('🔍 Chọn category để xem lệnh...')
      .addOptions(
        categories.map(cat => 
          new StringSelectMenuOptionBuilder()
            .setLabel(`${cat.name}`)
            .setDescription(`${cat.commands.length} lệnh • ${cat.description}`)
            .setValue(cat.id)
            .setEmoji(cat.emoji)
        )
      );

    // Tạo buttons hữu ích
    const buttons = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setLabel('Trang chủ')
          .setCustomId('help_home')
          .setEmoji('🏠')
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setLabel('Tất cả lệnh')
          .setCustomId('help_all')
          .setEmoji('📋')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setLabel('Invite Bot')
          .setURL(`https://discord.com/api/oauth2/authorize?client_id=${interaction.client.user.id}&permissions=8&scope=bot%20applications.commands`)
          .setEmoji('➕')
          .setStyle(ButtonStyle.Link)
      );

    const row = new ActionRowBuilder().addComponents(selectMenu);

    await interaction.reply({ 
      embeds: [mainEmbed], 
      components: [row, buttons], 
      flags: 64 
    });
  },

  // Hiển thị chi tiết một lệnh cụ thể
  async showCommandDetail(interaction, commandName) {
    const command = interaction.client.commands.get(commandName.toLowerCase());
    
    if (!command) {
      const errorEmbed = new EmbedBuilder()
        .setColor(0xED4245) // Discord Red
        .setTitle('❌ Không tìm thấy lệnh')
        .setDescription(`Lệnh \`${commandName}\` không tồn tại.\n\nDùng \`/help\` để xem tất cả lệnh có sẵn.`)
        .setFooter({ text: 'Kostin Bot V2' })
        .setTimestamp();
      
      return interaction.reply({ embeds: [errorEmbed], flags: 64 });
    }

    const categoryInfo = this.getCategoryInfo(command.category);
    
    const detailEmbed = new EmbedBuilder()
      .setColor(parseInt(categoryInfo.color, 16))
      .setAuthor({
        name: `${categoryInfo.emoji} ${categoryInfo.name} Command`,
        iconURL: interaction.client.user.displayAvatarURL()
      })
      .setTitle(`📖 Chi tiết lệnh: /${command.data.name}`)
      .setDescription(command.data.description || 'Không có mô tả')
      .addFields(
        { name: '📝 Tên lệnh', value: `\`/${command.data.name}\``, inline: true },
        { name: '📁 Category', value: `${categoryInfo.emoji} ${categoryInfo.name}`, inline: true },
        { name: '🔧 Cách dùng', value: this.getCommandUsage(command), inline: false }
      )
      .setFooter({ 
        text: `Yêu cầu bởi ${interaction.user.username}`,
        iconURL: interaction.user.displayAvatarURL()
      })
      .setTimestamp();

    // Thêm thông tin về options nếu có
    if (command.data.options && command.data.options.length > 0) {
      const optionsText = command.data.options.map(opt => {
        const required = opt.required ? '`[Bắt buộc]`' : '`[Tùy chọn]`';
        return `• **${opt.name}** ${required}\n  └ ${opt.description}`;
      }).join('\n');
      
      detailEmbed.addFields({ 
        name: '⚙️ Tham số', 
        value: optionsText, 
        inline: false 
      });
    }

    // Thêm thông tin permissions nếu có
    if (command.data.default_member_permissions) {
      detailEmbed.addFields({ 
        name: '🔒 Quyền yêu cầu', 
        value: '```Administrator hoặc quyền đặc biệt```', 
        inline: false 
      });
    }

    const backButton = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setLabel('Quay lại')
          .setCustomId('help_home')
          .setEmoji('◀️')
          .setStyle(ButtonStyle.Secondary)
      );

    await interaction.reply({ 
      embeds: [detailEmbed], 
      components: [backButton],
      flags: 64 
    });
  },

  // Lấy cách sử dụng lệnh
  getCommandUsage(command) {
    let usage = `\`/${command.data.name}`;
    
    if (command.data.options && command.data.options.length > 0) {
      const params = command.data.options.map(opt => {
        if (opt.required) {
          return `<${opt.name}>`;
        }
        return `[${opt.name}]`;
      }).join(' ');
      usage += ` ${params}`;
    }
    
    usage += '`';
    return usage;
  },

  // Load categories tự động
  loadCategories(commandsPath) {
    const categories = [];
    const categoryDirs = fs.readdirSync(commandsPath).filter(item => {
      return fs.statSync(path.join(commandsPath, item)).isDirectory();
    });

    for (const dir of categoryDirs) {
      const dirPath = path.join(commandsPath, dir);
      const files = fs.readdirSync(dirPath).filter(f => f.endsWith('.js'));
      const commands = [];

      for (const file of files) {
        try {
          const command = require(path.join(dirPath, file));
          if (command.data && command.data.name) {
            commands.push({
              name: command.data.name,
              description: command.data.description,
            });
          }
        } catch (e) {
          // Bỏ qua lỗi
        }
      }

      if (commands.length > 0) {
        const info = this.getCategoryInfo(dir);
        categories.push({
          id: dir,
          emoji: info.emoji,
          name: info.name,
          color: info.color,
          description: info.description,
          commands: commands
        });
      }
    }

    return categories;
  },

  // Lấy thông tin category
  getCategoryInfo(categoryId) {
    const categoryInfo = {
      admin: { emoji: '🛡️', name: 'Admin', color: 'DC2626', description: 'Quản lý server' },
      info: { emoji: 'ℹ️', name: 'Info', color: '5865F2', description: 'Thông tin bot' },
      utility: { emoji: '🔧', name: 'Utility', color: '059669', description: 'Tiện ích' },
      meme: { emoji: '🎮', name: 'Meme', color: 'F59E0B', description: 'Giải trí' },
      economy: { emoji: '💰', name: 'Economy', color: '10B981', description: 'Hệ thống kinh tế & tiền tệ' },
      tool: { emoji: '🛠️', name: 'Tool', color: '3B82F6', description: 'Công cụ quản trị kênh' },
    };

    return categoryInfo[categoryId] || { 
      emoji: '📁',
      name: categoryId.charAt(0).toUpperCase() + categoryId.slice(1), 
      color: '6B7280', 
      description: `Các lệnh thuộc danh mục ${categoryId}` 
    };
  },

  // Xử lý button clicks
  handleButton(interaction, customId) {
    if (customId === 'help_home') {
      // Quay về trang chủ
      const commandsPath = path.join(__dirname, '..');
      const categories = this.loadCategories(commandsPath);
      const bannerUrl = process.env.BANNER_URL || null;
      
      const totalCommands = categories.reduce((sum, cat) => sum + cat.commands.length, 0);
      
      const mainEmbed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setAuthor({
          name: `${interaction.client.user.username} - Menu Trợ Giúp`,
          iconURL: interaction.client.user.displayAvatarURL()
        })
        .setTitle('📚 Danh Sách Commands')
        .setDescription(
          '> Chào mừng bạn đến với hệ thống trợ giúp!\n' +
          '> Chọn **category** bên dưới để xem chi tiết các lệnh.\n\n' +
          '**📋 Categories có sẵn:**\n' +
          categories.map(cat => 
            `${cat.emoji} **${cat.name}** • \`${cat.commands.length} lệnh\`\n└ *${cat.description}*`
          ).join('\n\n')
        )
        .addFields(
          { 
            name: '📊 Thống Kê', 
            value: `\`\`\`yml\nTổng lệnh: ${totalCommands}\nCategories: ${categories.length}\nServers: ${interaction.client.guilds.cache.size}\`\`\``, 
            inline: true 
          },
          { 
            name: '💡 Mẹo', 
            value: '```\n• Dùng /help <tên_lệnh>\n  để xem chi tiết\n• Chọn menu bên dưới\n  để xem category```', 
            inline: true 
          }
        )
        .setFooter({ 
          text: `Yêu cầu bởi ${interaction.user.username} • Kostin Bot V2`,
          iconURL: interaction.user.displayAvatarURL()
        })
        .setTimestamp();

      if (bannerUrl) {
        mainEmbed.setImage(bannerUrl);
      }

      const selectMenu = new StringSelectMenuBuilder()
        .setCustomId('help_category')
        .setPlaceholder('🔍 Chọn category để xem lệnh...')
        .addOptions(
          categories.map(cat => 
            new StringSelectMenuOptionBuilder()
              .setLabel(`${cat.name}`)
              .setDescription(`${cat.commands.length} lệnh • ${cat.description}`)
              .setValue(cat.id)
              .setEmoji(cat.emoji)
          )
        );

      const buttons = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setLabel('Trang chủ')
            .setCustomId('help_home')
            .setEmoji('🏠')
            .setStyle(ButtonStyle.Primary)
            .setDisabled(true),
          new ButtonBuilder()
            .setLabel('Tất cả lệnh')
            .setCustomId('help_all')
            .setEmoji('📋')
            .setStyle(ButtonStyle.Secondary),
          new ButtonBuilder()
            .setLabel('Invite Bot')
            .setURL(`https://discord.com/api/oauth2/authorize?client_id=${interaction.client.user.id}&permissions=8&scope=bot%20applications.commands`)
            .setEmoji('➕')
            .setStyle(ButtonStyle.Link)
        );

      const row = new ActionRowBuilder().addComponents(selectMenu);

      return { embeds: [mainEmbed], components: [row, buttons] };
    }

    if (customId === 'help_all') {
      // Hiển thị tất cả lệnh
      const commandsPath = path.join(__dirname, '..');
      const categories = this.loadCategories(commandsPath);
      const bannerUrl = process.env.BANNER_URL || null;

      const allEmbed = new EmbedBuilder()
        .setColor(0x5865F2)
        .setAuthor({
          name: `${interaction.client.user.username} - Tất cả lệnh`,
          iconURL: interaction.client.user.displayAvatarURL()
        })
        .setTitle('📋 Danh Sách Tất Cả Commands')
        .setDescription('> Dưới đây là danh sách đầy đủ tất cả các lệnh có sẵn\n');

      categories.forEach(cat => {
        const commandsList = cat.commands.map(cmd => `\`/${cmd.name}\``).join(' • ');
        allEmbed.addFields({
          name: `${cat.emoji} ${cat.name} (${cat.commands.length} lệnh)`,
          value: commandsList || 'Không có lệnh',
          inline: false
        });
      });

      if (bannerUrl) {
        allEmbed.setImage(bannerUrl);
      }

      allEmbed.setFooter({ 
        text: `Tổng cộng ${categories.reduce((sum, cat) => sum + cat.commands.length, 0)} lệnh • Kostin Bot V2`,
        iconURL: interaction.client.user.displayAvatarURL()
      })
      .setTimestamp();

      const backButton = new ActionRowBuilder()
        .addComponents(
          new ButtonBuilder()
            .setLabel('Quay lại')
            .setCustomId('help_home')
            .setEmoji('◀️')
            .setStyle(ButtonStyle.Secondary)
        );

      return { embeds: [allEmbed], components: [backButton] };
    }

    return null;
  },

  // Xử lý select menu
  handleSelectMenu(interaction) {
    const categoryId = interaction.values[0];
    const commandsPath = path.join(__dirname, '..');
    const categories = this.loadCategories(commandsPath);
    const category = categories.find(c => c.id === categoryId);
    const bannerUrl = process.env.BANNER_URL || null;

    if (!category) return null;

    const colorValue = parseInt(category.color, 16);

    const embed = new EmbedBuilder()
      .setColor(colorValue)
      .setAuthor({
        name: `${category.emoji} ${category.name} Commands`,
        iconURL: interaction.client.user.displayAvatarURL()
      })
      .setTitle(`${category.emoji} ${category.name} - ${category.commands.length} lệnh`)
      .setDescription(
        `> **${category.description}**\n\n` +
        '**📝 Danh sách lệnh:**\n'
      )
      .addFields(
        category.commands.map(cmd => ({
          name: `/${cmd.name}`,
          value: `└ ${cmd.description || 'Không có mô tả'}`,
          inline: false
        }))
      )
      .setFooter({ 
        text: `💡 Dùng /help <tên_lệnh> để xem chi tiết • Kostin Bot V2`,
        iconURL: interaction.client.user.displayAvatarURL()
      })
      .setTimestamp();

    if (bannerUrl) {
      embed.setImage(bannerUrl);
    }

    const backButton = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setLabel('Quay lại')
          .setCustomId('help_home')
          .setEmoji('◀️')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setLabel('Tất cả lệnh')
          .setCustomId('help_all')
          .setEmoji('📋')
          .setStyle(ButtonStyle.Primary)
      );

    return { embeds: [embed], components: [backButton] };
  }
};
