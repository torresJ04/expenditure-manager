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
  Paper,
  useTheme,
} from '@mui/material'
import { Add, Edit, Delete, AccountBalance } from '@mui/icons-material'
import { useTranslation } from 'react-i18next'
import { BankAccount } from '../../types'

const PRESET_COLORS = [
  '#FF6B6B', '#4ECDC4', '#95E1D3', '#F38181', '#AA96DA',
  '#FCBAD3', '#A8D8EA', '#6BCF7F', '#51CF66', '#94D82D',
  '#82C91E', '#FFD93D', '#FFC107', '#FF9800', '#F59E0B',
  '#EF4444', '#EC4899', '#8B5CF6', '#6366F1', '#3B82F6',
  '#14B8A6', '#06B6D4', '#0EA5E9', '#6366F1', '#8B5CF6'
]

export default function BankAccounts() {
  const { t, i18n } = useTranslation()
  const theme = useTheme()
  const [accounts, setAccounts] = useState<BankAccount[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    bank_name: '',
    color: PRESET_COLORS[0],
    initial_balance: 0,
  })

  useEffect(() => {
    loadAccounts()
  }, [])

  const loadAccounts = async () => {
    try {
      const data = await window.electronAPI.db.getBankAccounts()
      setAccounts(data)
    } catch (error) {
      console.error('Error loading bank accounts:', error)
    }
  }

  const handleOpenDialog = (account?: BankAccount) => {
    if (account) {
      setEditingAccount(account)
      setFormData({
        name: account.name,
        bank_name: account.bank_name,
        color: account.color,
        initial_balance: account.initial_balance,
      })
    } else {
      setEditingAccount(null)
      setFormData({
        name: '',
        bank_name: '',
        color: PRESET_COLORS[0],
        initial_balance: 0,
      })
    }
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setEditingAccount(null)
  }

  const handleSave = async () => {
    try {
      if (editingAccount) {
        await window.electronAPI.db.updateBankAccount(editingAccount.id, formData)
      } else {
        await window.electronAPI.db.createBankAccount(formData)
      }
      loadAccounts()
      handleCloseDialog()
    } catch (error) {
      console.error('Error saving bank account:', error)
    }
  }

  const handleDelete = async (id: number) => {
    if (window.confirm(t('common.confirm'))) {
      try {
        await window.electronAPI.db.deleteBankAccount(id)
        loadAccounts()
      } catch (error) {
        console.error('Error deleting bank account:', error)
      }
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat(i18n.language, {
      style: 'currency',
      currency: i18n.language === 'pt-BR' ? 'BRL' : 'USD',
    }).format(value)
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          {t('bankAccounts.title')}
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
          sx={{ borderRadius: 2 }}
        >
          {t('bankAccounts.addAccount')}
        </Button>
      </Box>

      <Grid container spacing={3}>
        {accounts.map((account) => (
          <Grid item xs={12} sm={6} md={4} key={account.id}>
            <Card
              sx={{
                background: `linear-gradient(135deg, ${account.color} 0%, ${account.color}dd 100%)`,
                color: 'white',
                position: 'relative',
                minHeight: 200,
              }}
            >
              <CardContent>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    mb: 3,
                  }}
                >
                  <AccountBalance sx={{ fontSize: 40, opacity: 0.9 }} />
                  <Box>
                    <IconButton
                      size="small"
                      onClick={() => handleOpenDialog(account)}
                      sx={{ color: 'white', mr: 0.5 }}
                    >
                      <Edit fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(account.id)}
                      sx={{ color: 'white' }}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>

                <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                  {account.bank_name}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9, mb: 3 }}>
                  {account.name}
                </Typography>

                <Box
                  sx={{
                    mt: 'auto',
                    pt: 2,
                    borderTop: '1px solid rgba(255, 255, 255, 0.2)',
                  }}
                >
                  <Typography variant="caption" sx={{ opacity: 0.8, display: 'block', mb: 0.5 }}>
                    {t('bankAccounts.initialBalance')}
                  </Typography>
                  <Typography variant="h5" sx={{ fontWeight: 700 }}>
                    {formatCurrency(account.initial_balance)}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}

        {accounts.length === 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 6, textAlign: 'center' }}>
              <AccountBalance sx={{ fontSize: 64, color: theme.palette.text.secondary, mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                {t('bankAccounts.title')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {t('common.add')} {t('bankAccounts.title').toLowerCase()}
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => handleOpenDialog()}
              >
                {t('bankAccounts.addAccount')}
              </Button>
            </Paper>
          </Grid>
        )}
      </Grid>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingAccount ? t('bankAccounts.editAccount') : t('bankAccounts.addAccount')}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              label={t('bankAccounts.bankName')}
              value={formData.bank_name}
              onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
              fullWidth
              required
              placeholder="Ex: Banco do Brasil, Itaú, Nubank"
            />

            <TextField
              label={t('bankAccounts.name')}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              fullWidth
              required
              placeholder="Ex: Conta Corrente, Conta Poupança"
            />

            <TextField
              label={t('bankAccounts.initialBalance')}
              type="number"
              value={formData.initial_balance}
              onChange={(e) =>
                setFormData({ ...formData, initial_balance: parseFloat(e.target.value) || 0 })
              }
              fullWidth
              inputProps={{ step: 0.01 }}
            />

            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                {t('bankAccounts.color')}
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {PRESET_COLORS.map((color) => (
                  <IconButton
                    key={color}
                    onClick={() => setFormData({ ...formData, color })}
                    sx={{
                      width: 40,
                      height: 40,
                      backgroundColor: color,
                      border: formData.color === color ? '3px solid' : '1px solid',
                      borderColor:
                        formData.color === color ? theme.palette.text.primary : theme.palette.divider,
                      '&:hover': {
                        backgroundColor: color,
                        opacity: 0.8,
                      },
                    }}
                  />
                ))}
              </Box>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={handleCloseDialog}>{t('common.cancel')}</Button>
          <Button
            onClick={handleSave}
            variant="contained"
            disabled={!formData.name || !formData.bank_name}
          >
            {t('common.save')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

