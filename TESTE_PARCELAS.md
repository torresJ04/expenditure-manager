# Guia de Teste - Parcelas com Datas Corretas

## Problema Anterior
- **Input date**: "2025-11-02" (formato do input HTML)
- **Parsing bugado**: `new Date("2025-11-02")` causava problemas de timezone
- **Resultado**: Datas incorretas nas parcelas

## Correção Aplicada
Agora fazemos parsing manual da string para evitar timezone:
```typescript
const [year, month, day] = "2025-11-02".split('-').map(Number)
const baseDate = new Date(year, month - 1, day) // Cria data local, não UTC
```

## Como Testar Agora

### 1. Delete as Parcelas Antigas
Como você já criou parcelas com as datas erradas, precisa deletá-las:
- Vá em **Transações**
- Encontre o grupo "Adobe CC"
- Clique no botão de **vassoura** (DeleteSweep) para deletar todas as 12 parcelas
- Confirme a exclusão

### 2. Crie Nova Compra Parcelada
Agora teste com a correção:

**Dados do Teste:**
- Descrição: `Adobe CC Teste`
- Data: `2025-11-02` (2 de novembro de 2025)
- Categoria: Assinaturas
- Tipo: Parcelada
- Valor da Parcela: `R$ 80,00`
- Número de Parcelas: `12`
- Método: Cartão de Crédito
- Cartão: Mercado Pago (fecha dia 9)

**Resultado Esperado:**
Como você está comprando no dia **2** e o cartão fecha dia **9**:
- ✓ Alerta deve dizer: "A compra é ANTES do dia 9, então a primeira parcela entrará na fatura do mês atual"
- ✓ Primeira parcela: **02/11/2025** (novembro)
- ✓ Segunda parcela: **02/12/2025** (dezembro)
- ✓ Terceira parcela: **02/01/2026** (janeiro)
- E assim por diante, sempre dia **2**

### 3. Teste com Data Após o Fechamento
Faça outro teste:

**Dados do Teste:**
- Descrição: `Netflix Teste`
- Data: `2025-11-14` (14 de novembro de 2025)
- Valor da Parcela: `R$ 50,00`
- Número de Parcelas: `6`
- Método: Cartão de Crédito
- Cartão: Mercado Pago (fecha dia 9)

**Resultado Esperado:**
Como você está comprando no dia **14** e o cartão fecha dia **9**:
- ⚠️ Alerta deve dizer: "A compra é APÓS o dia 9, então a primeira parcela entrará na fatura do próximo mês"
- ✓ Primeira parcela: **14/12/2025** (dezembro, não novembro!)
- ✓ Segunda parcela: **14/01/2026** (janeiro)
- ✓ Terceira parcela: **14/02/2026** (fevereiro)
- E assim por diante, sempre dia **14**

## Verificação

### Como Expandir e Ver as Parcelas
1. Na lista de transações, clique no card do grupo de parcelas
2. Você verá todas as parcelas listadas com suas datas
3. Cada linha deve mostrar:
   - Badge de parcela (ex: "1/12")
   - **Data correta** no dia da compra original
   - Valor da parcela

### O que Verificar
✓ Todas as parcelas têm o **mesmo dia** da compra original
✓ Os **meses** estão em sequência (nov, dez, jan, fev...)
✓ O alerta mostra corretamente se a parcela entra no mês atual ou próximo
✓ O **Dashboard** mostra os valores corretos no mês certo

## Troubleshooting

### Se ainda aparecer dia errado:
1. Certifique-se de deletar as parcelas antigas primeiro
2. Reinicie o app: feche completamente e abra novamente
3. Crie uma nova compra parcelada

### Se a data não estiver sendo respeitada:
Verifique no console do DevTools (F12) se há algum erro de JavaScript

### Para reportar problema:
Se mesmo após deletar e recriar o problema persistir, me informe:
- Qual data você inseriu no campo (formato que aparece no input)
- Qual data apareceu na parcela
- Screenshot do alerta que apareceu no formulário

## Logs Úteis

Se quiser debugar, adicione console.log temporariamente:
1. Abra DevTools (F12)
2. Vá em Console
3. Ao criar parcelas, você verá os logs

---

**Última atualização:** Correção de timezone no parsing de datas

