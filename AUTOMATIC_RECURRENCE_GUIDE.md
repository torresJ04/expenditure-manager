# Guia de Transações Recorrentes Automáticas

## Como Funciona

O sistema agora **gera automaticamente** todas as transações recorrentes que deveriam ter ocorrido desde a data de início até hoje.

### Comportamento

1. **Criação da Transação Recorrente**
   - Quando você cria uma transação com tipo "Recorrente" e configura a frequência (diária, semanal ou mensal), o sistema salva essa transação como a transação "pai"
   - Esta transação "pai" contém toda a configuração de recorrência

2. **Geração Automática**
   - Toda vez que você abre o Dashboard ou a página de Transações, o sistema:
     * Verifica todas as transações recorrentes ativas
     * Calcula quais ocorrências já deveriam ter acontecido (da data inicial até hoje)
     * Gera automaticamente as transações "filhas" que ainda não existem
     * **NÃO gera duplicatas** - se uma transação já existe para aquela data, ela não é recriada

3. **Transações Filhas**
   - São cópias da transação pai criadas para cada ocorrência
   - Aparecem na lista de transações normalmente
   - Estão vinculadas à transação pai através do campo `parent_transaction_id`
   - **Importante**: Apenas a transação pai tem `is_recurring_active = 1`

## Exemplo Prático

### Salário Quinzenal (2x por mês)

**Configuração:**
- Tipo: Entrada (Income)
- Descrição: "Salário"
- Valor: R$ 2.500,00
- Data: 01/11/2024
- Recorrência: Mensal
- Intervalo: 1 mês
- Dias do mês: "1,15" (dia 1 e dia 15)
- Data final: (deixe em branco para recorrência infinita)

**Resultado:**
- Se hoje é 14/11/2024:
  * Transação do dia 01/11/2024 (já existe - é a transação pai)
  * Sistema gera automaticamente a transação do dia 15/11/2024 quando você carregar a página

- Se você abrir o app no dia 16/11/2024:
  * Transação do dia 01/11/2024 (pai)
  * Transação do dia 15/11/2024 (gerada automaticamente)

- No mês seguinte (01/12/2024):
  * Novas transações serão geradas para 01/12 e 15/12

### Pensão Semanal (Toda Quinta)

**Configuração:**
- Tipo: Entrada (Income)
- Descrição: "Pensão"
- Valor: R$ 250,00
- Data: 06/11/2024 (uma quinta-feira)
- Recorrência: Semanal
- Intervalo: 1 semana
- Dia da semana: Quinta-feira
- Data final: (deixe em branco)

**Resultado:**
- Se hoje é 14/11/2024:
  * Transação do dia 06/11/2024 (já existe - é a transação pai)
  * Sistema gera automaticamente a transação do dia 13/11/2024

- Se você abrir o app no dia 21/11/2024:
  * As transações dos dias 06/11, 13/11, e 20/11 estarão todas lá

**Quintas-feiras de Novembro 2024:**
- 06/11 (quinta)
- 13/11 (quinta)
- 20/11 (quinta)
- 27/11 (quinta)

## Verificando o Saldo

O saldo mostrado no Dashboard **inclui automaticamente** todas as transações geradas:

```
Exemplo (Pensão Semanal R$ 250,00):
- 06/11: R$ 250,00
- 13/11: R$ 250,00
Total até 14/11: R$ 500,00 ✓
```

Se o saldo mostra apenas R$ 250,00, significa que:
1. A transação não está configurada como recorrente
2. A configuração de recorrência está incorreta
3. A data de fim já passou

## Como Verificar se Está Funcionando

### Método 1: Verificar a Lista de Transações
1. Acesse a página "Transações"
2. Você deve ver **múltiplas entradas** para a mesma descrição
3. Cada entrada representa uma ocorrência da recorrência

### Método 2: Verificar o Saldo no Dashboard
1. Acesse o Dashboard
2. O saldo deve refletir **todas as ocorrências** até hoje
3. Exemplo: Se você tem uma entrada semanal de R$ 250 e já passaram 2 semanas, o saldo deve mostrar R$ 500

### Método 3: Verificar no Console (Desenvolvedores)
Abra o DevTools e procure por mensagens de log relacionadas à geração de transações recorrentes.

## Problemas Comuns

### "Criei uma recorrência semanal mas só aparece 1 transação"

**Possíveis causas:**
1. A data inicial é no futuro
2. A data final é muito próxima à data inicial
3. A transação não foi salva como "Recorrente"

**Solução:**
- Verifique na página de Transações se o tipo está marcado como "Recorrente"
- Feche e abra o app novamente para forçar a atualização
- Delete a transação e crie novamente, garantindo que selecionou "Recorrente"

### "O saldo não está correto"

**Solução:**
- Recarregue a página (F5)
- Navegue entre Dashboard e Transações para forçar a regeneração
- Verifique se não há transações duplicadas

### "Tenho transações duplicadas"

**Causa:** Isso não deveria acontecer, pois o sistema verifica duplicatas antes de criar.

**Solução:**
1. Delete as transações duplicadas manualmente
2. Se o problema persistir, reporte como bug

## Parando uma Recorrência

Para parar uma recorrência sem deletar as transações já criadas:

1. Vá até a página "Transações"
2. Encontre a transação recorrente (a primeira/mais antiga)
3. Clique no botão "Parar Recorrência" (ícone de Stop)
4. As transações futuras não serão mais geradas, mas as já existentes permanecerão

## Deletando uma Recorrência

Para deletar completamente uma recorrência:

1. Vá até a página "Transações"
2. Delete **CADA OCORRÊNCIA** individualmente
   - Ou delete a transação pai e depois as filhas

**Nota:** Ainda não há função "Deletar Todas as Ocorrências" para transações recorrentes (diferente das parcelas de cartão de crédito), mas isso pode ser adicionado no futuro.

## Limitações Atuais

1. **Máximo de 1000 Ocorrências**: Por segurança, o sistema não gera mais de 1000 ocorrências de uma vez
2. **Apenas Passado e Presente**: O sistema só gera transações até hoje - transações futuras são geradas conforme o tempo passa
3. **Sem Edição de Filhas**: Você não pode editar transações "filhas" individualmente - apenas a transação "pai"

## Tecnicamente

### Estrutura de Dados

**Transação Pai (Recorrente):**
```
{
  id: 1,
  description: "Pensão",
  amount: 250.00,
  transaction_date: "2024-11-06",
  recurrence_type: "recurring",
  is_recurring_active: 1,
  recurrence_frequency: "weekly",
  recurrence_interval: 1,
  recurrence_day_of_week: 4, // 4 = quinta-feira
  parent_transaction_id: null
}
```

**Transações Filhas:**
```
{
  id: 2,
  description: "Pensão",
  amount: 250.00,
  transaction_date: "2024-11-13",
  recurrence_type: "recurring",
  is_recurring_active: 0, // Sempre 0 para filhas
  parent_transaction_id: 1,
  // recurrence_* fields são nulos nas filhas
}
```

### Algoritmo de Geração

1. Buscar todas as transações com `recurrence_type = 'recurring'` e `is_recurring_active = 1` e `parent_transaction_id IS NULL`
2. Para cada transação pai:
   - Pegar a configuração de recorrência
   - Calcular todas as datas de ocorrência desde `transaction_date` até hoje
   - Para cada data:
     * Verificar se já existe uma transação filha para essa data
     * Se não existir, criar uma nova transação filha

3. Retornar o número de transações geradas

## Suporte

Se você encontrar problemas ou tiver sugestões, consulte os logs do console ou abra uma issue no GitHub.

