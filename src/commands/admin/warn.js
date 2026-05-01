const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { getUserData, updateUserData, logAdminAction } = require('../../database');
const { okEmbed, errorEmbed, safeReason } = require('../../command-ui');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Cảnh cáo thành viên và lưu vào database')
    .setNameLocalizations({ 'vi': 'cảnh_cáo' })
    .setDescriptionLocalizations({ 'vi': 'Thực hiện cảnh cáo thành viên và ghi nhận vào hệ thống' })
    .addUserOption((option) =>
      option.setName('user')
        .setDescription('The member to warn')
        .setNameLocalizations({ 'vi': 'người_dùng' })
        .setDescriptionLocalizations({ 'vi': 'Chọn thành viên bạn muốn cảnh cáo' })
        .setRequired(true),
    )
    .addStringOption((option) =>
      option.setName('reason')
        .setDescription('The reason for warning')
        .setNameLocalizations({ 'vi': 'lý_do' })
        .setDescriptionLocalizations({ 'vi': 'Nhập lý do thực hiện cảnh cáo này' })
        .setRequired(true),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  category: 'admin',

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const reason = safeReason(interaction.options.getString('reason', true));
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (!member) {
      await interaction.reply({
        embeds: [errorEmbed(interaction, 'Không tìm thấy user', 'User không có trong server.')],
        flags: 64,
      });
      return;
    }

    const userData = await getUserData(user.id, interaction.guild.id);
    const nextWarnCount = (userData?.warnCount || 0) + 1;
    await updateUserData(user.id, interaction.guild.id, { warnCount: nextWarnCount });

    await logAdminAction({
      type: 'warn',
      userId: user.id,
      userTag: user.tag,
      moderatorId: interaction.user.id,
      moderatorTag: interaction.user.tag,
      reason,
      guildId: interaction.guild.id,
      guildName: interaction.guild.name,
    });

    await interaction.reply({
      embeds: [
        okEmbed(
          interaction,
          'Warn thành công',
          `⚠️ Đã cảnh cáo **${user.tag}**.\n\n**Chi tiết:**\n┕ **Lý do:** ${reason}\n┕ **Tổng số lần vi phạm:** \`${nextWarnCount}\``,
        ).setThumbnail(user.displayAvatarURL()),
      ],
      flags: 64,
    });
  },
};
