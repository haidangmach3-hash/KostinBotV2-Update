const { SlashCommandBuilder } = require('discord.js');
const { getUserData, updateUserData } = require('../../database');
const { okEmbed, errorEmbed } = require('../../command-ui');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('work')
    .setDescription('Làm việc để kiếm KosCoin')
    .setNameLocalizations({ 'vi': 'làm_việc' })
    .setDescriptionLocalizations({ 'vi': 'Thực hiện công việc để kiếm thêm KosCoin' }),

  category: 'economy',

  async execute(interaction) {
    const userData = await getUserData(interaction.user.id, interaction.guild.id);
    const cooldown = 3600000; // 1 giờ tính bằng ms
    const now = Date.now();

    if (userData.lastWork && now - userData.lastWork.getTime() < cooldown) {
      const remaining = cooldown - (now - userData.lastWork.getTime());
      const minutes = Math.ceil(remaining / 60000);
      
      return interaction.reply({
        embeds: [
          errorEmbed(
            interaction, 
            'Bạn đang mệt', 
            `Hãy nghỉ ngơi một chút! Bạn có thể quay lại làm việc sau **${minutes} phút** nữa.`
          )
        ],
        flags: 64
      });
    }

    // Danh sách công việc ngẫu nhiên
    const jobs = [
      { job: 'Lập trình viên', min: 200, max: 500 },
      { job: 'Bán trà sữa', min: 50, max: 150 },
      { job: 'Streamer', min: 100, max: 800 },
      { job: 'Shipper', min: 80, max: 200 },
      { job: 'Thợ đào mỏ', min: 150, max: 400 },
      { job: 'Kỹ sư AI', min: 500, max: 1200 }
    ];

    const selectedJob = jobs[Math.floor(Math.random() * jobs.length)];
    const earnings = Math.floor(Math.random() * (selectedJob.max - selectedJob.min + 1)) + selectedJob.min;
    
    const newBalance = (userData.money || 0) + earnings;
    await updateUserData(interaction.user.id, interaction.guild.id, { 
      money: newBalance, 
      lastWork: new Date(now) 
    });

    const formattedEarnings = new Intl.NumberFormat('vi-VN').format(earnings);
    const totalBalance = new Intl.NumberFormat('vi-VN').format(newBalance);

    const embed = okEmbed(
      interaction,
      'Làm việc chăm chỉ',
      `Bạn đã làm công việc: **${selectedJob.job}**\n\n` +
      `💰 Kiếm được: **${formattedEarnings}** KosCoin\n` +
      `🏦 Số dư mới: \`${totalBalance}\` KosCoin`
    )
    .setAuthor({ 
      name: interaction.user.username, 
      iconURL: interaction.user.displayAvatarURL() 
    })
    .setFooter({ 
      text: 'Quay lại sau 1 giờ để tiếp tục làm việc!', 
      iconURL: interaction.client.user.displayAvatarURL() 
    });

    await interaction.reply({
      embeds: [embed]
    });
  },
};