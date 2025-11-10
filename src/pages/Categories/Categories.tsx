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
  ToggleButton,
  ToggleButtonGroup,
  Paper,
  useTheme,
} from '@mui/material'
import { Add, Edit, Delete, TrendingUp, TrendingDown } from '@mui/icons-material'
import { useTranslation } from 'react-i18next'
import { Category } from '../../types'

const EMOJI_ICONS = [
  '🍔', '🚗', '🛍️', '🎬', '💡', '🏥', '📚', '🎓', '✈️', '🏠',
  '📱', '💻', '🎮', '⚽', '🎨', '🎵', '📷', '☕', '🍕', '🎁',
  '💰', '💼', '📈', '💵', '🏦', '💳', '🎯', '⭐', '🔥', '❤️'
]

const PRESET_COLORS = [
  '#FF6B6B', '#4ECDC4', '#95E1D3', '#F38181', '#AA96DA',
  '#FCBAD3', '#A8D8EA', '#6BCF7F', '#51CF66', '#94D82D',
  '#82C91E', '#FFD93D', '#FFC107', '#FF9800', '#F59E0B',
  '#EF4444', '#EC4899', '#8B5CF6', '#6366F1', '#3B82F6'
]

export default function Categories() {
  const { t } = useTranslation()
  const theme = useTheme()
  const [categories, setCategories] = useState<Category[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    color: PRESET_COLORS[0],
    icon: EMOJI_ICONS[0],
    type: 'expense' as 'income' | 'expense',
  })

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      const data = await window.electronAPI.db.getCategories()
      setCategories(data)
    } catch (error) {
      console.error('Error loading categories:', error)
    }
  }

  const handleOpenDialog = (category?: Category) => {
    if (category) {
      setEditingCategory(category)
      setFormData({
        name: category.name,
        color: category.color,
        icon: category.icon,
        type: category.type,
      })
    } else {
      setEditingCategory(null)
      setFormData({
        name: '',
        color: PRESET_COLORS[0],
        icon: EMOJI_ICONS[0],
        type: 'expense',
      })
    }
    setDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setDialogOpen(false)
    setEditingCategory(null)
  }

  const handleSave = async () => {
    try {
      if (editingCategory) {
        await window.electronAPI.db.updateCategory(editingCategory.id, formData)
      } else {
        await window.electronAPI.db.createCategory(formData)
      }
      loadCategories()
      handleCloseDialog()
    } catch (error) {
      console.error('Error saving category:', error)
    }
  }

  const handleDelete = async (id: number) => {
    if (window.confirm(t('common.confirm'))) {
      try {
        await window.electronAPI.db.deleteCategory(id)
        loadCategories()
      } catch (error) {
        console.error('Error deleting category:', error)
      }
    }
  }

  const incomeCategories = categories.filter((cat) => cat.type === 'income')
  const expenseCategories = categories.filter((cat) => cat.type === 'expense')

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          {t('categories.title')}
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
          sx={{ borderRadius: 2 }}
        >
          {t('categories.addCategory')}
        </Button>
      </Box>

      <Grid container spacing={3}>
        {/* Income Categories */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                <TrendingUp color="success" />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {t('categories.incomeCategories')}
                </Typography>
                <Chip label={incomeCategories.length} size="small" color="success" />
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {incomeCategories.map((category) => (
                  <Paper
                    key={category.id}
                    sx={{
                      p: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderLeft: `4px solid ${category.color}`,
                      '&:hover': {
                        boxShadow: theme.shadows[2],
                      },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography sx={{ fontSize: '1.5rem' }}>{category.icon}</Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {category.name}
                      </Typography>
                    </Box>
                    <Box>
                      <IconButton size="small" onClick={() => handleOpenDialog(category)}>
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(category.id)}
                        color="error"
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Box>
                  </Paper>
                ))}
                {incomeCategories.length === 0 && (
                  <Typography color="text.secondary" align="center" sx={{ py: 3 }}>
                    {t('common.loading')}
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Expense Categories */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                <TrendingDown color="error" />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {t('categories.expenseCategories')}
                </Typography>
                <Chip label={expenseCategories.length} size="small" color="error" />
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {expenseCategories.map((category) => (
                  <Paper
                    key={category.id}
                    sx={{
                      p: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderLeft: `4px solid ${category.color}`,
                      '&:hover': {
                        boxShadow: theme.shadows[2],
                      },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography sx={{ fontSize: '1.5rem' }}>{category.icon}</Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {category.name}
                      </Typography>
                    </Box>
                    <Box>
                      <IconButton size="small" onClick={() => handleOpenDialog(category)}>
                        <Edit fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(category.id)}
                        color="error"
                      >
                        <Delete fontSize="small" />
                      </IconButton>
                    </Box>
                  </Paper>
                ))}
                {expenseCategories.length === 0 && (
                  <Typography color="text.secondary" align="center" sx={{ py: 3 }}>
                    {t('common.loading')}
                  </Typography>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingCategory ? t('categories.editCategory') : t('categories.addCategory')}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 3 }}>
            <TextField
              label={t('categories.name')}
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              fullWidth
              required
            />

            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                {t('categories.type')}
              </Typography>
              <ToggleButtonGroup
                value={formData.type}
                exclusive
                onChange={(_, value) => value && setFormData({ ...formData, type: value })}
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

            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                {t('categories.icon')}
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {EMOJI_ICONS.map((emoji) => (
                  <IconButton
                    key={emoji}
                    onClick={() => setFormData({ ...formData, icon: emoji })}
                    sx={{
                      fontSize: '1.5rem',
                      border: formData.icon === emoji ? '2px solid' : '1px solid',
                      borderColor:
                        formData.icon === emoji ? theme.palette.primary.main : theme.palette.divider,
                      backgroundColor: formData.icon === emoji ? theme.palette.action.selected : 'transparent',
                    }}
                  >
                    {emoji}
                  </IconButton>
                ))}
              </Box>
            </Box>

            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                {t('categories.color')}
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
            disabled={!formData.name}
          >
            {t('common.save')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

