// filepath: src/commands/utility/serverinfo.js
const { SlashCommandBuilder, ChannelType } = require('discord.js');
const { infoEmbed } = require('../../command-ui');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Xem thông tin server')
    .setNameLocalizations({
      'vi': 'serverinfo',
    })
    .setDescriptionLocalizations({
      'vi': 'Xem thông tin server',
    }),

  category: 'utility',

  async execute(interaction) {
    const guild = interaction.guild;
    const channels = guild.channels.cache;
    const roles = guild.roles.cache;
    
    // Phân loại kênh
    const textChannels = channels.filter(c => c.type === ChannelType.GuildText).size;
    const voiceChannels = channels.filter(c => c.type === ChannelType.GuildVoice).size;
    const categories = channels.filter(c => c.type === ChannelType.GuildCategory).size;

    // Mức độ xác minh
    const verificationLevels = {
      0: 'Không (None)',
      1: 'Thấp (Low)',
      2: 'Trung bình (Medium)',
      3: 'Cao (High)',
      4: 'Rất cao (Very High)'
    };

    const embed = infoEmbed(interaction, guild.name, `> ${guild.description || 'Không có mô tả máy chủ.'}`)
      .setThumbnail(guild.iconURL({ size: 1024, dynamic: true }))
      .setImage(guild.bannerURL({ size: 1024 }))
      .addFields(
        { 
          name: '📌 Thông tin chung', 
          value: `**Chủ sở hữu:** <@${guild.ownerId}>\n**ID:** \`${guild.id}\`\n**Ngày tạo:** <t:${Math.floor(guild.createdTimestamp / 1000)}:D> (<t:${Math.floor(guild.createdTimestamp / 1000)}:R>)\n**Xác minh:** \`${verificationLevels[guild.verificationLevel]}\``, 
          inline: false 
        },
        { 
          name: '👥 Thành viên', 
          value: `**Tổng:** \`${guild.memberCount}\`\n**Roles:** \`${roles.size}\``, 
          inline: true 
        },
        { 
          name: '💬 Kênh', 
          value: `**Văn bản:** \`${textChannels}\`\n**Thoại:** \`${voiceChannels}\`\n**Danh mục:** \`${categories}\``, 
          inline: true 
        },
        { 
          name: '💎 Server Boost', 
          value: `**Cấp độ:** \`${guild.premiumTier}\`\n**Số lượt:** \`${guild.premiumSubscriptionCount || 0}\``, 
          inline: true 
        }
      );

    await interaction.reply({ embeds: [embed], flags: 64 });
  },
};