const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { logAdminAction } = require('../../database');
const { okEmbed, errorEmbed, safeReason } = require('../../command-ui');

module.exports = {
  data: new SlashCommandBuilder()
.setName('kick')
    .setDescription('Kick một thành viên khỏi server')
    .setNameLocalizations({
      'vi': 'kick',
    })
    .setDescriptionLocalizations({
      'vi': 'Kick một thành viên khỏi server',
    })
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to kick')
        .setNameLocalizations({
          'vi': 'người_dùng',
        })
        .setDescriptionLocalizations({
          'vi': 'Chọn người dùng mà bạn muốn trục xuất khỏi máy chủ',
        })
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('The reason for kicking')
        .setNameLocalizations({
          'vi': 'lý_do',
        })
        .setDescriptionLocalizations({
          'vi': 'Nhập lý do thực hiện hành động này',
        })
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  category: 'admin',

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const reason = safeReason(interaction.options.getString('reason'));
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (!member) {
      await interaction.reply({
        embeds: [errorEmbed(interaction, 'Không thể kick', 'Không tìm thấy thành viên trong server.')],
        flags: 64,
      });
      return;
    }

    if (member.id === interaction.user.id) {
      await interaction.reply({
        embeds: [errorEmbed(interaction, 'Không hợp lệ', 'Bạn không thể tự kick chính mình.')],
        flags: 64,
      });
      return;
    }

    if (!member.kickable) {
      await interaction.reply({
        embeds: [errorEmbed(interaction, 'Thiếu quyền', 'Bot không thể kick thành viên này do role hierarchy.')],
        flags: 64,
      });
      return;
    }

    await member.kick(reason);
    await logAdminAction({
      type: 'kick',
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
          'Kick thành công',
          `Đã kick **${user.tag}**\n**Lý do:** ${reason}\n**Moderator:** ${interaction.user.tag}`,
        ).setThumbnail(user.displayAvatarURL({ size: 256 })),
      ],
      flags: 64,
    });
  },
};
