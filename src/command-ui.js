const { EmbedBuilder } = require('discord.js');

const COLORS = {
  primary: 0x6366f1,
  success: 0x22c55e,
  warning: 0xf59e0b,
  danger: 0xef4444,
  neutral: 0x64748b,
};

function baseEmbed(interaction, color, title, description) {
  return new EmbedBuilder()
    .setColor(color)
    .setTitle(title)
    .setDescription(description)
    .setFooter({
      text: `Kostin Bot • ${interaction.guild?.name || 'DM'}`,
      iconURL: interaction.client.user.displayAvatarURL(),
    })
    .setTimestamp();
}

function okEmbed(interaction, title, description) {
  return baseEmbed(interaction, COLORS.success, `✅ ${title}`, description);
}

function errorEmbed(interaction, title, description) {
  return baseEmbed(interaction, COLORS.danger, `❌ ${title}`, description);
}

function infoEmbed(interaction, title, description) {
  return baseEmbed(interaction, COLORS.primary, `✨ ${title}`, description);
}

function warnEmbed(interaction, title, description) {
  return baseEmbed(interaction, COLORS.warning, `⚠️ ${title}`, description);
}

function durationToMs(raw) {
  const text = String(raw || '').trim().toLowerCase();
  const match = text.match(/^(\d+)([smhd])$/);
  if (!match) return null;
  const value = Number(match[1]);
  const unit = match[2];
  const map = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
  return value * map[unit];
}

function safeReason(input) {
  const text = String(input || '').trim();
  return text.length ? text.slice(0, 400) : 'Không có lý do';
}

module.exports = {
  COLORS,
  okEmbed,
  errorEmbed,
  infoEmbed,
  warnEmbed,
  durationToMs,
  safeReason,
};
