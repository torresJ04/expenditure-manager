import { useEffect, useState } from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  IconButton,
  Chip,
  MenuItem,
  Paper,
  useTheme,
  FormControl,
  InputLabel,
  Select,
  ToggleButton,
  ToggleButtonGroup,
  Divider,
  Tooltip,
  Collapse,
  Alert,
} from '@mui/material'
import {
  Add,
  Edit,
  Delete,
  TrendingUp,
  TrendingDown,
  Repeat,
  Event,
  CreditCard as CreditCardIcon,
  AccountBalance,
  Stop,
  ExpandMore,
  ExpandLess,
  DeleteSweep,
} from '@mui/icons-material'
import { useTranslation } from 'react-i18next'
import {
  Transaction,
  Category,
  CreditCard,
  BankAccount,
  PaymentMethod,
  RecurrenceType,
} from '../../types'
import { format } from 'date-fns'
import { ptBR, enUS } from 'date-fns/locale'
import { calculateInstallmentDate } from '../../utils/creditCardUtils'
import { parseLocalDate } from '../../utils/dateUtils'
import { getDayOfWeek, getDayOfMonth } from '../../utils/recurrenceUtils'
import type { RecurrenceFrequency } from '../../types'

interface InstallmentGroup {
  transactions: Transaction[]
  totalAmount: number
  description: string
  expanded: boolean
}

export default function Transactions() {
  const { t, i18n } = useTranslation()
  const theme = useTheme()
  const locale = i18n.language === 'pt-BR' ? ptBR : enUS

  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [creditCards, setCreditCards] = useState<CreditCard[]>([])
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([])
  
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [expandedGroups, setExpandedGroups] = useState<{ [key: string]: boolean }>({})
  const [formData, setFormData] = useState({
    description: '',
    amount: 0,
    transaction_date: format(new Date(), 'yyyy-MM-dd'),
    category_id: 0,
    type: 'expense' as 'income' | 'expense',
    payment_method: 'credit' as PaymentMethod,
    credit_card_id: 0,
    bank_account_id: 0,
    recurrence_type: 'single' as RecurrenceType,
    installment_total: 1,
    notes: '',
    // Advanced recurrence fields
    recurrence_frequency: 'monthly' as RecurrenceFrequency,
    recurrence_interval: 1,
    recurrence_day_of_week: 1, // Monday by default
    recurrence_days_of_month: '',
    recurrence_end_date: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      // Generate recurring transactions first
      await window.electronAPI.db.generateRecurringTransactions()
      
      // Then load all data
      const [transData, catData, cardData, accData] = await Promise.all([
        window.electronAPI.db.getTransactions(),
        window.electronAPI.db.getCategories(),
        window.electronAPI.db.getCreditCards(),
        window.electronAPI.db.getBankAccounts(),
      ])
      setTransactions(transData)
      setCategories(catData)
      setCreditCards(cardData)
      setBankAccounts(accData)
    } catch (error) {
      console.error('Error loading data:', error)
    }
  }

  const handleOpenDialog = (transaction?: Transaction) => {
    if (transaction) {
      setEditingTransaction(transaction)
      setFormData({
        description: transaction.description,
        amount: transaction.amount,
        transaction_date: transaction.transaction_date,
        category_id: transaction.category_id || 0,
        type: transaction.type,
        payment_method: transaction.payment_method,
        credit_card_id: transaction.credit_card_id || 0,
        bank_account_id: transaction.bank_account_id || 0,
        recurrence_type: transaction.recurrence_type,
        installment_total: transaction.installment_total || 1,
        notes: transaction.notes || '',
        recurrence_frequency: transaction.recurrence_frequency || 'monthly',
        recurrence_interval: transaction.recurrence_interval || 1,
        recurrence_day_of_week: transaction.recurrence_day_of_week || 1,
        recurrence_days_of_month: transaction.recurrence_days_of_month || '',
        recurrence_end_date: transaction.recurrence_end_date || '',
      })
    } else {
      setEditingTransaction(null)
      const today = format(new Date(), 'yyyy-MM-dd')
      setFormData({
        description: '',
        amount: 0,
        transaction_date: today,
        category_id: 0,
        type: 'expense',
        payment_method: 'credit',
        credit_card_id: 0,
        bank_account_id: 0,
        recurrence_type: 'single',
        installment_total: 1,
        notes: '',
        recurrence_frequency: 'monthly',
        recurrence_interval: 1,
        recurrence_day_of_week: getDayOfWeek(today),
        recurrence_days_of_month: String(getDayOfMonth(today)),
        recurrence_end_date: '',
      })
    }
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setEditingTransaction(null)
  }

  const handleSave = async () => {
    try {
      if (editingTransaction) {
        // Only update if it's a single transaction
        await window.electronAPI.db.updateTransaction(editingTransaction.id, formData)
      } else {
        // Create new transaction(s)
        if (formData.recurrence_type === 'installment' && formData.installment_total > 1) {
          // Create multiple installment transactions
          // Parse date string to avoid timezone issues
          const [year, month, day] = formData.transaction_date.split('-').map(Number)
          const baseDate = new Date(year, month - 1, day) // month is 0-indexed
          
          // Se for cartão de crédito, usar lógica de faturamento
          if (formData.payment_method === 'credit' && formData.credit_card_id) {
            const selectedCard = creditCards.find(c => c.id === formData.credit_card_id)
            
            if (selectedCard) {
              // Usar lógica de faturamento do cartão
              for (let i = 0; i < formData.installment_total; i++) {
                const installmentDate = calculateInstallmentDate(
                  baseDate,
                  selectedCard.closing_day,
                  i
                )
                
                await window.electronAPI.db.createTransaction({
                  ...formData,
                  transaction_date: format(installmentDate, 'yyyy-MM-dd'),
                  installment_number: i + 1,
                })
              }
            } else {
              // Fallback se cartão não encontrado
              for (let i = 1; i <= formData.installment_total; i++) {
                const installmentDate = new Date(baseDate)
                installmentDate.setMonth(installmentDate.getMonth() + (i - 1))
                
                await window.electronAPI.db.createTransaction({
                  ...formData,
                  transaction_date: format(installmentDate, 'yyyy-MM-dd'),
                  installment_number: i,
                })
              }
            }
          } else {
            // Para outros métodos de pagamento, usar lógica simples
            for (let i = 1; i <= formData.installment_total; i++) {
              const installmentDate = new Date(baseDate)
              installmentDate.setMonth(installmentDate.getMonth() + (i - 1))
              
              await window.electronAPI.db.createTransaction({
                ...formData,
                transaction_date: format(installmentDate, 'yyyy-MM-dd'),
                installment_number: i,
              })
            }
          }
        } else {
          // Create single or recurring transaction
          const transactionData: any = { ...formData }
          
          // For recurring transactions, save recurrence configuration
          if (formData.recurrence_type === 'recurring') {
            transactionData.recurrence_frequency = formData.recurrence_frequency
            transactionData.recurrence_interval = formData.recurrence_interval
            
            if (formData.recurrence_frequency === 'weekly') {
              transactionData.recurrence_day_of_week = formData.recurrence_day_of_week
            }
            
            if (formData.recurrence_frequency === 'monthly') {
              transactionData.recurrence_days_of_month = formData.recurrence_days_of_month
            }
            
            if (formData.recurrence_end_date) {
              transactionData.recurrence_end_date = formData.recurrence_end_date
            }
          }
          
          await window.electronAPI.db.createTransaction(transactionData)
        }
      }
      loadData()
      handleCloseDialog()
    } catch (error) {
      console.error('Error saving transaction:', error)
    }
  }

  const handleDelete = async (id: number) => {
    if (window.confirm(t('transactions.confirmDelete'))) {
      try {
        await window.electronAPI.db.deleteTransaction(id)
        loadData()
      } catch (error) {
        console.error('Error deleting transaction:', error)
      }
    }
  }

  const handleDeleteAllInstallments = async (transactions: Transaction[]) => {
    if (window.confirm(t('transactions.confirmDeleteAllInstallments'))) {
      try {
        for (const trans of transactions) {
          await window.electronAPI.db.deleteTransaction(trans.id)
        }
        loadData()
      } catch (error) {
        console.error('Error deleting installments:', error)
      }
    }
  }

  const handleStopRecurring = async (id: number) => {
    if (window.confirm(t('common.confirm'))) {
      try {
        await window.electronAPI.db.stopRecurring(id)
        loadData()
      } catch (error) {
        console.error('Error stopping recurring transaction:', error)
      }
    }
  }

  const toggleGroupExpansion = (groupKey: string) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [groupKey]: !prev[groupKey],
    }))
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat(i18n.language, {
      style: 'currency',
      currency: i18n.language === 'pt-BR' ? 'BRL' : 'USD',
    }).format(value)
  }

  const getPaymentMethodLabel = (method: PaymentMethod) => {
    return t(`transactions.methods.${method}`)
  }

  const filteredCategories = categories.filter((cat) => cat.type === formData.type)

  // Group installment transactions
  const groupedTransactions = () => {
    const groups: { [key: string]: InstallmentGroup } = {}
    const standalone: Transaction[] = []

    transactions.forEach((trans) => {
      if (trans.installment_number && trans.installment_total && trans.installment_total > 1) {
        // Create a unique key for this installment group
        // Using description, amount, and dates to group
        const groupKey = `${trans.description}_${trans.amount}_${trans.category_id}_${trans.payment_method}`
        
        if (!groups[groupKey]) {
          groups[groupKey] = {
            transactions: [],
            totalAmount: 0,
            description: trans.description,
            expanded: expandedGroups[groupKey] || false,
          }
        }
        
        groups[groupKey].transactions.push(trans)
        groups[groupKey].totalAmount = trans.amount * trans.installment_total
      } else {
        standalone.push(trans)
      }
    })

    // Sort transactions within each group by installment number
    Object.values(groups).forEach((group) => {
      group.transactions.sort((a, b) => (a.installment_number || 0) - (b.installment_number || 0))
    })

    return { groups, standalone }
  }

  const { groups, standalone } = groupedTransactions()

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          {t('transactions.title')}
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
          sx={{ borderRadius: 2 }}
        >
          {t('transactions.addTransaction')}
        </Button>
      </Box>

      <Card>
        <CardContent>
          {transactions.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                {t('transactions.title')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {t('common.add')} {t('transactions.title').toLowerCase()}
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => handleOpenDialog()}
              >
                {t('transactions.addTransaction')}
              </Button>
            </Box>
          ) : (
            <Box>
              {/* Render Installment Groups */}
              {Object.entries(groups).map(([groupKey, group]) => {
                const firstTrans = group.transactions[0]
                const isExpanded = expandedGroups[groupKey] || false

                return (
                  <Paper
                    key={groupKey}
                    sx={{
                      mb: 2,
                      borderLeft: `4px solid ${firstTrans.category_color || theme.palette.grey[300]}`,
                    }}
                  >
                    {/* Group Header */}
                    <Box
                      sx={{
                        p: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        '&:hover': {
                          backgroundColor: theme.palette.action.hover,
                        },
                      }}
                      onClick={() => toggleGroupExpansion(groupKey)}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
                        <Box
                          sx={{
                            width: 48,
                            height: 48,
                            borderRadius: 2,
                            backgroundColor: firstTrans.category_color || theme.palette.grey[300],
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.5rem',
                          }}
                        >
                          💳
                        </Box>
                        <Box sx={{ flex: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                              {group.description}
                            </Typography>
                            <Chip
                              label={`${group.transactions.length}x ${t('transactions.installments')}`}
                              size="small"
                              color="secondary"
                            />
                          </Box>
                          <Box sx={{ display: 'flex', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
                            {firstTrans.category_name && (
                              <Typography variant="caption" color="text.secondary">
                                {firstTrans.category_name}
                              </Typography>
                            )}
                            {firstTrans.credit_card_name && (
                              <>
                                <Typography variant="caption" color="text.secondary">•</Typography>
                                <Typography variant="caption" color="text.secondary">
                                  <CreditCardIcon sx={{ fontSize: 12, verticalAlign: 'middle', mr: 0.5 }} />
                                  {firstTrans.credit_card_name}
                                </Typography>
                              </>
                            )}
                          </Box>
                          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                            <Chip
                              label={getPaymentMethodLabel(firstTrans.payment_method)}
                              size="small"
                              variant="outlined"
                            />
                          </Box>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Box sx={{ textAlign: 'right' }}>
                          <Typography variant="body2" color="text.secondary">
                            {formatCurrency(firstTrans.amount)} × {group.transactions.length}
                          </Typography>
                          <Typography
                            variant="h5"
                            sx={{
                              fontWeight: 700,
                              color:
                                firstTrans.type === 'income'
                                  ? theme.palette.success.main
                                  : theme.palette.error.main,
                            }}
                          >
                            {firstTrans.type === 'income' ? '+' : '-'}
                            {formatCurrency(group.totalAmount)}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                          <Tooltip title={t('transactions.deleteAllInstallments')}>
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDeleteAllInstallments(group.transactions)
                              }}
                              color="error"
                            >
                              <DeleteSweep fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <IconButton size="small">
                            {isExpanded ? <ExpandLess /> : <ExpandMore />}
                          </IconButton>
                        </Box>
                      </Box>
                    </Box>

                    {/* Expanded Installments */}
                    <Collapse in={isExpanded}>
                      <Divider />
                      <Box sx={{ p: 2, pt: 1 }}>
                        {group.transactions.map((transaction, idx) => (
                          <Box
                            key={transaction.id}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              py: 1.5,
                              px: 2,
                              borderRadius: 1,
                              backgroundColor: idx % 2 === 0 ? theme.palette.action.hover : 'transparent',
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
                              <Chip
                                label={`${transaction.installment_number}/${transaction.installment_total}`}
                                size="small"
                                color="primary"
                                variant="outlined"
                              />
                              <Typography variant="body2">
                                {format(parseLocalDate(transaction.transaction_date), 'PPP', { locale })}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Typography
                                variant="h6"
                                sx={{
                                  fontWeight: 600,
                                  color:
                                    transaction.type === 'income'
                                      ? theme.palette.success.main
                                      : theme.palette.error.main,
                                }}
                              >
                                {transaction.type === 'income' ? '+' : '-'}
                                {formatCurrency(transaction.amount)}
                              </Typography>
                              <IconButton
                                size="small"
                                onClick={() => handleDelete(transaction.id)}
                                color="error"
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            </Box>
                          </Box>
                        ))}
                      </Box>
                    </Collapse>
                  </Paper>
                )
              })}

              {/* Render Standalone Transactions */}
              {standalone.map((transaction) => (
                <Paper
                  key={transaction.id}
                  sx={{
                    p: 2,
                    mb: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderLeft: `4px solid ${transaction.category_color || theme.palette.grey[300]}`,
                    '&:hover': {
                      boxShadow: theme.shadows[2],
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: 2,
                        backgroundColor: transaction.category_color || theme.palette.grey[300],
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.5rem',
                      }}
                    >
                      {transaction.type === 'income' ? '💰' : '💳'}
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {transaction.description}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
                        <Typography variant="caption" color="text.secondary">
                          {format(parseLocalDate(transaction.transaction_date), 'PPP', { locale })}
                        </Typography>
                        {transaction.category_name && (
                          <>
                            <Typography variant="caption" color="text.secondary">•</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {transaction.category_name}
                            </Typography>
                          </>
                        )}
                        {transaction.credit_card_name && (
                          <>
                            <Typography variant="caption" color="text.secondary">•</Typography>
                            <Typography variant="caption" color="text.secondary">
                              <CreditCardIcon sx={{ fontSize: 12, verticalAlign: 'middle', mr: 0.5 }} />
                              {transaction.credit_card_name}
                            </Typography>
                          </>
                        )}
                        {transaction.bank_account_name && (
                          <>
                            <Typography variant="caption" color="text.secondary">•</Typography>
                            <Typography variant="caption" color="text.secondary">
                              <AccountBalance sx={{ fontSize: 12, verticalAlign: 'middle', mr: 0.5 }} />
                              {transaction.bank_account_name}
                            </Typography>
                          </>
                        )}
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1, mt: 1, flexWrap: 'wrap' }}>
                        <Chip
                          label={getPaymentMethodLabel(transaction.payment_method)}
                          size="small"
                          variant="outlined"
                        />
                        {transaction.recurrence_type === 'recurring' && (
                          <Chip
                            icon={<Repeat />}
                            label={t('transactions.recurring')}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                        )}
                      </Box>
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography
                        variant="h5"
                        sx={{
                          fontWeight: 700,
                          color:
                            transaction.type === 'income'
                              ? theme.palette.success.main
                              : theme.palette.error.main,
                        }}
                      >
                        {transaction.type === 'income' ? '+' : '-'}
                        {formatCurrency(transaction.amount)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                      <IconButton size="small" onClick={() => handleOpenDialog(transaction)}>
                        <Edit fontSize="small" />
                      </IconButton>
                      {transaction.recurrence_type === 'recurring' &&
                        transaction.is_recurring_active && (
                          <Tooltip title={t('transactions.stopRecurring')}>
                            <IconButton
                              size="small"
                              onClick={() => handleStopRecurring(transaction.id)}
                              color="warning"
                            >
                              <Stop fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(transaction.id)}
                        color="error"
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                </Paper>
              ))}
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingTransaction ? t('transactions.editTransaction') : t('transactions.addTransaction')}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Type Toggle */}
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                {t('transactions.type')}
              </Typography>
              <ToggleButtonGroup
                value={formData.type}
                exclusive
                onChange={(_, value) =>
                  value && setFormData({ ...formData, type: value, category_id: 0 })
                }
                fullWidth
              >
                <ToggleButton value="expense" sx={{ py: 1.5 }}>
                  <TrendingDown sx={{ mr: 1 }} />
                  {t('transactions.expense')}
                </ToggleButton>
                <ToggleButton value="income" sx={{ py: 1.5 }}>
                  <TrendingUp sx={{ mr: 1 }} />
                  {t('transactions.income')}
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>

            <TextField
              label={t('transactions.description')}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              fullWidth
              required
            />

            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  label={t('transactions.date')}
                  type="date"
                  value={formData.transaction_date}
                  onChange={(e) => setFormData({ ...formData, transaction_date: e.target.value })}
                  fullWidth
                  required
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>{t('transactions.category')}</InputLabel>
                  <Select
                    value={formData.category_id || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, category_id: Number(e.target.value) })
                    }
                    label={t('transactions.category')}
                  >
                    {filteredCategories.map((cat) => (
                      <MenuItem key={cat.id} value={cat.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <span>{cat.icon}</span>
                          {cat.name}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            {/* Recurrence Type */}
            {!editingTransaction && (
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  {t('transactions.recurrenceType')}
                </Typography>
                <ToggleButtonGroup
                  value={formData.recurrence_type}
                  exclusive
                  onChange={(_, value) =>
                    value && setFormData({ ...formData, recurrence_type: value })
                  }
                  fullWidth
                >
                  <ToggleButton value="single">
                    <Event sx={{ mr: 1 }} />
                    {t('transactions.single')}
                  </ToggleButton>
                  <ToggleButton value="recurring">
                    <Repeat sx={{ mr: 1 }} />
                    {t('transactions.recurring')}
                  </ToggleButton>
                  <ToggleButton value="installment">
                    <CreditCardIcon sx={{ mr: 1 }} />
                    {t('transactions.installment')}
                  </ToggleButton>
                </ToggleButtonGroup>
              </Box>
            )}

            {/* Advanced Recurring Fields */}
            {formData.recurrence_type === 'recurring' && !editingTransaction && (
              <Box>
                <Alert severity="info" sx={{ mb: 2 }}>
                  {t('transactions.recurringHelp')}
                </Alert>

                <Grid container spacing={2}>
                  {/* Frequency Selection */}
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <InputLabel>{t('transactions.frequency')}</InputLabel>
                      <Select
                        value={formData.recurrence_frequency}
                        onChange={(e) => {
                          const freq = e.target.value as RecurrenceFrequency
                          setFormData({
                            ...formData,
                            recurrence_frequency: freq,
                            // Auto-set defaults based on current date
                            recurrence_day_of_week: freq === 'weekly' ? getDayOfWeek(formData.transaction_date) : formData.recurrence_day_of_week,
                            recurrence_days_of_month: freq === 'monthly' ? String(getDayOfMonth(formData.transaction_date)) : formData.recurrence_days_of_month,
                          })
                        }}
                        label={t('transactions.frequency')}
                      >
                        <MenuItem value="daily">{t('transactions.daily')}</MenuItem>
                        <MenuItem value="weekly">{t('transactions.weekly')}</MenuItem>
                        <MenuItem value="monthly">{t('transactions.monthly')}</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  {/* Interval */}
                  <Grid item xs={12} md={6}>
                    <TextField
                      label={t('transactions.interval')}
                      type="number"
                      value={formData.recurrence_interval}
                      onChange={(e) =>
                        setFormData({ ...formData, recurrence_interval: parseInt(e.target.value) || 1 })
                      }
                      fullWidth
                      inputProps={{ min: 1, max: 365 }}
                      helperText={
                        formData.recurrence_frequency === 'daily'
                          ? t('transactions.days')
                          : formData.recurrence_frequency === 'weekly'
                          ? t('transactions.weeks')
                          : t('transactions.months')
                      }
                    />
                  </Grid>

                  {/* Day of Week (for weekly) */}
                  {formData.recurrence_frequency === 'weekly' && (
                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth>
                        <InputLabel>{t('transactions.dayOfWeek')}</InputLabel>
                        <Select
                          value={formData.recurrence_day_of_week}
                          onChange={(e) =>
                            setFormData({ ...formData, recurrence_day_of_week: Number(e.target.value) })
                          }
                          label={t('transactions.dayOfWeek')}
                        >
                          {[0, 1, 2, 3, 4, 5, 6].map((day) => (
                            <MenuItem key={day} value={day}>
                              {t(`transactions.weekDays.${day}`)}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                  )}

                  {/* Days of Month (for monthly multiple times) */}
                  {formData.recurrence_frequency === 'monthly' && (
                    <Grid item xs={12} md={6}>
                      <TextField
                        label={t('transactions.daysOfMonth')}
                        value={formData.recurrence_days_of_month}
                        onChange={(e) =>
                          setFormData({ ...formData, recurrence_days_of_month: e.target.value })
                        }
                        fullWidth
                        placeholder="1,15"
                        helperText={t('transactions.daysOfMonthHelp')}
                      />
                    </Grid>
                  )}

                  {/* End Date (optional) */}
                  <Grid item xs={12}>
                    <TextField
                      label={t('transactions.endDate')}
                      type="date"
                      value={formData.recurrence_end_date}
                      onChange={(e) =>
                        setFormData({ ...formData, recurrence_end_date: e.target.value })
                      }
                      fullWidth
                      InputLabelProps={{ shrink: true }}
                      helperText={t('transactions.endDateOptional')}
                    />
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Installment Fields */}
            {formData.recurrence_type === 'installment' && !editingTransaction && (
              <Box>
                <Alert severity="info" sx={{ mb: 2 }}>
                  {t('transactions.installmentHelp')}
                </Alert>
                {formData.payment_method === 'credit' && formData.credit_card_id > 0 && (
                  <Alert severity="warning" sx={{ mb: 2 }}>
                    {(() => {
                      const card = creditCards.find(c => c.id === formData.credit_card_id)
                      if (!card) return null
                      
                      const purchaseDate = new Date(formData.transaction_date)
                      const purchaseDay = purchaseDate.getDate()
                      const willStartNextMonth = purchaseDay > card.closing_day
                      
                      if (i18n.language === 'pt-BR') {
                        return willStartNextMonth 
                          ? `⚠️ Como a compra é após o dia ${card.closing_day} (fecha fatura), a primeira parcela entrará na fatura do próximo mês.`
                          : `✓ A compra é antes do dia ${card.closing_day} (fecha fatura), então a primeira parcela entrará na fatura do mês atual.`
                      } else {
                        return willStartNextMonth
                          ? `⚠️ Since the purchase is after day ${card.closing_day} (closing day), the first installment will be in next month's bill.`
                          : `✓ The purchase is before day ${card.closing_day} (closing day), so the first installment will be in the current month's bill.`
                      }
                    })()}
                  </Alert>
                )}
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      label={t('transactions.installmentAmount')}
                      type="number"
                      value={formData.amount}
                      onChange={(e) =>
                        setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })
                      }
                      fullWidth
                      required
                      inputProps={{ min: 0, step: 0.01 }}
                      helperText={t('transactions.amountPerInstallment')}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      label={t('transactions.numberOfInstallments')}
                      type="number"
                      value={formData.installment_total}
                      onChange={(e) =>
                        setFormData({ ...formData, installment_total: parseInt(e.target.value) || 1 })
                      }
                      fullWidth
                      inputProps={{ min: 1, max: 48 }}
                      helperText={`${t('transactions.total')}: ${formatCurrency(
                        formData.amount * formData.installment_total
                      )}`}
                    />
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Amount for Single/Recurring */}
            {formData.recurrence_type !== 'installment' && (
              <TextField
                label={t('transactions.amount')}
                type="number"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })
                }
                fullWidth
                required
                inputProps={{ min: 0, step: 0.01 }}
              />
            )}

            <Divider />

            {/* Payment Method */}
            <FormControl fullWidth>
              <InputLabel>{t('transactions.paymentMethod')}</InputLabel>
              <Select
                value={formData.payment_method}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    payment_method: e.target.value as PaymentMethod,
                  })
                }
                label={t('transactions.paymentMethod')}
              >
                <MenuItem value="credit">{getPaymentMethodLabel('credit')}</MenuItem>
                <MenuItem value="debit">{getPaymentMethodLabel('debit')}</MenuItem>
                <MenuItem value="pix">{getPaymentMethodLabel('pix')}</MenuItem>
                <MenuItem value="transfer">{getPaymentMethodLabel('transfer')}</MenuItem>
                <MenuItem value="boleto">{getPaymentMethodLabel('boleto')}</MenuItem>
                <MenuItem value="cash">{getPaymentMethodLabel('cash')}</MenuItem>
              </Select>
            </FormControl>

            {/* Credit Card or Bank Account */}
            {formData.payment_method === 'credit' && (
              <FormControl fullWidth>
                <InputLabel>{t('transactions.creditCard')}</InputLabel>
                <Select
                  value={formData.credit_card_id || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, credit_card_id: Number(e.target.value) })
                  }
                  label={t('transactions.creditCard')}
                >
                  {creditCards.map((card) => (
                    <MenuItem key={card.id} value={card.id}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box
                          sx={{
                            width: 16,
                            height: 16,
                            borderRadius: 1,
                            backgroundColor: card.color,
                          }}
                        />
                        {card.name}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            {['debit', 'pix', 'transfer', 'boleto'].includes(formData.payment_method) && (
              <FormControl fullWidth>
                <InputLabel>{t('transactions.bankAccount')}</InputLabel>
                <Select
                  value={formData.bank_account_id || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, bank_account_id: Number(e.target.value) })
                  }
                  label={t('transactions.bankAccount')}
                >
                  {bankAccounts.map((account) => (
                    <MenuItem key={account.id} value={account.id}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box
                          sx={{
                            width: 16,
                            height: 16,
                            borderRadius: 1,
                            backgroundColor: account.color,
                          }}
                        />
                        {account.bank_name} - {account.name}
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}

            <TextField
              label={t('transactions.notes')}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              fullWidth
              multiline
              rows={2}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={handleCloseDialog}>{t('common.cancel')}</Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={!formData.description || formData.amount <= 0}
          >
            {t('common.save')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
