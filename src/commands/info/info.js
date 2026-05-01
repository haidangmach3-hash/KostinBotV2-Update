// filepath: src/commands/info/info.js
const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { infoEmbed } = require('../../command-ui');
const packageJson = require('../../../package.json');
const os = require('os');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('info')
    .setDescription('Thông tin về bot')
    .setNameLocalizations({
      'vi': 'info',
    })
    .setDescriptionLocalizations({
      'vi': 'Thông tin về bot',
    }),

  category: 'info',

  async execute(interaction) {
    const uptime = Math.floor(interaction.client.uptime / 1000);
    const days = Math.floor(uptime / 86400);
    const hours = Math.floor((uptime % 86400) / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const uptimeString = `${days}d ${hours}h ${minutes}m`;

    const totalUsers = interaction.client.guilds.cache.reduce((acc, guild) => acc + guild.memberCount, 0);
    const memoryUsage = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2);

    const embed = infoEmbed(interaction, '🛡️ Kostin Bot V2', '> Thế hệ bot quản trị và tiện ích mới, tích hợp Web Dashboard thời gian thực.')
      .setThumbnail(interaction.client.user.displayAvatarURL({ size: 512 }))
      .addFields(
        { 
          name: '🚀 Hệ thống', 
          value: `**Phiên bản:** \`v${packageJson.version}\`\n**Thư viện:** \`discord.js v14\`\n**Node.js:** \`${process.version}\`\n**RAM:** \`${memoryUsage} MB\``, 
          inline: true 
        },
        { 
          name: '📊 Thống kê', 
          value: `**Máy chủ:** \`${interaction.client.guilds.cache.size}\`\n**Người dùng:** \`${totalUsers}\`\n**Lệnh:** \`${interaction.client.commands.size}\`\n**Độ trễ:** \`${interaction.client.ws.ping}ms\``, 
          inline: true 
        },
        { 
          name: '⏱️ Hoạt động', 
          value: `**Uptime:** \`${uptimeString}\`\n**Khởi tạo:** <t:${Math.floor(interaction.client.readyTimestamp / 1000)}:R>`, 
          inline: false 
        }
      );

    const buttons = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel('Mời Bot')
        .setURL(`https://discord.com/api/oauth2/authorize?client_id=${interaction.client.user.id}&permissions=8&scope=bot%20applications.commands`)
        .setStyle(ButtonStyle.Link),
      new ButtonBuilder()
        .setLabel('Web Dashboard')
        .setURL('http://localhost:3000') // Thay bằng URL thật của bạn nếu có
        .setStyle(ButtonStyle.Link)
    );

    await interaction.reply({ embeds: [embed], components: [buttons], flags: 64 });
  },
};