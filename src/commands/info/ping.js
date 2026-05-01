// filepath: src/commands/info/ping.js
const { SlashCommandBuilder } = require('discord.js');
const { infoEmbed } = require('../../command-ui');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Kiểm tra độ trễ của bot')
    .setNameLocalizations({
      'vi': 'ping',
    })
    .setDescriptionLocalizations({
      'vi': 'Kiểm tra độ trễ của bot',
    }),

  category: 'info',

  async execute(interaction) {
    const ping = interaction.client.ws.ping;
    await interaction.reply({
      embeds: [
        infoEmbed(
          interaction,
          '🏓 Pong!',
          `**Gateway latency:** \`${ping}ms\`\n**API latency:** \`${Date.now() - interaction.createdTimestamp}ms\``,
        ),
      ],
      flags: 64,
    });
  },
};