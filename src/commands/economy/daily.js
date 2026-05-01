const { SlashCommandBuilder } = require('discord.js');
const { getUserData, updateUserData } = require('../../database');
const { okEmbed, errorEmbed } = require('../../command-ui');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('daily')
    .setDescription('Nhận quà KosCoin hàng ngày')
    .setNameLocalizations({ 'vi': 'hàng_ngày' })
    .setDescriptionLocalizations({ 'vi': 'Nhận phần quà KosCoin miễn phí mỗi 24 giờ' }),

  category: 'economy',

  async execute(interaction) {
    const userData = await getUserData(interaction.user.id, interaction.guild.id);
    const cooldown = 86400000; // 24 giờ tính bằng ms
    const now = Date.now();

    if (userData.lastDaily && now - userData.lastDaily.getTime() < cooldown) {
      const nextDaily = new Date(userData.lastDaily.getTime() + cooldown);
      return interaction.reply({
        embeds: [
          errorEmbed(
            interaction, 
            'Đã nhận rồi', 
            `Bạn đã nhận quà hôm nay rồi. Hãy quay lại vào <t:${Math.floor(nextDaily.getTime() / 1000)}:R>!`
          )
        ],
        flags: 64
      });
    }

    const dailyAmount = 1000; // Số tiền cố định hàng ngày
    const newBalance = (userData.money || 0) + dailyAmount;
    
    await updateUserData(interaction.user.id, interaction.guild.id, { 
      money: newBalance, 
      lastDaily: new Date(now) 
    });

    const embed = okEmbed(
      interaction,
      'Quà hàng ngày',
      `🎁 Bạn đã nhận được phần quà hàng ngày là **${dailyAmount.toLocaleString('vi-VN')}** KosCoin!\n\n` +
      `🏦 Số dư hiện tại: \`${newBalance.toLocaleString('vi-VN')}\` KosCoin`
    )
    .setThumbnail('https://cdn-icons-png.flaticon.com/512/678/678931.png') // Icon hộp quà
    .setFooter({ 
      text: 'Chúc bạn một ngày tốt lành!', 
      iconURL: interaction.client.user.displayAvatarURL() 
    });

    await interaction.reply({
      embeds: [embed]
    });
  },
};