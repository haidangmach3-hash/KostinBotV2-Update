const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { logAdminAction } = require('../../database');
const { okEmbed, errorEmbed, safeReason } = require('../../command-ui');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban một thành viên khỏi server')
    .setNameLocalizations({
      'vi': 'ban',
    })
    .setDescriptionLocalizations({
      'vi': 'Ban một thành viên khỏi server',
    })
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to ban')
        .setNameLocalizations({
          'vi': 'người_dùng',
        })
        .setDescriptionLocalizations({
          'vi': 'Chọn người dùng mà bạn muốn cấm khỏi máy chủ',
        })
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('The reason for banning')
        .setNameLocalizations({
          'vi': 'lý_do',
        })
        .setDescriptionLocalizations({
          'vi': 'Nhập lý do thực hiện hành động này',
        })
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  category: 'admin',

  async execute(interaction) {
    const user = interaction.options.getUser('user');
    const reason = safeReason(interaction.options.getString('reason'));
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    if (!member) {
      await interaction.reply({
        embeds: [errorEmbed(interaction, 'Không thể ban', 'Không tìm thấy thành viên trong server.')],
        flags: 64,
      });
      return;
    }

    if (member.id === interaction.user.id) {
      await interaction.reply({
        embeds: [errorEmbed(interaction, 'Không hợp lệ', 'Bạn không thể tự ban chính mình.')],
        flags: 64,
      });
      return;
    }

    if (!member.bannable) {
      await interaction.reply({
        embeds: [errorEmbed(interaction, 'Thiếu quyền', 'Bot không thể ban thành viên này do role hierarchy.')],
        flags: 64,
      });
      return;
    }

    await member.ban({ reason });
    await logAdminAction({
      type: 'ban',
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
          'Ban thành công',
          `Đã ban **${user.tag}**\n**Lý do:** ${reason}\n**Moderator:** ${interaction.user.tag}`,
        ).setThumbnail(user.displayAvatarURL({ size: 256 })),
      ],
      flags: 64,
    });
  },
};
