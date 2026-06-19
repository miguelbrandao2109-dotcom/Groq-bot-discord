const {
  Cliente,
  Eventos,
  ConstrutorComandoSlash,
  REST,
  Routes
} = require('@miguelbranda3/discord.jsbr');

const axios = require('axios');
const config = require('./config.json');

const bot = new Cliente({
  intents: [
    'Guilds',
    'GuildMessages',
    'MessageContent'
  ]
});

const comandos = [
  new ConstrutorComandoSlash()
    .setName('meu-id')
    .setDescription('Mostra o seu ID')
    .toJSON()
];

bot.quando(Eventos.Pronto, async () => {
  console.log(`✅ ${config.botNome} online`);
  console.log(`👑 Dono: ${config.ownerId}`);

  try {
    const rest = new REST({ version: '10' })
      .setToken(config.token);

    await rest.put(
      Routes.applicationCommands(config.clientId),
      { body: comandos }
    );

    console.log('✅ Comando /meu-id registrado');
  } catch (erro) {
    console.error('Erro ao registrar comandos:', erro);
  }
});

bot.quando(Eventos.InteracaoCriada, async (interacao) => {
  if (!interacao.isChatInputCommand()) return;

  if (interacao.commandName === 'meu-id') {
    await interacao.reply(
      `🆔 Seu ID é: ${interacao.user.id}`
    );
  }
});

bot.quando(Eventos.MensagemCriada, async (mensagem) => {  
  if (mensagem.author.bot) return;  
  
  try {  
    let pergunta = mensagem.content;  
  
    // Se mencionar o bot, remove a menção  
    if (mensagem.mentions.has(bot.user.id)) {  
      pergunta = pergunta  
        .replace(new RegExp(`<@!?${bot.user.id}>`, 'g'), '')  
        .trim();  
    }  
  
    const resposta = await axios.post(  
      'https://api.groq.com/openai/v1/chat/completions',  
      {  
        model: 'llama-3.3-70b-versatile',  
        messages: [  
          {  
            role: 'system',  
            content:`${config.botContent} Seu dono é ${config.donoName} seu nome é ${config.botNome}`  
          },  
          {  
            role: 'user',  
            content: pergunta  
          }  
        ]  
      },  
      {  
        headers: {  
          Authorization: `Bearer ${config.groqApiKey}`,  
          'Content-Type': 'application/json'  
        }  
      }  
    );  
  
    const texto = resposta.data.choices[0].message.content;  
  
    await mensagem.reply(texto);  
  
  } catch (erro) {  
    console.error(erro);  
    await mensagem.reply('❌ Ocorreu um erro.');  
  }  
}); 

bot.entrar(config.token);