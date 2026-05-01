const { SlashCommandBuilder } = require('discord.js');
const { getUserData } = require('../../database');
const { infoEmbed } = require('../../command-ui');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('balance')
    .setDescription('Xem số dư KosCoin của bạn hoặc người khác')
    .setNameLocalizations({ 'vi': 'số_dư' })
    .setDescriptionLocalizations({ 'vi': 'Kiểm tra tài khoản KosCoin hiện có' })
    .addUserOption(option =>
      option.setName('user')
        .setDescription('Người bạn muốn xem số dư')
        .setNameLocalizations({ 'vi': 'người_dùng' })
        .setRequired(false)
    ),

  category: 'economy',

  async execute(interaction) {
    const target = interaction.options.getUser('user') || interaction.user;
    const userData = await getUserData(target.id, interaction.guild.id);
    
    const money = userData?.money || 0;
    const formattedMoney = new Intl.NumberFormat('vi-VN').format(money);

    const embed = infoEmbed(interaction, '💰 Tài Khoản KosCoin', `Thông tin tài chính của **${target.username}**`)
      .setThumbnail(target.displayAvatarURL())
      .addFields(
        { 
          name: '💵 Số dư hiện tại', 
          value: `> **${formattedMoney}** KosCoin`, 
          inline: false 
        },
        {
          name: '📊 Xếp hạng',
          value: `Dùng \`/leaderboard\` để xem thứ hạng.`,
          inline: false
        }
      )
      .setFooter({ 
        text: `Đơn vị tiền tệ: KosCoin • Kostin Bot`, 
        iconURL: interaction.client.user.displayAvatarURL() 
      });

    await interaction.reply({
      embeds: [embed]
    });
  },
};