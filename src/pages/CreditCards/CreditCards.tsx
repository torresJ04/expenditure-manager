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
  Chip,
} from '@mui/material'
import { Add, Edit, Delete, CreditCard as CreditCardIcon } from '@mui/icons-material'
import { useTranslation } from 'react-i18next'
import { CreditCard } from '../../types'

const PRESET_COLORS = [
  '#FF6B6B', '#4ECDC4', '#95E1D3', '#F38181', '#AA96DA',
  '#FCBAD3', '#A8D8EA', '#6BCF7F', '#51CF66', '#94D82D',
  '#82C91E', '#FFD93D', '#FFC107', '#FF9800', '#F59E0B',
  '#EF4444', '#EC4899', '#8B5CF6', '#6366F1', '#3B82F6',
  '#14B8A6', '#06B6D4', '#0EA5E9', '#6366F1', '#8B5CF6'
]

export default function CreditCards() {
  const { t, i18n } = useTranslation()
  const theme = useTheme()
  const [cards, setCards] = useState<CreditCard[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCard, setEditingCard] = useState<CreditCard | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    color: PRESET_COLORS[0],
    closing_day: 1,
    due_day: 10,
    limit_amount: 0,
  })

  useEffect(() => {
    loadCards()
  }, [])

  const loadCards = async () => {
    try {
      const data = await window.electronAPI.db.getCreditCards()
      setCards(data)
    } catch (error) {
      console.error('Error loading credit cards:', error)
    }
  }

  const handleOpenDialog = (card?: CreditCard) => {
    if (card) {
      setEditingCard(card)
      setFormData({
        name: card.name,
        color: card.color,
        closing_day: card.closing_day,
        due_day: card.due_day,
        limit_amount: card.limit_amount,
      })
    } else {
      setEditingCard(null)
      setFormData({
        name: '',
        color: PRESET_COLORS[0],
        closing_day: 1,
        due_day: 10,
        limit_amount: 0,
      })
    }
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setEditingCard(null)
  }

  const handleSave = async () => {
    try {
      if (editingCard) {
        await window.electronAPI.db.updateCreditCard(editingCard.id, formData)
      } else {
        await window.electronAPI.db.createCreditCard(formData)
      }
      loadCards()
      handleCloseDialog()
    } catch (error) {
      console.error('Error saving credit card:', error)
    }
  }

  const handleDelete = async (id: number) => {
    if (window.confirm(t('common.confirm'))) {
      try {
        await window.electronAPI.db.deleteCreditCard(id)
        loadCards()
      } catch (error) {
        console.error('Error deleting credit card:', error)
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
          {t('creditCards.title')}
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
          sx={{ borderRadius: 2 }}
        >
          {t('creditCards.addCard')}
        </Button>
      </Box>

      <Grid container spacing={3}>
        {cards.map((card) => (
          <Grid item xs={12} sm={6} md={4} key={card.id}>
            <Card
              sx={{
                background: `linear-gradient(135deg, ${card.color} 0%, ${card.color}dd 100%)`,
                color: 'white',
                position: 'relative',
                minHeight: 220,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    mb: 3,
                  }}
                >
                  <CreditCardIcon sx={{ fontSize: 40, opacity: 0.9 }} />
                  <Box>
                    <IconButton
                      size="small"
                      onClick={() => handleOpenDialog(card)}
                      sx={{ color: 'white', mr: 0.5 }}
                    >
                      <Edit fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(card.id)}
                      sx={{ color: 'white' }}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
                    {card.name}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                    <Chip
                      label={`${t('creditCards.closingDay')}: ${card.closing_day}`}
                      size="small"
                      sx={{
                        backgroundColor: 'rgba(255, 255, 255, 0.2)',
                        color: 'white',
                        fontWeight: 500,
                      }}
                    />
                    <Chip
                      label={`${t('creditCards.dueDay')}: ${card.due_day}`}
                      size="small"
                      sx={{
                        backgroundColor: 'rgba(255, 255, 255, 0.2)',
                        color: 'white',
                        fontWeight: 500,
                      }}
                    />
                  </Box>

                  {card.limit_amount > 0 && (
                    <Box sx={{ mt: 'auto' }}>
                      <Typography variant="body2" sx={{ opacity: 0.9, mb: 0.5 }}>
                        {t('creditCards.limit')}
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {formatCurrency(card.limit_amount)}
                      </Typography>
                    </Box>
                  )}
                </Box>

                <Box
                  sx={{
                    mt: 2,
                    pt: 2,
                    borderTop: '1px solid rgba(255, 255, 255, 0.2)',
                  }}
                >
                  <Typography variant="caption" sx={{ opacity: 0.8 }}>
                    {t('creditCards.bestPurchaseDay')}: {card.closing_day}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}

        {cards.length === 0 && (
          <Grid item xs={12}>
            <Paper sx={{ p: 6, textAlign: 'center' }}>
              <CreditCardIcon sx={{ fontSize: 64, color: theme.palette.text.secondary, mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                {t('creditCards.title')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {t('common.add')} {t('creditCards.title').toLowerCase()}
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => handleOpenDialog()}
              >
                {t('creditCards.addCard')}
              </Button>
            </Paper>
          </Grid>
        )}
      </Grid>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingCard ? t('creditCards.editCard') : t('creditCards.addCard')}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              label={t('creditCards.name')}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              fullWidth
              required
              placeholder="Ex: Nubank, Mercado Pago"
            />

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField
                  label={t('creditCards.closingDay')}
                  type="number"
                  value={formData.closing_day}
                  onChange={(e) =>
                    setFormData({ ...formData, closing_day: parseInt(e.target.value) })
                  }
                  fullWidth
                  required
                  inputProps={{ min: 1, max: 31 }}
                  helperText="1-31"
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label={t('creditCards.dueDay')}
                  type="number"
                  value={formData.due_day}
                  onChange={(e) =>
                    setFormData({ ...formData, due_day: parseInt(e.target.value) })
                  }
                  fullWidth
                  required
                  inputProps={{ min: 1, max: 31 }}
                  helperText="1-31"
                />
              </Grid>
            </Grid>

            <TextField
              label={t('creditCards.limit')}
              type="number"
              value={formData.limit_amount}
              onChange={(e) =>
                setFormData({ ...formData, limit_amount: parseFloat(e.target.value) })
              }
              fullWidth
              inputProps={{ min: 0, step: 0.01 }}
            />

            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                {t('creditCards.color')}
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
            disabled={
              !formData.name ||
              formData.closing_day < 1 ||
              formData.closing_day > 31 ||
              formData.due_day < 1 ||
              formData.due_day > 31
            }
          >
            {t('common.save')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

