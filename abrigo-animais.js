// Desenvolvido por Arthur Pacheco, Estudante de Análise e Desenvolvimento de Sistemas. PUCRS.
// GitHub: github.com/arthurdudi
class AbrigoAnimais {
  // Optei por encapsular todos os dados e regras dentro desta classe
  // para manter a coesão e permitir evoluções futuras (ex.: novas regras)
  // sem espalhar lógica por vários lugares.
  constructor() {
    this.animais = {
      'Rex': { tipo: 'cão', brinquedos: ['RATO', 'BOLA'] },
      'Mimi': { tipo: 'gato', brinquedos: ['BOLA', 'LASER'] },
      'Fofo': { tipo: 'gato', brinquedos: ['BOLA', 'RATO', 'LASER'] },
      'Zero': { tipo: 'gato', brinquedos: ['RATO', 'BOLA'] },
      'Bola': { tipo: 'cão', brinquedos: ['CAIXA', 'NOVELO'] },
      'Bebe': { tipo: 'cão', brinquedos: ['LASER', 'RATO', 'BOLA'] },
      'Loco': { tipo: 'jabuti', brinquedos: ['SKATE', 'RATO'] }
    };
    
    this.brinquedosValidos = ['RATO', 'BOLA', 'LASER', 'CAIXA', 'NOVELO', 'SKATE'];
  }

  // Eu centralizei a orquestração da solução neste método, que recebe as três
  // entradas em formato de texto e devolve a estrutura pedida (lista ordenada ou erro).
  // Aqui eu apenas coordeno: valido entradas, processo animais na ordem e aplico as regras.
  encontraPessoas(brinquedosPessoa1, brinquedosPessoa2, ordemAnimais) {
    // Parse inputs
    const brinquedos1 = brinquedosPessoa1.split(',').map(b => b.trim());
    const brinquedos2 = brinquedosPessoa2.split(',').map(b => b.trim());
    const animais = ordemAnimais.split(',').map(a => a.trim());

    // Validate toys
    // Decidi validar primeiro os brinquedos porque qualquer erro aqui já
    // inviabiliza o processamento (ex.: duplicidade ou item inválido).
    const validacaoBrinquedos1 = this.validarBrinquedos(brinquedos1);
    if (validacaoBrinquedos1.erro) return validacaoBrinquedos1;
    
    const validacaoBrinquedos2 = this.validarBrinquedos(brinquedos2);
    if (validacaoBrinquedos2.erro) return validacaoBrinquedos2;

    // Validate animals
    // Em seguida, valido a lista de animais (duplicados ou inexistentes)
    // para garantir que o fluxo opere apenas com entradas conhecidas.
    const validacaoAnimais = this.validarAnimais(animais);
    if (validacaoAnimais.erro) return validacaoAnimais;

    // Track adoptions
    // Eu uso estas estruturas para acompanhar quem já adotou quais animais,
    // pois algumas regras dependem do histórico (máximo de 3 e restrição de gatos).
    const adocoes = { pessoa1: [], pessoa2: [] };
    const resultado = [];

    // Process each animal in order
    // Decidi iterar na ordem de entrada e, para cada animal, aplicar as regras.
    for (const nomeAnimal of animais) {
      const animal = this.animais[nomeAnimal];
      const adotado = this.processarAnimal(nomeAnimal, animal, brinquedos1, brinquedos2, adocoes);
      resultado.push(adotado);
    }

    // Sort alphabetically
    // Conforme a especificação, a saída deve ser ordenada alfabeticamente pelo nome do animal.
    resultado.sort();

    return { lista: resultado };
  }

  // Para brinquedos, eu asseguro duas coisas: não pode ter duplicidade
  // e todos os valores devem ser do conjunto permitido.
  validarBrinquedos(brinquedos) {
    // Check for duplicates
    const unicos = new Set(brinquedos);
    if (unicos.size !== brinquedos.length) {
      return { erro: 'Brinquedo inválido' };
    }

    // Check if all toys are valid
    for (const brinquedo of brinquedos) {
      if (!this.brinquedosValidos.includes(brinquedo)) {
        return { erro: 'Brinquedo inválido' };
      }
    }

    return { erro: null };
  }

  // Para animais, aplico validação análoga à dos brinquedos: sem duplicidades
  // e todos os nomes devem existir no cadastro do abrigo.
  validarAnimais(animais) {
    // Check for duplicates
    const unicos = new Set(animais);
    if (unicos.size !== animais.length) {
      return { erro: 'Animal inválido' };
    }

    // Check if all animals are valid
    for (const animal of animais) {
      if (!this.animais[animal]) {
        return { erro: 'Animal inválido' };
      }
    }

    return { erro: null };
  }

  // Aqui concentro a regra principal de decisão para cada animal.
  // Eu separei o caso do Loco porque ele tem uma regra especial
  // (não liga à ordem e precisa de companhia).
  processarAnimal(nomeAnimal, animal, brinquedos1, brinquedos2, adocoes) {
    // Special case for Loco (jabuti)
    if (animal.tipo === 'jabuti') {
      return this.processarLoco(nomeAnimal, animal, brinquedos1, brinquedos2, adocoes);
    }

    // Check if person can adopt (has all toys in order)
    // Usei subsequência (two-pointers) para permitir intercalar brinquedos
    // indesejados entre os desejados, respeitando a ordem exigida pelo animal.
    const podePessoa1 = this.podeAdotar(animal.brinquedos, brinquedos1);
    const podePessoa2 = this.podeAdotar(animal.brinquedos, brinquedos2);

    // If both can adopt, nobody gets the animal
    // Segui a regra: empate leva o animal a permanecer no abrigo.
    if (podePessoa1 && podePessoa2) {
      return `${nomeAnimal} - abrigo`;
    }

    // If only one can adopt
    if (podePessoa1 && !podePessoa2) {
      // Check if person already has 3 animals
      // Antes de atribuir, verifico o limite de 3 para a pessoa 1.
      if (adocoes.pessoa1.length >= 3) {
        return `${nomeAnimal} - abrigo`;
      }
      
      // Check if it's a cat and person already has a cat
      // Interpretei "gatos não dividem seus brinquedos" como uma restrição
      // de convívio: a mesma pessoa não pode ficar com mais de um gato.
      if (animal.tipo === 'gato' && this.temGato(adocoes.pessoa1)) {
        return `${nomeAnimal} - abrigo`;
      }
      
      adocoes.pessoa1.push(nomeAnimal);
      return `${nomeAnimal} - pessoa 1`;
    }

    if (podePessoa2 && !podePessoa1) {
      // Check if person already has 3 animals
      // Mesma regra de limite, aplicada à pessoa 2.
      if (adocoes.pessoa2.length >= 3) {
        return `${nomeAnimal} - abrigo`;
      }
      
      // Check if it's a cat and person already has a cat
      // Impedir que a pessoa 2 tenha mais de um gato.
      if (animal.tipo === 'gato' && this.temGato(adocoes.pessoa2)) {
        return `${nomeAnimal} - abrigo`;
      }
      
      adocoes.pessoa2.push(nomeAnimal);
      return `${nomeAnimal} - pessoa 2`;
    }

    // Neither can adopt
    // Quando ninguém atende às condições, o animal permanece no abrigo.
    return `${nomeAnimal} - abrigo`;
  }

  // O Loco não se importa com a ordem, mas precisa ter companhia (ou seja,
  // já deve existir outro animal adotado por alguém). Para ele, verifico apenas
  // a presença dos brinquedos (sem ordem) e respeito o limite de 3 por pessoa.
  processarLoco(nomeAnimal, animal, brinquedos1, brinquedos2, adocoes) {
    // Loco needs another animal as company and doesn't care about toy order
    const temBrinquedos1 = this.temTodosBrinquedos(animal.brinquedos, brinquedos1);
    const temBrinquedos2 = this.temTodosBrinquedos(animal.brinquedos, brinquedos2);

    // Check if there are other animals already adopted
    const totalAdotados = adocoes.pessoa1.length + adocoes.pessoa2.length;
    
    if (totalAdotados === 0) {
      return `${nomeAnimal} - abrigo`;
    }

    // If both can adopt, nobody gets Loco
    // Empate também mantém o Loco no abrigo.
    if (temBrinquedos1 && temBrinquedos2) {
      return `${nomeAnimal} - abrigo`;
    }

    // If only one can adopt
    if (temBrinquedos1 && !temBrinquedos2) {
      if (adocoes.pessoa1.length >= 3) {
        return `${nomeAnimal} - abrigo`;
      }
      adocoes.pessoa1.push(nomeAnimal);
      return `${nomeAnimal} - pessoa 1`;
    }

    if (temBrinquedos2 && !temBrinquedos1) {
      if (adocoes.pessoa2.length >= 3) {
        return `${nomeAnimal} - abrigo`;
      }
      adocoes.pessoa2.push(nomeAnimal);
      return `${nomeAnimal} - pessoa 2`;
    }

    return `${nomeAnimal} - abrigo`;
  }

  // Aqui eu implemento a checagem de subsequência: percorro os brinquedos
  // da pessoa e avanço o índice quando encontro o próximo brinquedo desejado.
  // Se eu consumir todos os brinquedos desejados na ordem, a pessoa pode adotar.
  podeAdotar(brinquedosNecessarios, brinquedosPessoa) {
    // Check if person has all required toys in the correct order
    let indiceBrinquedo = 0;
    
    for (const brinquedo of brinquedosPessoa) {
      if (indiceBrinquedo < brinquedosNecessarios.length && 
          brinquedo === brinquedosNecessarios[indiceBrinquedo]) {
        indiceBrinquedo++;
      }
    }
    
    return indiceBrinquedo === brinquedosNecessarios.length;
  }

  // Esta versão ignora ordem (útil para o Loco). Eu uso every + includes
  // porque a lista de brinquedos do animal é pequena e legível.
  temTodosBrinquedos(brinquedosNecessarios, brinquedosPessoa) {
    // Check if person has all required toys (order doesn't matter for Loco)
    return brinquedosNecessarios.every(brinquedo => brinquedosPessoa.includes(brinquedo));
  }

  // Função utilitária para descobrir se uma pessoa já adotou algum gato.
  temGato(animaisAdotados) {
    return animaisAdotados.some(animal => this.animais[animal].tipo === 'gato');
  }
}

export { AbrigoAnimais as AbrigoAnimais };
