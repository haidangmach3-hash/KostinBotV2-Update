const { SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { okEmbed, errorEmbed, warnEmbed, infoEmbed } = require('../../command-ui');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unlock')
    .setDescription('Mở khóa kênh hiện tại')
    .setNameLocalizations({ 'vi': 'mở_khóa' })
    .setDescriptionLocalizations({ 'vi': 'Cho phép thành viên gửi tin nhắn trở lại trong kênh này' })
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  category: 'tool',

  async execute(interaction) {
    const embed = warnEmbed(interaction, 'Xác nhận Mở Khóa', `Bạn có chắc chắn muốn mở khóa kênh **${interaction.channel.name}** không? Thành viên sẽ có thể gửi tin nhắn trở lại.`);
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('confirm_unlock')
        .setLabel('Xác nhận')
        .setEmoji('🔓')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId('cancel_unlock')
        .setLabel('Hủy bỏ')
        .setEmoji('❌')
        .setStyle(ButtonStyle.Secondary)
    );

    await interaction.reply({ embeds: [embed], components: [row], flags: 64 });
  },

  async handleButton(interaction, customId) {
    if (customId === 'confirm_unlock') {
      try {
        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
          await interaction.reply({ content: '❌ Bạn cần quyền Administrator để thực hiện việc này!', flags: 64 });
          return null;
        }

        await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
          SendMessages: null
        });

        // Thông báo công khai cho cả server biết
        const publicEmbed = okEmbed(
          interaction,
          'Thông báo',
          `🔓 Kênh này đã được mở khóa bởi <@${interaction.user.id}>.`
        );
        await interaction.channel.send({ embeds: [publicEmbed] });

        const successEmbed = okEmbed(
          interaction, 
          'HỆ THỐNG: ĐÃ XÁC NHẬN MỞ KHÓA', 
          `🔓 Kênh **${interaction.channel.name}** đã được mở khóa bởi <@${interaction.user.id}>.`
        );

        return { content: '✅ **Hành động đã được thực thi thành công.**', embeds: [successEmbed], components: [] };
      } catch (error) {
        return { embeds: [errorEmbed(interaction, 'Lỗi', error.message)], components: [] };
      }
    }

    if (customId === 'cancel_unlock') {
      const cancelEmbed = infoEmbed(
        interaction, 
        'HỆ THỐNG: ĐÃ HỦY THAO TÁC', 
        'Thao tác mở khóa kênh đã được hủy bỏ.'
      );
      return { content: '❌ **Bạn đã hủy bỏ yêu cầu này.**', embeds: [cancelEmbed], components: [] };
    }

    return null;
  }
};