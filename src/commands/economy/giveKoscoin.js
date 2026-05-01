const { SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { getUserData, updateUserData } = require('../../database');
const { okEmbed, errorEmbed, warnEmbed, infoEmbed } = require('../../command-ui');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('give-koscoin')
    .setDescription('Cộng KosCoin cho một người dùng (Admin only)')
    .setNameLocalizations({ 'vi': 'tặng_koscoin' })
    .setDescriptionLocalizations({ 'vi': 'Thêm một lượng KosCoin nhất định vào tài khoản người dùng' })
    .addUserOption(option =>
      option.setName('user')
        .setDescription('Người nhận KosCoin')
        .setNameLocalizations({ 'vi': 'người_dùng' })
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName('amount')
        .setDescription('Số lượng KosCoin muốn tặng')
        .setNameLocalizations({ 'vi': 'số_lượng' })
        .setMinValue(1)
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  category: 'economy',

  async execute(interaction) {
    const target = interaction.options.getUser('user');
    const amount = interaction.options.getInteger('amount');

    const embed = warnEmbed(
      interaction, 
      'Phê Duyệt Cấp Phát KosCoin', 
      `Vui lòng kiểm tra kỹ các thông tin dưới đây trước khi xác nhận cập nhật số dư hệ thống.`
    )
    .addFields(
      { name: '👤 Đối tượng nhận', value: `<@${target.id}>`, inline: true },
      { name: '💰 Số lượng tặng', value: `\`${amount.toLocaleString('vi-VN')}\` KosCoin`, inline: true },
      { name: '🛡️ Quản trị viên', value: `<@${interaction.user.id}>`, inline: false }
    );

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`confirm_give_${target.id}_${amount}`)
        .setLabel('Xác nhận')
        .setEmoji('✅')
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId('cancel_give')
        .setLabel('Hủy bỏ')
        .setEmoji('❌')
        .setStyle(ButtonStyle.Secondary)
    );

    await interaction.reply({ embeds: [embed], components: [row], flags: 64 });
  },

  async handleButton(interaction, customId) {
    if (customId.startsWith('confirm_give_')) {
      // Kiểm tra lại quyền admin một lần nữa khi bấm nút
      if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
        return { content: '❌ Bạn không có quyền thực hiện thao tác này!', embeds: [], components: [], flags: 64 };
      }

      const parts = customId.split('_');
      const targetId = parts[2];
      const amount = parseInt(parts[3]);

      try {
        const userData = await getUserData(targetId, interaction.guild.id);
        const newBalance = (userData?.money || 0) + amount;
        
        await updateUserData(targetId, interaction.guild.id, { money: newBalance });

        const targetUser = await interaction.client.users.fetch(targetId).catch(() => null);

        const successEmbed = okEmbed(
          interaction,
          'Cấp Phát KosCoin Thành Công',
          `Giao dịch hệ thống đã được thực thi và lưu trữ vào cơ sở dữ liệu.`
        )
        .setThumbnail(targetUser?.displayAvatarURL() || null)
        .addFields(
          { name: '📥 Người nhận', value: `<@${targetId}>`, inline: true },
          { name: '💵 Số lượng', value: `**+${amount.toLocaleString('vi-VN')}** KosCoin`, inline: true },
          { name: '🏦 Số dư mới', value: `\`${newBalance.toLocaleString('vi-VN')}\` KosCoin`, inline: false },
          { name: '📋 Trạng thái', value: '`Đã xác thực` ✅', inline: true }
        )
        .setFooter({ 
          text: `ID Giao dịch: ${interaction.id.slice(-8).toUpperCase()} • ${new Date().toLocaleTimeString('vi-VN')}`, 
          iconURL: interaction.client.user.displayAvatarURL() 
        });

        return { 
          content: '✨ **Yêu cầu đã được phê duyệt thành công.**',
          embeds: [successEmbed], 
          components: [] 
        };
      } catch (error) {
        return { 
          embeds: [errorEmbed(interaction, 'Lỗi Giao Dịch', error.message)], 
          components: [] 
        };
      }
    }

    if (customId === 'cancel_give') {
      return { 
        content: '❌ **Thao tác đã bị hủy bởi quản trị viên.**',
        embeds: [infoEmbed(interaction, 'Đã Hủy Bỏ', 'Yêu cầu cấp phát tiền tệ đã được đóng lại.')], 
        components: [] 
      };
    }

    return null;
  }
};