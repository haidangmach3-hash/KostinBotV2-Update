const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { AdminAction } = require('../../database');
const { infoEmbed, errorEmbed } = require('../../command-ui');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('adminlogs')
    .setDescription('Xem lịch sử admin actions')
    .setNameLocalizations({
      'vi': 'adminlogs',
    })
    .setDescriptionLocalizations({
      'vi': 'Xem lịch sử admin actions',
    })
    .addIntegerOption(option =>
      option.setName('limit')
        .setDescription('Number of records to show')
        .setNameLocalizations({ 'vi': 'số_lượng' })
        .setDescriptionLocalizations({ 'vi': 'Số lượng bản ghi bạn muốn hiển thị (mặc định là 10)' })
        .setMinValue(1)
        .setMaxValue(50)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  category: 'admin',

  async execute(interaction) {
    const limit = interaction.options.getInteger('limit') || 10;
    const guildId = interaction.guild.id;

    try {
      const logs = await AdminAction.find({ guildId })
        .sort({ timestamp: -1 })
        .limit(limit);

      if (!logs || logs.length === 0) {
        await interaction.reply({
          embeds: [infoEmbed(interaction, 'Admin Logs', 'Chưa có admin action nào trong server này.')],
          flags: 64,
        });
        return;
      }

      const actionMeta = {
        ban: '🔨 BAN',
        kick: '👢 KICK',
        mute: '🔇 MUTE',
        unmute: '🔊 UNMUTE',
        warn: '⚠️ WARN',
        purge: '🧹 PURGE',
      };

      const embed = infoEmbed(interaction, 'Admin Logs', `Hiển thị ${logs.length} hành động gần nhất.`).addFields(
        logs.map((item) => ({
          name: `${actionMeta[item.type] || '📌 ACTION'} • ${item.userTag}`,
          value: `**Lý do:** ${item.reason || 'Không có'}\n**Thực hiện:** ${item.moderatorTag}\n**Thời gian:** <t:${Math.floor(item.timestamp.getTime() / 1000)}:R>`,
          inline: false,
        })),
      );

      await interaction.reply({ embeds: [embed], flags: 64 });
    } catch (error) {
      console.error('Lỗi lấy admin logs:', error);
      await interaction.reply({
        embeds: [errorEmbed(interaction, 'Lỗi truy vấn', 'Không thể lấy admin logs lúc này.')],
        flags: 64,
      });
    }
  },
};
