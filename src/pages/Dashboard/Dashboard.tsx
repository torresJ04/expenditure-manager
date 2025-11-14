import { useEffect, useState } from 'react'
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  IconButton,
  useTheme,
  Paper,
  Chip,
} from '@mui/material'
import {
  TrendingUp,
  TrendingDown,
  AccountBalance,
  NavigateBefore,
  NavigateNext,
} from '@mui/icons-material'
import { useTranslation } from 'react-i18next'
import { DashboardData } from '../../types'
import { format } from 'date-fns'
import { ptBR, enUS } from 'date-fns/locale'
import { parseLocalDate } from '../../utils/dateUtils'

export default function Dashboard() {
  const { t, i18n } = useTranslation()
  const theme = useTheme()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  const locale = i18n.language === 'pt-BR' ? ptBR : enUS

  useEffect(() => {
    loadDashboardData()
  }, [currentDate])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      // Generate recurring transactions first
      await window.electronAPI.db.generateRecurringTransactions()
      
      const year = currentDate.getFullYear()
      const month = currentDate.getMonth() + 1
      const data = await window.electronAPI.db.getDashboardData(year, month)
      setDashboardData(data)
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  }

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat(i18n.language, {
      style: 'currency',
      currency: i18n.language === 'pt-BR' ? 'BRL' : 'USD',
    }).format(value)
  }

  if (loading || !dashboardData) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <Typography>{t('common.loading')}</Typography>
      </Box>
    )
  }

  return (
    <Box>
      {/* Month Selector */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 4,
          gap: 2,
        }}
      >
        <IconButton onClick={handlePreviousMonth} size="large">
          <NavigateBefore />
        </IconButton>
        <Typography variant="h4" sx={{ fontWeight: 700, minWidth: 200, textAlign: 'center' }}>
          {format(currentDate, 'MMMM yyyy', { locale })}
        </Typography>
        <IconButton onClick={handleNextMonth} size="large">
          <NavigateNext />
        </IconButton>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <Card
            sx={{
              background: `linear-gradient(135deg, ${theme.palette.success.main} 0%, ${theme.palette.success.dark} 100%)`,
              color: 'white',
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>
                    {t('dashboard.totalIncome')}
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {formatCurrency(dashboardData.totalIncome)}
                  </Typography>
                </Box>
                <TrendingUp sx={{ fontSize: 48, opacity: 0.7 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card
            sx={{
              background: `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${theme.palette.error.dark} 100%)`,
              color: 'white',
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>
                    {t('dashboard.totalExpense')}
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {formatCurrency(dashboardData.totalExpense)}
                  </Typography>
                </Box>
                <TrendingDown sx={{ fontSize: 48, opacity: 0.7 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card
            sx={{
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
              color: 'white',
            }}
          >
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>
                    {t('dashboard.balance')}
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    {formatCurrency(dashboardData.balance)}
                  </Typography>
                </Box>
                <AccountBalance sx={{ fontSize: 48, opacity: 0.7 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Expenses by Category */}
      {dashboardData.byCategory.filter((cat) => cat.type === 'expense').length > 0 && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
              {t('dashboard.byCategory')} - {t('transactions.expense')}
            </Typography>
            <Grid container spacing={2}>
              {dashboardData.byCategory
                .filter((cat) => cat.type === 'expense')
                .map((category, index) => (
                  <Grid item xs={12} sm={6} md={4} key={index}>
                    <Paper
                      sx={{
                        p: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderLeft: `4px solid ${category.color}`,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Typography sx={{ fontSize: '1.5rem' }}>{category.icon}</Typography>
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            {category.name}
                          </Typography>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            {formatCurrency(category.total)}
                          </Typography>
                        </Box>
                      </Box>
                    </Paper>
                  </Grid>
                ))}
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Recent Transactions */}
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
            {t('dashboard.recentTransactions')}
          </Typography>
          {dashboardData.transactions.slice(0, 10).map((transaction) => (
            <Box
              key={transaction.id}
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                py: 2,
                borderBottom: `1px solid ${theme.palette.divider}`,
                '&:last-child': {
                  borderBottom: 'none',
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2,
                    backgroundColor: transaction.category_color || theme.palette.grey[300],
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.2rem',
                  }}
                >
                  {transaction.type === 'income' ? '💰' : '💳'}
                </Box>
                <Box>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {transaction.description}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {format(parseLocalDate(transaction.transaction_date), 'PPP', { locale })}
                    {transaction.category_name && ` • ${transaction.category_name}`}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ textAlign: 'right' }}>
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
                {transaction.installment_number && transaction.installment_total && (
                  <Chip
                    label={`${transaction.installment_number}/${transaction.installment_total}`}
                    size="small"
                    sx={{ mt: 0.5 }}
                  />
                )}
              </Box>
            </Box>
          ))}
          {dashboardData.transactions.length === 0 && (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography color="text.secondary">
                {t('transactions.title')} {t('common.loading').toLowerCase()}
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  )
}

