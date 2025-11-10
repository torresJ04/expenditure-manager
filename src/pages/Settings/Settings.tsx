import { useState } from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  useTheme,
  Alert,
  Snackbar,
} from '@mui/material'
import {
  Language,
  FileDownload,
  FileUpload,
  Settings as SettingsIcon,
} from '@mui/icons-material'
import { useTranslation } from 'react-i18next'

export default function Settings() {
  const { t, i18n } = useTranslation()
  const theme = useTheme()
  const [snackbar, setSnackbar] = useState<{
    open: boolean
    message: string
    severity: 'success' | 'error'
  }>({
    open: false,
    message: '',
    severity: 'success',
  })

  const handleLanguageChange = (language: string) => {
    i18n.changeLanguage(language)
    localStorage.setItem('language', language)
    setSnackbar({
      open: true,
      message: t('settings.title'),
      severity: 'success',
    })
  }

  const handleExportData = async () => {
    try {
      const data = await window.electronAPI.db.exportData()
      
      // Convert to JSON
      const jsonString = JSON.stringify(data, null, 2)
      const blob = new Blob([jsonString], { type: 'application/json' })
      
      // Create download link
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `expenditure-manager-backup-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      setSnackbar({
        open: true,
        message: t('settings.exportSuccess'),
        severity: 'success',
      })
    } catch (error) {
      console.error('Error exporting data:', error)
      setSnackbar({
        open: true,
        message: t('common.error'),
        severity: 'error',
      })
    }
  }

  const handleImportData = async () => {
    if (!window.confirm(t('settings.confirmImport'))) {
      return
    }

    try {
      // Create file input
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'application/json'
      
      input.onchange = async (e) => {
        const file = (e.target as HTMLInputElement).files?.[0]
        if (!file) return
        
        const reader = new FileReader()
        reader.onload = async (event) => {
          try {
            const data = JSON.parse(event.target?.result as string)
            await window.electronAPI.db.importData(data)
            
            setSnackbar({
              open: true,
              message: t('settings.importSuccess'),
              severity: 'success',
            })
            
            // Reload page after import
            setTimeout(() => {
              window.location.reload()
            }, 1500)
          } catch (error) {
            console.error('Error importing data:', error)
            setSnackbar({
              open: true,
              message: t('common.error'),
              severity: 'error',
            })
          }
        }
        reader.readAsText(file)
      }
      
      input.click()
    } catch (error) {
      console.error('Error importing data:', error)
      setSnackbar({
        open: true,
        message: t('common.error'),
        severity: 'error',
      })
    }
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <SettingsIcon sx={{ fontSize: 32, color: theme.palette.primary.main }} />
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          {t('settings.title')}
        </Typography>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <Language color="primary" />
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {t('settings.language')}
            </Typography>
          </Box>
          <FormControl fullWidth>
            <InputLabel>{t('settings.language')}</InputLabel>
            <Select
              value={i18n.language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              label={t('settings.language')}
            >
              <MenuItem value="en">English</MenuItem>
              <MenuItem value="pt-BR">Português (Brasil)</MenuItem>
            </Select>
          </FormControl>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
            {t('settings.exportData')} / {t('settings.importData')}
          </Typography>
          
          <Alert severity="info" sx={{ mb: 3 }}>
            <Typography variant="body2">
              {i18n.language === 'pt-BR'
                ? 'Exporte seus dados regularmente para ter um backup seguro. Os dados são salvos em formato JSON e podem ser importados novamente a qualquer momento.'
                : 'Export your data regularly to have a safe backup. Data is saved in JSON format and can be imported again at any time.'}
            </Typography>
          </Alert>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Button
              variant="contained"
              startIcon={<FileDownload />}
              onClick={handleExportData}
              size="large"
              sx={{ py: 1.5 }}
            >
              {t('settings.exportData')}
            </Button>
            
            <Divider />
            
            <Button
              variant="outlined"
              startIcon={<FileUpload />}
              onClick={handleImportData}
              size="large"
              color="warning"
              sx={{ py: 1.5 }}
            >
              {t('settings.importData')}
            </Button>
            
            <Alert severity="warning">
              <Typography variant="body2">
                {i18n.language === 'pt-BR'
                  ? 'ATENÇÃO: Importar dados substituirá todos os dados existentes. Certifique-se de ter um backup antes de continuar.'
                  : 'WARNING: Importing data will replace all existing data. Make sure you have a backup before proceeding.'}
              </Typography>
            </Alert>
          </Box>
        </CardContent>
      </Card>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

