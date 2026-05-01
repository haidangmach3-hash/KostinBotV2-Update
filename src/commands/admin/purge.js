const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { logAdminAction } = require('../../database');
const { okEmbed, errorEmbed } = require('../../command-ui');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Xóa nhanh nhiều tin nhắn trong channel hiện tại')
    .setNameLocalizations({ 'vi': 'dọn_dẹp' })
    .setDescriptionLocalizations({ 'vi': 'Xóa hàng loạt tin nhắn trong kênh hiện tại' })
    .addIntegerOption((option) =>
      option
        .setName('amount')
        .setDescription('The number of messages to delete (1-100)')
        .setNameLocalizations({ 'vi': 'số_lượng' })
        .setDescriptionLocalizations({ 'vi': 'Số lượng tin nhắn bạn muốn xóa (từ 1 đến 100)' })
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(100),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  category: 'admin',

  async execute(interaction) {
    const amount = interaction.options.getInteger('amount', true);

    try {
      const deleted = await interaction.channel.bulkDelete(amount, true);
      await logAdminAction({
        type: 'purge',
        userId: interaction.user.id,
        userTag: interaction.user.tag,
        moderatorId: interaction.user.id,
        moderatorTag: interaction.user.tag,
        reason: `Purge ${deleted.size} messages`,
        guildId: interaction.guild.id,
        guildName: interaction.guild.name,
      });

      await interaction.reply({
        embeds: [okEmbed(interaction, 'Purge thành công', `Đã xóa **${deleted.size}** tin nhắn trong channel này.`)],
        flags: 64,
      });
    } catch (error) {
      await interaction.reply({
        embeds: [errorEmbed(interaction, 'Purge thất bại', `Không thể xóa tin nhắn: ${error.message}`)],
        flags: 64,
      });
    }
  },
};
