# Lógica de Faturamento de Cartão de Crédito

## Visão Geral

O sistema implementa a lógica correta de faturamento de cartões de crédito brasileiros, considerando o **dia de fechamento da fatura** para determinar em qual mês cada parcela será cobrada.

## Conceitos Importantes

### Dia de Fechamento (Closing Day)
O dia do mês em que a fatura "fecha" e todas as compras feitas até esse dia entram na fatura atual.

### Dia de Vencimento (Due Day)
O dia em que a fatura deve ser paga.

### Melhor Dia para Comprar (Best Purchase Day)
O dia imediatamente após o fechamento da fatura anterior. É o melhor dia porque você tem o maior prazo possível até o pagamento.

## Regra de Faturamento

### Regra Principal
**Se a compra é feita APÓS o dia de fechamento, ela entra na PRÓXIMA fatura.**
**Se a compra é feita ANTES OU NO dia de fechamento, ela entra na fatura ATUAL.**

## Exemplos Práticos

### Exemplo 1: Compra após o fechamento

**Configuração do Cartão:**
- Dia de Fechamento: 9
- Dia de Vencimento: 14

**Compra:**
- Data: 14/07/2024
- Valor: R$ 73,33
- Parcelas: 18x

**Resultado:**
- Dia 14 é DEPOIS do dia 9 (fechamento)
- Primeira parcela entra na fatura que fecha em **09/08/2024**
- Parcelas aparecem a partir de **14/08/2024**

**Cronograma das Parcelas:**
```
Parcela 1:  14/08/2024 → Fatura fecha 09/09, vence 14/09
Parcela 2:  14/09/2024 → Fatura fecha 09/10, vence 14/10
Parcela 3:  14/10/2024 → Fatura fecha 09/11, vence 14/11
...
Parcela 18: 14/01/2026 → Fatura fecha 09/02, vence 14/02
```

### Exemplo 2: Compra antes do fechamento

**Configuração do Cartão:**
- Dia de Fechamento: 9
- Dia de Vencimento: 14

**Compra:**
- Data: 05/07/2024
- Valor: R$ 100,00
- Parcelas: 12x

**Resultado:**
- Dia 5 é ANTES do dia 9 (fechamento)
- Primeira parcela entra na fatura que fecha em **09/07/2024**
- Parcelas aparecem a partir de **05/07/2024**

**Cronograma das Parcelas:**
```
Parcela 1:  05/07/2024 → Fatura fecha 09/07, vence 14/07
Parcela 2:  05/08/2024 → Fatura fecha 09/08, vence 14/08
Parcela 3:  05/09/2024 → Fatura fecha 09/09, vence 14/09
...
Parcela 12: 05/06/2025 → Fatura fecha 09/06, vence 14/06
```

### Exemplo 3: Compra no dia do fechamento

**Configuração do Cartão:**
- Dia de Fechamento: 9
- Dia de Vencimento: 14

**Compra:**
- Data: 09/07/2024
- Valor: R$ 200,00
- Parcelas: 6x

**Resultado:**
- Dia 9 é IGUAL ao dia 9 (fechamento)
- Primeira parcela entra na fatura que fecha em **09/07/2024**
- Parcelas aparecem a partir de **09/07/2024**

**Cronograma das Parcelas:**
```
Parcela 1: 09/07/2024 → Fatura fecha 09/07, vence 14/07
Parcela 2: 09/08/2024 → Fatura fecha 09/08, vence 14/08
Parcela 3: 09/09/2024 → Fatura fecha 09/09, vence 14/09
Parcela 4: 09/10/2024 → Fatura fecha 09/10, vence 14/10
Parcela 5: 09/11/2024 → Fatura fecha 09/11, vence 14/11
Parcela 6: 09/12/2024 → Fatura fecha 09/12, vence 14/12
```

## Implementação Técnica

### Função Principal: `calculateInstallmentDate`

```typescript
export function calculateInstallmentDate(
  purchaseDate: Date,
  closingDay: number,
  installmentIndex: number
): Date {
  const result = new Date(purchaseDate)
  const purchaseDay = result.getDate()
  
  // Se a compra foi feita DEPOIS do dia de fechamento,
  // a primeira parcela entra na próxima fatura (mês seguinte)
  if (purchaseDay > closingDay) {
    result.setMonth(result.getMonth() + 1)
  }
  
  // Adiciona os meses da parcela (0 para primeira, 1 para segunda, etc)
  result.setMonth(result.getMonth() + installmentIndex)
  
  return result
}
```

### Uso no Sistema

Quando o usuário cria uma compra parcelada no cartão de crédito:

1. O sistema identifica qual cartão foi selecionado
2. Busca o `closing_day` do cartão
3. Para cada parcela, chama `calculateInstallmentDate(purchaseDate, closingDay, index)`
4. Cria a transação com a data calculada

### Outros Métodos de Pagamento

Para métodos de pagamento que **NÃO** são cartão de crédito (débito, PIX, transferência, boleto):
- As parcelas são criadas simplesmente somando 1 mês à data anterior
- Não há lógica de faturamento

## Interface do Usuário

### Alerta Informativo

Ao criar uma compra parcelada no cartão, o sistema exibe um alerta:

**Se a compra é após o fechamento:**
```
⚠️ Como a compra é após o dia 9 (fecha fatura), 
a primeira parcela entrará na fatura do próximo mês.
```

**Se a compra é antes/no fechamento:**
```
✓ A compra é antes do dia 9 (fecha fatura), 
então a primeira parcela entrará na fatura do mês atual.
```

## Benefícios

1. **Precisão**: As parcelas aparecem na fatura correta
2. **Planejamento**: O usuário sabe exatamente quando cada parcela será cobrada
3. **Realismo**: Comportamento idêntico aos cartões reais
4. **Transparência**: Alertas informam o usuário sobre o cálculo

## Testes

### Caso de Teste 1
- Cartão: Fecha dia 9
- Compra: 14/07/2024, 18x de R$ 73,33
- ✅ Primeira parcela: 14/08/2024

### Caso de Teste 2
- Cartão: Fecha dia 9
- Compra: 08/07/2024, 12x de R$ 100,00
- ✅ Primeira parcela: 08/07/2024

### Caso de Teste 3
- Cartão: Fecha dia 15
- Compra: 20/05/2024, 10x de R$ 50,00
- ✅ Primeira parcela: 20/06/2024

## Arquivos Modificados

- `src/utils/creditCardUtils.ts` - Funções de cálculo
- `src/pages/Transactions/Transactions.tsx` - Integração na UI
- Lógica aplica-se apenas a parcelas em cartão de crédito

---

**Última atualização:** Commit da lógica de faturamento de cartão de crédito

