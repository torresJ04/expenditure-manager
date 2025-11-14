# Guia de Recorrência Avançada

## 🎉 Nova Funcionalidade!

Agora você pode criar transações recorrentes com padrões personalizados:
- **Diária**: Todo dia ou a cada N dias
- **Semanal**: Toda semana em um dia específico
- **Mensal**: Todo mês em dias específicos (inclusive 2x no mês!)

## 📝 Como Usar

### 1. Salário 2x no Mês

**Cenário**: Você recebe salário nos dias 1 e 15 de cada mês.

**Passos**:
1. Vá em **Transações** → **Adicionar Transação**
2. Tipo: **Entrada** (ícone de seta para cima)
3. Descrição: `Salário`
4. Valor: `R$ 3.000,00`
5. Data: Selecione o primeiro dia (ex: `01/12/2025`)
6. Categoria: `Salary` ou a categoria de entrada que preferir
7. Tipo de Recorrência: **Recorrente** ✓
8. Configure a recorrência:
   - **Frequência**: `Mensal`
   - **Repetir a cada**: `1 meses`
   - **Dias do Mês**: `1,15` ← IMPORTANTE!
   - **Data de Término**: Deixe em branco (ou escolha quando parar)
9. Clique em **Salvar**

**Resultado**: 
- O app salvará a configuração
- Você verá a transação com um ícone de recorrência
- As próximas ocorrências serão nos dias 1 e 15 de cada mês

### 2. Pensão Semanal

**Cenário**: Você recebe pensão toda sexta-feira.

**Passos**:
1. **Adicionar Transação**
2. Tipo: **Entrada**
3. Descrição: `Pensão Alimentícia`
4. Valor: `R$ 500,00`
5. Data: Selecione uma sexta-feira (ex: `14/11/2025`)
6. Tipo de Recorrência: **Recorrente**
7. Configure:
   - **Frequência**: `Semanal`
   - **Repetir a cada**: `1 semanas`
   - **Dia da Semana**: `Sexta-feira` ← Auto-detectado!
   - **Data de Término**: Opcional
8. Salvar

**Resultado**:
- Transação se repetirá toda sexta-feira
- Automático, sem precisar criar manualmente

### 3. Despesa Quinzenal

**Cenário**: Mensalidade de academia cobrada a cada 15 dias.

**Passos**:
1. **Adicionar Transação**
2. Tipo: **Saída**
3. Descrição: `Academia`
4. Valor: `R$ 80,00`
5. Data: `15/11/2025`
6. Tipo de Recorrência: **Recorrente**
7. Configure:
   - **Frequência**: `Diária`
   - **Repetir a cada**: `15 dias`
   - **Data de Término**: Opcional
8. Salvar

### 4. Conta Mensal

**Cenário**: Conta de luz que vence todo dia 10.

**Passos**:
1. Tipo: **Saída**
2. Descrição: `Conta de Luz`
3. Valor: `R$ 150,00` (estimado)
4. Data: `10/11/2025`
5. Tipo de Recorrência: **Recorrente**
6. Configure:
   - **Frequência**: `Mensal`
   - **Repetir a cada**: `1 meses`
   - **Dias do Mês**: `10` (ou deixe vazio, usará a data escolhida)
7. Salvar

## 🎯 Campos Explicados

### Frequência
- **Diária**: Repete a cada N dias
- **Semanal**: Repete em um dia específico da semana
- **Mensal**: Repete em dia(s) específico(s) do mês

### Repetir a cada
- **Frequência Diária**: Número de dias entre cada ocorrência
- **Frequência Semanal**: Número de semanas entre cada ocorrência
- **Frequência Mensal**: Número de meses entre cada ocorrência

### Dia da Semana (apenas para Semanal)
- Domingo (0) até Sábado (6)
- **Auto-detectado** com base na data escolhida!

### Dias do Mês (apenas para Mensal)
- **Um dia**: Digite apenas o número (ex: `15`)
- **Múltiplos dias**: Separe por vírgula (ex: `1,15` ou `5,15,25`)
- **Para salário 2x/mês**: Use `1,15` ou os dias que você recebe
- Se deixar vazio, usará o dia da data escolhida

### Data de Término (Opcional)
- **Deixe em branco**: Transação se repete indefinidamente
- **Escolha uma data**: Transação para de repetir após essa data
- Útil para contratos temporários ou promoções

## 💡 Dicas

### Salário com 13º
- Crie uma transação recorrente normal para o salário mensal
- Quando chegar dezembro, adicione o 13º como transação única

### Ajustar Valor
- Transações recorrentes são modelos/templates
- Para ajustar um valor específico, você precisará editar a transação individual
- Ou parar a recorrência e criar uma nova com o novo valor

### Parar Recorrência
- Clique no botão de **Parar** (Stop) na transação recorrente
- Ou defina uma **Data de Término** ao editar

## 📊 Visualização

Na lista de transações, você verá:
- Ícone de **Repeat** para transações recorrentes
- Descrição automática (ex: "Mensalmente nos dias 1, 15")
- Badge indicando o tipo de recorrência

## ⚠️ Importante

### Banco de Dados
- **NADA foi deletado!** Todas as suas transações existentes estão seguras
- Novos campos foram **adicionados** com segurança (ALTER TABLE)
- Transações antigas continuam funcionando normalmente
- 100% retrocompatível

### Criação de Transações
- Por enquanto, a transação recorrente é salva como **configuração**
- As ocorrências futuras serão geradas automaticamente pelo app
- Você verá a transação "mãe" na lista com os detalhes da recorrência

## 🚀 Exemplos Reais

### Exemplo 1: Freelancer
```
Descrição: Projeto Cliente X
Valor: R$ 2.500,00
Frequência: Mensal
Dias do Mês: 5
Término: 05/06/2026 (fim do contrato)
```

### Exemplo 2: Pensão Alimentícia
```
Descrição: Pensão
Valor: R$ 600,00
Frequência: Semanal
Dia: Sexta-feira
Intervalo: 1 semana
Término: (vazio - indefinido)
```

### Exemplo 3: Assinatura com Trial
```
Descrição: Netflix
Valor: R$ 39,90
Frequência: Mensal
Dia: 15
Término: 15/03/2026 (cancelar depois)
```

## 📝 Próximos Passos

1. **Teste agora**: Crie uma transação recorrente
2. **Experimente**: Teste com diferentes frequências
3. **Ajuste**: Edite ou pare recorrências conforme necessário

## ❓ Dúvidas Comuns

**Q: Posso ter mais de 2 dias no mês?**  
A: Sim! Digite quantos quiser separados por vírgula: `1,10,15,25`

**Q: Como faço para salário que varia?**  
A: Salve o valor médio na recorrência e ajuste manualmente quando necessário

**Q: Posso mudar a configuração depois?**  
A: Sim, basta editar a transação recorrente

**Q: E se eu quiser pular um mês?**  
A: Por enquanto, você pode deletar aquela ocorrência específica quando ela aparecer

---

**Pronto para usar!** Crie sua primeira transação recorrente agora! 🎉

