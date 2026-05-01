const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { logAdminAction } = require('../../database');
const { okEmbed, errorEmbed, safeReason } = require('../../command-ui');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unmute')
    .setDescription('Gỡ timeout cho một thành viên')
    .setNameLocalizations({ 'vi': 'mở_mute' })
    .setDescriptionLocalizations({ 'vi': 'Gỡ bỏ trạng thái tạm dừng hoạt động (timeout) cho thành viên' })
    .addUserOption((option) =>
      option.setName('user')
        .setDescription('The member to unmute')
        .setNameLocalizations({ 'vi': 'người_dùng' })
        .setDescriptionLocalizations({ 'vi': 'Chọn thành viên bạn muốn gỡ timeout' })
        .setRequired(true),
    )
    .addStringOption((option) => 
      option.setName('reason')
        .setDescription('The reason for unmuting')
        .setNameLocalizations({ 'vi': 'lý_do' })
        .setDescriptionLocalizations({ 'vi': 'Nhập lý do thực hiện hành động này' })
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  category: 'admin',

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const reason = safeReason(interaction.options.getString('reason'));
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (!member) {
      await interaction.reply({
        embeds: [errorEmbed(interaction, 'Không tìm thấy user', 'User không có trong server.')],
        flags: 64,
      });
      return;
    }

    if (!member.moderatable) {
      await interaction.reply({
        embeds: [errorEmbed(interaction, 'Thiếu quyền', 'Bot không thể gỡ timeout cho user này.')],
        flags: 64,
      });
      return;
    }

    await member.timeout(null, reason);
    await logAdminAction({
      type: 'unmute',
      userId: user.id,
      userTag: user.tag,
      moderatorId: interaction.user.id,
      moderatorTag: interaction.user.tag,
      reason,
      guildId: interaction.guild.id,
      guildName: interaction.guild.name,
    });

    await interaction.reply({
      embeds: [okEmbed(interaction, 'Gỡ Mute thành công', `✅ Đã gỡ bỏ trạng thái timeout cho **${user.tag}**.\n**Lý do:** ${reason}`)],
      flags: 64,
    });
  },
};
