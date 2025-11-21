'use client'

import { AlertCircle, Bell, X } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { LoanWithPayments, calculateLoanStatus } from '@/lib/loan-calculations'
import Link from 'next/link'
import { useState } from 'react'

interface NotificationsBannerProps {
  loans: LoanWithPayments[]
}

interface Notification {
  id: string
  type: 'overdue' | 'upcoming'
  loan: LoanWithPayments
  message: string
  daysUntilDue?: number
}

export function NotificationsBanner({ loans }: NotificationsBannerProps) {
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set())
  const [showBanner, setShowBanner] = useState(true)
  
  const currentDate = new Date()
  const notifications: Notification[] = []

  loans.forEach((loan) => {
    const loanStatus = calculateLoanStatus(loan, currentDate)
    
    // Check for overdue payments
    if (loanStatus.status === 'overdue') {
      notifications.push({
        id: `overdue-${loan.id}`,
        type: 'overdue',
        loan,
        message: `${loan.borrower_name} está com pagamento atrasado`
      })
    }
    
    // Check for upcoming payments (within 3 days)
    const nextPaymentDate = new Date(loanStatus.nextPaymentDate)
    const today = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate())
    const daysUntilDue = Math.ceil((nextPaymentDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    
    if (daysUntilDue >= 0 && daysUntilDue <= 3 && loanStatus.status !== 'overdue') {
      const dayText = daysUntilDue === 0 ? 'hoje' : daysUntilDue === 1 ? 'amanhã' : `em ${daysUntilDue} dias`
      notifications.push({
        id: `upcoming-${loan.id}`,
        type: 'upcoming',
        loan,
        message: `Pagamento de ${loan.borrower_name} vence ${dayText}`,
        daysUntilDue
      })
    }
  })

  const visibleNotifications = notifications.filter(n => !dismissedIds.has(n.id))

  if (!showBanner || visibleNotifications.length === 0) return null

  const overdueCount = visibleNotifications.filter(n => n.type === 'overdue').length
  const upcomingCount = visibleNotifications.filter(n => n.type === 'upcoming').length

  const dismissNotification = (id: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDismissedIds(prev => new Set(prev).add(id))
  }

  const dismissBanner = () => {
    setShowBanner(false)
  }

  return (
    <div className="space-y-3 mb-6">
      {/* Summary Alert */}
      <Alert variant={overdueCount > 0 ? "destructive" : "default"} className="border-2 relative">
        <Bell className="h-4 w-4" />
        <AlertTitle className="text-sm sm:text-base font-semibold pr-8">
          Notificações de Pagamento
        </AlertTitle>
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-2 h-6 w-6"
          onClick={dismissBanner}
        >
          <X className="h-4 w-4" />
        </Button>
        <AlertDescription className="text-xs sm:text-sm mt-2">
          <div className="flex flex-wrap gap-2">
            {overdueCount > 0 && (
              <Badge variant="destructive" className="text-xs">
                {overdueCount} {overdueCount === 1 ? 'atrasado' : 'atrasados'}
              </Badge>
            )}
            {upcomingCount > 0 && (
              <Badge variant="secondary" className="text-xs">
                {upcomingCount} próximo{upcomingCount !== 1 ? 's' : ''} do vencimento
              </Badge>
            )}
          </div>
        </AlertDescription>
      </Alert>

      {/* Individual Notifications */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {visibleNotifications.map((notification) => (
          <Link 
            key={notification.id} 
            href={`/loans/${notification.loan.id}`}
            className="block"
          >
            <Alert 
              variant={notification.type === 'overdue' ? "destructive" : "default"}
              className="cursor-pointer transition-all hover:shadow-md border hover:border-slate-400 relative pr-10"
            >
              <AlertCircle className="h-4 w-4" />
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1 h-6 w-6"
                onClick={(e) => dismissNotification(notification.id, e)}
              >
                <X className="h-3 w-3" />
              </Button>
              <AlertDescription className="text-xs sm:text-sm">
                <span className="font-medium">{notification.message}</span>
                {notification.daysUntilDue !== undefined && notification.daysUntilDue === 0 && (
                  <Badge variant="outline" className="ml-2 text-xs">
                    Hoje
                  </Badge>
                )}
              </AlertDescription>
            </Alert>
          </Link>
        ))}
      </div>
    </div>
  )
}
