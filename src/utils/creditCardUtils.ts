import { CreditCard } from '../types'

/**
 * Calcula a data correta da parcela baseada no ciclo de faturamento do cartão
 * 
 * Lógica:
 * - Se a compra é feita APÓS o dia de fechamento, entra na PRÓXIMA fatura
 * - Se a compra é feita ANTES OU NO dia de fechamento, entra na fatura ATUAL
 * 
 * Exemplo:
 * - Cartão fecha dia 9
 * - Compra em 14/07: está DEPOIS do dia 9, então entra na fatura que fecha em 09/08
 * - Primeira parcela aparece em 14/08 (não 14/07)
 * 
 * IMPORTANTE: Preserva o DIA da compra original em todas as parcelas
 * 
 * @param purchaseDate Data da compra original
 * @param closingDay Dia de fechamento da fatura (1-31)
 * @param installmentIndex Índice da parcela (0 para primeira, 1 para segunda, etc)
 * @returns Data em que a parcela deve aparecer na fatura
 */
export function calculateInstallmentDate(
  purchaseDate: Date,
  closingDay: number,
  installmentIndex: number
): Date {
  // Extrair componentes da data original
  const purchaseDay = purchaseDate.getDate()
  const purchaseMonth = purchaseDate.getMonth()
  const purchaseYear = purchaseDate.getFullYear()
  
  // Calcular quantos meses adicionar
  let monthsToAdd = installmentIndex
  
  // Se a compra foi feita DEPOIS do dia de fechamento do mês atual,
  // a primeira parcela entra na próxima fatura (mês seguinte)
  if (purchaseDay > closingDay) {
    monthsToAdd += 1
  }
  
  // Calcular o novo mês e ano
  let targetMonth = purchaseMonth + monthsToAdd
  let targetYear = purchaseYear
  
  // Ajustar ano se necessário
  while (targetMonth > 11) {
    targetMonth -= 12
    targetYear += 1
  }
  while (targetMonth < 0) {
    targetMonth += 12
    targetYear -= 1
  }
  
  // Criar a nova data preservando o DIA original
  // Se o dia não existir no mês de destino (ex: 31 em fevereiro),
  // usar o último dia do mês
  const lastDayOfMonth = new Date(targetYear, targetMonth + 1, 0).getDate()
  const targetDay = Math.min(purchaseDay, lastDayOfMonth)
  
  return new Date(targetYear, targetMonth, targetDay)
}

/**
 * Calcula em qual mês/ano uma compra será faturada
 * 
 * @param purchaseDate Data da compra
 * @param closingDay Dia de fechamento da fatura
 * @returns Objeto com mês e ano da fatura
 */
export function getBillingPeriod(purchaseDate: Date, closingDay: number): { month: number; year: number } {
  const result = new Date(purchaseDate)
  const purchaseDay = result.getDate()
  
  if (purchaseDay > closingDay) {
    result.setMonth(result.getMonth() + 1)
  }
  
  return {
    month: result.getMonth() + 1, // JavaScript months are 0-based
    year: result.getFullYear()
  }
}

/**
 * Formata a data de vencimento da fatura baseada no dia de vencimento
 * 
 * @param billingMonth Mês da fatura (1-12)
 * @param billingYear Ano da fatura
 * @param dueDay Dia de vencimento
 * @returns Data de vencimento formatada
 */
export function getDueDate(billingMonth: number, billingYear: number, dueDay: number): Date {
  const dueDate = new Date(billingYear, billingMonth - 1, dueDay)
  return dueDate
}

/**
 * Verifica se uma transação está dentro do período de faturamento de um cartão
 * 
 * @param transactionDate Data da transação
 * @param targetMonth Mês alvo (1-12)
 * @param targetYear Ano alvo
 * @param closingDay Dia de fechamento
 * @returns true se a transação está no período de faturamento
 */
export function isInBillingPeriod(
  transactionDate: Date,
  targetMonth: number,
  targetYear: number,
  closingDay: number
): boolean {
  const billing = getBillingPeriod(transactionDate, closingDay)
  return billing.month === targetMonth && billing.year === targetYear
}

/**
 * Calcula o melhor dia para comprar (mesmo que o dia de fechamento)
 * 
 * @param closingDay Dia de fechamento da fatura
 * @returns Melhor dia para comprar
 */
export function getBestPurchaseDay(closingDay: number): number {
  return closingDay
}

/**
 * Calcula informações completas sobre uma compra parcelada no cartão
 * 
 * @param purchaseDate Data da compra
 * @param amount Valor da parcela
 * @param installments Número de parcelas
 * @param card Cartão de crédito
 * @returns Array com informações de cada parcela
 */
export function calculateInstallmentSchedule(
  purchaseDate: Date,
  amount: number,
  installments: number,
  card: CreditCard
): Array<{
  installmentNumber: number
  date: Date
  amount: number
  billingPeriod: { month: number; year: number }
  dueDate: Date
}> {
  const schedule = []
  
  for (let i = 0; i < installments; i++) {
    const installmentDate = calculateInstallmentDate(purchaseDate, card.closing_day, i)
    const billingPeriod = getBillingPeriod(installmentDate, card.closing_day)
    const dueDate = getDueDate(billingPeriod.month, billingPeriod.year, card.due_day)
    
    schedule.push({
      installmentNumber: i + 1,
      date: installmentDate,
      amount,
      billingPeriod,
      dueDate
    })
  }
  
  return schedule
}

