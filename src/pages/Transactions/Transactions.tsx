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
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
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
      })
    } else {
      setEditingTransaction(null)
      setFormData({
        description: '',
        amount: 0,
        transaction_date: format(new Date(), 'yyyy-MM-dd'),
        category_id: 0,
        type: 'expense',
        payment_method: 'credit',
        credit_card_id: 0,
        bank_account_id: 0,
        recurrence_type: 'single',
        installment_total: 1,
        notes: '',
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
          const baseDate = new Date(formData.transaction_date)
          
          for (let i = 1; i <= formData.installment_total; i++) {
            const installmentDate = new Date(baseDate)
            installmentDate.setMonth(installmentDate.getMonth() + (i - 1))
            
            await window.electronAPI.db.createTransaction({
              ...formData,
              transaction_date: format(installmentDate, 'yyyy-MM-dd'),
              installment_number: i,
            })
          }
        } else {
          // Create single or recurring transaction
          await window.electronAPI.db.createTransaction(formData)
        }
      }
      loadData()
      handleCloseDialog()
    } catch (error) {
      console.error('Error saving transaction:', error)
    }
  }

  const handleDelete = async (id: number) => {
    if (window.confirm(t('common.confirm'))) {
      try {
        await window.electronAPI.db.deleteTransaction(id)
        loadData()
      } catch (error) {
        console.error('Error deleting transaction:', error)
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
              {transactions.map((transaction) => (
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
                          {format(new Date(transaction.transaction_date), 'PPP', { locale })}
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
                        {transaction.installment_number && transaction.installment_total && (
                          <Chip
                            label={`${transaction.installment_number}/${transaction.installment_total}`}
                            size="small"
                            color="secondary"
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
                      {!transaction.installment_number && (
                        <IconButton size="small" onClick={() => handleOpenDialog(transaction)}>
                          <Edit fontSize="small" />
                        </IconButton>
                      )}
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

            <Grid container spacing={2}>
              <Grid item xs={12} md={8}>
                <TextField
                  label={t('transactions.description')}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  fullWidth
                  required
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  label={
                    formData.recurrence_type === 'installment'
                      ? `${t('transactions.amount')} / ${t('transactions.installments')}`
                      : t('transactions.amount')
                  }
                  type="number"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })
                  }
                  fullWidth
                  required
                  inputProps={{ min: 0, step: 0.01 }}
                />
              </Grid>
            </Grid>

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

            {/* Installments */}
            {formData.recurrence_type === 'installment' && !editingTransaction && (
              <TextField
                label={t('transactions.installments')}
                type="number"
                value={formData.installment_total}
                onChange={(e) =>
                  setFormData({ ...formData, installment_total: parseInt(e.target.value) || 1 })
                }
                fullWidth
                inputProps={{ min: 1, max: 48 }}
                helperText={`${t('transactions.amount')}: ${formatCurrency(
                  formData.amount * formData.installment_total
                )}`}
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

