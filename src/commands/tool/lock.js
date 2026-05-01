const { SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { okEmbed, errorEmbed, warnEmbed, infoEmbed } = require('../../command-ui');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('lock')
    .setDescription('Khóa kênh hiện tại')
    .setNameLocalizations({ 'vi': 'khóa' })
    .setDescriptionLocalizations({ 'vi': 'Ngăn chặn thành viên gửi tin nhắn trong kênh này' })
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  category: 'tool',

  async execute(interaction) {
    const embed = warnEmbed(interaction, 'Xác nhận Khóa', `Bạn có chắc chắn muốn khóa kênh **${interaction.channel.name}** không? Thành viên sẽ không thể gửi tin nhắn.`);
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('confirm_lock')
        .setLabel('Xác nhận')
        .setEmoji('✅')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('cancel_lock')
        .setLabel('Hủy bỏ')
        .setEmoji('❌')
        .setStyle(ButtonStyle.Secondary)
    );

    await interaction.reply({ embeds: [embed], components: [row], flags: 64 });
  },

  async handleButton(interaction, customId) {
    if (customId === 'confirm_lock') {
      try {
        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
          await interaction.reply({ content: '❌ Bạn cần quyền Administrator để thực hiện việc này!', flags: 64 });
          return null;
        }

        await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
          SendMessages: false
        });

        // Thông báo công khai cho cả server biết
        const publicEmbed = okEmbed(
          interaction,
          'Thông báo',
          `🔒 Kênh này đã bị khóa bởi <@${interaction.user.id}>.`
        );
        await interaction.channel.send({ embeds: [publicEmbed] });

        const successEmbed = okEmbed(
          interaction, 
          'HỆ THỐNG: ĐÃ XÁC NHẬN KHÓA', 
          `🔒 Kênh **${interaction.channel.name}** đã được khóa thành công bởi <@${interaction.user.id}>.`
        );

        return { content: '✅ **Hành động đã được thực thi thành công.**', embeds: [successEmbed], components: [] };
      } catch (error) {
        return { embeds: [errorEmbed(interaction, 'Lỗi', error.message)], components: [] };
      }
    }

    if (customId === 'cancel_lock') {
      const cancelEmbed = infoEmbed(
        interaction, 
        'HỆ THỐNG: ĐÃ HỦY THAO TÁC', 
        'Thao tác khóa kênh đã được hủy bỏ.'
      );
      return { content: '❌ **Bạn đã hủy bỏ yêu cầu này.**', embeds: [cancelEmbed], components: [] };
    }

    return null;
  }
};