// filepath: src/commands/utility/avatar.js
const { SlashCommandBuilder } = require('discord.js');
const { infoEmbed } = require('../../command-ui');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription('Lấy avatar của một người dùng')
    .setNameLocalizations({
      'vi': 'avatar',
    })
    .setDescriptionLocalizations({
      'vi': 'Lấy avatar của một người dùng',
    })
    .addUserOption(option =>
      option.setName('user')
        .setDescription('The user to get the avatar of')
        .setNameLocalizations({
          'vi': 'người_dùng',
        })
        .setDescriptionLocalizations({
          'vi': 'Chọn người dùng bạn muốn xem ảnh đại diện (để trống để xem của bạn)',
        })
    ),

  category: 'utility',

  async execute(interaction) {
    const user = interaction.options.getUser('user') || interaction.user;
    const avatarUrl = user.displayAvatarURL({ size: 4096, dynamic: true });

    await interaction.reply({
      embeds: [
        infoEmbed(interaction, 'Avatar', `Ảnh đại diện của **${user.tag}**`)
          .setImage(avatarUrl)
          .addFields({ name: '🔗 Link', value: `[Mở ảnh gốc](${avatarUrl})` }),
      ],
      flags: 64,
    });
  },
};