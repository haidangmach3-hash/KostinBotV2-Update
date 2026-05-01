const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { logAdminAction } = require('../../database');
const { okEmbed, errorEmbed, safeReason, durationToMs } = require('../../command-ui');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('mute')
    .setDescription('Timeout (mute) một thành viên trong server')
    .addUserOption((option) =>
      option.setName('user')
        .setDescription('The member to mute')
        .setNameLocalizations({ 'vi': 'người_dùng' })
        .setDescriptionLocalizations({ 'vi': 'Chọn thành viên cần tạm dừng hoạt động' })
        .setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName('duration')
        .setDescription('The duration of the mute')
        .setNameLocalizations({ 'vi': 'thời_gian' })
        .setDescriptionLocalizations({ 'vi': 'Chọn khoảng thời gian muốn mute' })
        .setRequired(true)
        .addChoices(
          { name: '5 phút', value: '5m' },
          { name: '10 phút', value: '10m' },
          { name: '30 phút', value: '30m' },
          { name: '1 giờ', value: '1h' },
          { name: '6 giờ', value: '6h' },
          { name: '1 ngày', value: '1d' },
        ),
    )
    .addStringOption((option) => 
      option.setName('reason')
        .setDescription('The reason for muting')
        .setNameLocalizations({ 'vi': 'lý_do' })
        .setDescriptionLocalizations({ 'vi': 'Nhập lý do thực hiện hành động này' })
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  category: 'admin',

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const durationRaw = interaction.options.getString('duration', true);
    const reason = safeReason(interaction.options.getString('reason'));
    const durationMs = durationToMs(durationRaw);
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (!durationMs) {
      await interaction.reply({
        embeds: [errorEmbed(interaction, 'Duration không hợp lệ', 'Vui lòng chọn thời gian timeout hợp lệ.')],
        flags: 64,
      });
      return;
    }

    if (!member) {
      await interaction.reply({
        embeds: [errorEmbed(interaction, 'Không tìm thấy user', 'User không có trong server.')],
        flags: 64,
      });
      return;
    }

    if (!member.moderatable) {
      await interaction.reply({
        embeds: [errorEmbed(interaction, 'Thiếu quyền', 'Bot không thể timeout user này (role hierarchy).')],
        flags: 64,
      });
      return;
    }

    await member.timeout(durationMs, reason);
    await logAdminAction({
      type: 'mute',
      userId: user.id,
      userTag: user.tag,
      moderatorId: interaction.user.id,
      moderatorTag: interaction.user.tag,
      reason: `${reason} | duration=${durationRaw}`,
      guildId: interaction.guild.id,
      guildName: interaction.guild.name,
    });

    await interaction.reply({
      embeds: [
        okEmbed(
          interaction,
          'Mute thành công',
          `Đã timeout **${user.tag}** trong **${durationRaw}**\n**Lý do:** ${reason}`,
        ),
      ],
      flags: 64,
    });
  },
};
