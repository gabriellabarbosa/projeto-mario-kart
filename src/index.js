// sistema de itens escalável
const ITEMS = {
    casco: { damage: 1, emoji: "🐢" },
    bomba: { damage: 2, emoji: "💣" }
}

// lista de personagens base
const CHARACTERS_DATA = [
    { nome: "Mario", velocidade: 4, manobrabilidade: 3, poder: 3 },
    { nome: "Luigi", velocidade: 3, manobrabilidade: 4, poder: 4 },
    { nome: "Peach", velocidade: 3, manobrabilidade: 4, poder: 2 },
    { nome: "Yoshi", velocidade: 2, manobrabilidade: 4, poder: 3 },
    { nome: "Donkey Kong", velocidade: 2, manobrabilidade: 2, poder: 5 },
    { nome: "Bowser", velocidade: 5, manobrabilidade: 2, poder: 5 }
]

function createCharacter(data) {
    return {
        NOME: data.nome,
        VELOCIDADE: data.velocidade,
        MANOBRABILIDADE: data.manobrabilidade,
        PODER: data.poder,
        PONTOS: 0
    }
}

function rollDice(){
    return Math.floor(Math.random() * 6) + 1;
}

function getRandomBlock() {
    let random = Math.random()
    let result 

    switch (true) {
        case random < 0.33:
            result = "RETA"
            break;
        case random < 0.66:
            result = "CURVA"
            break;
        default:
            result = "CONFRONTO"
    }

    return result
}

function logRollResult(characterName, block, diceResult, attribute) {
    return console.log(`${characterName} 🎲 rolou um dado de ${block} ${diceResult} + ${attribute} = ${diceResult + attribute}`)
}

function getRandomItem() {
    const keys = Object.keys(ITEMS);
    return keys[Math.floor(Math.random() * keys.length)];
}

const readline = require("readline");

function askQuestion(question) {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise(resolve =>
        rl.question(question, ans => {
            rl.close();
            resolve(ans);
        })
    );
}

async function choosePlayer() {
    const playableCharacters = CHARACTERS_DATA.filter(c => c.nome !== "Bowser");
    console.log("Escolha seu personagem:\n");

    playableCharacters.forEach((c, index) => {
        console.log(`${index + 1} - ${c.nome}`);
    });

    let index;

    while (true) {
        const answer = await askQuestion("\nDigite o número do personagem: ");
        index = Number(answer) - 1;

        if (playableCharacters[index]) break;
            console.log("Escolha inválida! Tente novamente.");
    }
    return createCharacter(playableCharacters[index]);
}

function handleConfrontation(winner, loser) {
    if (loser.PONTOS <= 0) {
        console.log(`${winner.NOME} venceu, mas ${loser.NOME} já está zerado!`);
        return;
    }

    const itemKey = getRandomItem();
    const item = ITEMS[itemKey];

    console.log(`${winner.NOME} venceu usando ${itemKey.toUpperCase()} ${item.emoji}`);
    loser.PONTOS = Math.max(0, loser.PONTOS - item.damage);
}

async function playRaceEngine(character1, character2) {
    for(let round = 1; round <= 5; round++) {
        console.log(`🏁 Rodada ${round}`)

        // sortear bloco
        let block = await getRandomBlock()
        console.log(`Bloco: ${block}`)

        // rolar os dados
        let diceResult1 = await rollDice()
        let diceResult2 = await rollDice()

        // teste de habilidade
        let totalTestSkill1 = 0;
        let totalTestSkill2 = 0;

        if(block == "RETA"){
            totalTestSkill1 = diceResult1 + character1.VELOCIDADE;
            totalTestSkill2 = diceResult2 + character2.VELOCIDADE;

            await logRollResult(character1.NOME, "velocidade", diceResult1, character1.VELOCIDADE)
            await logRollResult(character2.NOME, "velocidade", diceResult2, character2.VELOCIDADE)
        }
        if(block == "CURVA"){
            totalTestSkill1 = diceResult1 + character1.MANOBRABILIDADE;
            totalTestSkill2 = diceResult2 + character2.MANOBRABILIDADE;

            await logRollResult(character1.NOME, "manobrabilidade", diceResult1, character1.MANOBRABILIDADE)
            await logRollResult(character2.NOME, "manobrabilidade", diceResult2, character2.MANOBRABILIDADE)
        }
        if(block == "CONFRONTO"){
            let powerResult1 = diceResult1 + character1.PODER;
            let powerResult2 = diceResult2 + character2.PODER;

            console.log(`${character1.NOME} confrontou com ${character2.NOME}! 🥊`);

            await logRollResult(character1.NOME, "poder", diceResult1, character1.PODER)
            await logRollResult(character2.NOME, "poder", diceResult2, character2.PODER)

            if (powerResult1 > powerResult2) handleConfrontation(character1, character2);
            else if (powerResult2 > powerResult1) handleConfrontation(character2, character1);
            else console.log("Empate no confronto!");
        }

        // verificando o vencedor
        if (totalTestSkill1 > totalTestSkill2) {
            console.log(`${character1.NOME} marcou um ponto!`);
            character1.PONTOS++;
        } else if (totalTestSkill2 > totalTestSkill1) {
            console.log(`${character2.NOME} marcou um ponto!`);
            character2.PONTOS++;
        }

        console.log("-----------------------------");
    }
}

async function declareWinner(character1, character2) {
    console.log("Resultado final:")
    console.log(`${character1.NOME}: ${character1.PONTOS} ponto(s)`)
    console.log(`${character2.NOME}: ${character2.PONTOS} ponto(s)`)

    if(character1.PONTOS > character2.PONTOS)
        console.log(`\n${character1.NOME} venceu a corrida! Parabéns! 🏆`)
    else if(character2.PONTOS > character1.PONTOS)
        console.log(`\n${character2.NOME} venceu a corrida! Tente novamente na próxima! :(`)  
    else 
        console.log("A corrida terminou em empate.") 
}

(async function main () {
    const player = await choosePlayer();
    const bowser = createCharacter(CHARACTERS_DATA.find(c => c.nome === "Bowser"));

    console.log(`\n🏁🚨 Corrida entre ${player.NOME} e ${bowser.NOME} começando... \n`);

    await playRaceEngine(player, bowser);
    await declareWinner(player, bowser);
})();