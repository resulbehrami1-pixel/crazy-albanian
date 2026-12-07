
const { Client, GatewayIntentBits, PermissionsBitField } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers
  ]
});

const PREFIX = '?';

client.once('ready', () => {
  console.log(`CRAZY ALBANIAN BOT online: ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guild) return;
  if (!message.content.startsWith(PREFIX)) return;
  await message.delete().catch(() => {});
  const args = message.content.slice(PREFIX.length).trim().split(/\s+/);
  const command = args.shift()?.toLowerCase();

  const hasPermission = (permission) =>
    message.member.permissions.has(permission);

  if (command === 'help') {
    return message.reply(
      '**CRAZY ALBANIAN COMMANDS**\n' +
      '`?help` - Komandat\n' +
      '`?ping` - Kontrollo botin\n' +
      '`?clear 10` - Pastro mesazhet\n' +
      '`?kick @user` - Largo anëtarin\n' +
      '`?ban @user` - Përjashto anëtarin\n' +
      '`?mute @user` - Vendos timeout'
    );
  }

  if (command === 'ping') {
    return message.reply(`Pong! ${client.ws.ping}ms`);
  }

  if (command === 'clear') {
    if (!hasPermission(PermissionsBitField.Flags.ManageMessages))
      return message.reply('Nuk ke leje për këtë komandë.');

    const amount = Number(args[0]);

    if (!Number.isInteger(amount) || amount < 1 || amount > 100)
      return message.reply('Përdor: ?clear 10 (maksimumi 100)');

    try {
      const deleted = await message.channel.bulkDelete(amount + 1, true);
      return message.channel.send(`U pastruan ${deleted.size - 1} mesazhe.`);
    } catch {
      return message.reply('Nuk mund të pastrohen mesazhet.');
    }
  }

  if (command === 'kick') {
    if (!hasPermission(PermissionsBitField.Flags.KickMembers))
      return message.reply('Nuk ke leje për këtë komandë.');

    const member = message.mentions.members.first();
    if (!member) return message.reply('Përdor: ?kick @user');

    if (!member.kickable)
      return message.reply('Nuk mund ta largoj këtë anëtar.');

    await member.kick();
    return message.reply(`${member.user.tag} u largua nga serveri.`);
  }

  if (command === 'ban') {
    if (!hasPermission(PermissionsBitField.Flags.BanMembers))
      return message.reply('Nuk ke leje për këtë komandë.');

    const member = message.mentions.members.first();
    if (!member) return message.reply('Përdor: ?ban @user');

    if (!member.bannable)
      return message.reply('Nuk mund ta përjashtoj këtë anëtar.');

    await member.ban();
    return message.reply(`${member.user.tag} u përjashtua nga serveri.`);
  }

  if (command === 'mute') {
    if (!hasPermission(PermissionsBitField.Flags.ModerateMembers))
      return message.reply('Nuk ke leje për këtë komandë.');

    const member = message.mentions.members.first();
    if (!member) return message.reply('Përdor: ?mute @user');

    if (!member.moderatable)
      return message.reply('Nuk mund ta vendos në timeout.');

    await member.timeout(10 * 60 * 1000, 'Moderim nga CRAZY ALBANIAN');
    return message.reply(`${member.user.tag} mori timeout për 10 minuta.`);
  }
});

client.login(process.env.DISCORD_TOKEN);
