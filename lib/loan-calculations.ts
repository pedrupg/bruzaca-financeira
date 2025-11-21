export interface Loan {
  id: string
  borrower_name: string
  loan_amount: number
  interest_rate: number
  start_date: string
  payment_day: number
}

export interface Payment {
  id: string
  loan_id: string
  payment_date: string
  amount_paid: number
}

export interface LoanWithPayments extends Loan {
  payments: Payment[]
}

export interface LoanStatus {
  totalPaid: number
  balance: number
  expectedPayment: number
  currentMonthPaid: number
  status: "up-to-date" | "overdue"
  monthsActive: number
  nextPaymentDate: string
  totalExpected: number
  daysOverdue: number
  lateFees: number
  totalWithLateFees: number
}

const DAILY_LATE_FEE = 10

function calculateLateFees(loan: LoanWithPayments, currentDate: Date): { daysOverdue: number; lateFees: number } {
  const startDate = new Date(loan.start_date)
  let daysOverdue = 0
  let lateFees = 0

  // Get all payment due dates from start until now
  const paymentDates: Date[] = []
  const date = new Date(startDate.getFullYear(), startDate.getMonth(), loan.payment_day)

  // If start date is after payment day, start from next month
  if (startDate.getDate() > loan.payment_day) {
    date.setMonth(date.getMonth() + 1)
  }

  while (date <= currentDate) {
    paymentDates.push(new Date(date))
    date.setMonth(date.getMonth() + 1)
  }

  // Calculate expected payment amount
  const monthlyInterestRate = Number(loan.interest_rate) / 100
  const expectedPayment = Number(loan.loan_amount) * monthlyInterestRate

  // Sort payments by date
  const sortedPayments = [...loan.payments].sort(
    (a, b) => new Date(a.payment_date).getTime() - new Date(b.payment_date).getTime(),
  )

  let paymentIndex = 0
  let accumulatedPayment = 0

  // For each payment due date, check if payment was made on time
  for (const dueDate of paymentDates) {
    accumulatedPayment = 0

    // Collect all payments made for this period
    while (paymentIndex < sortedPayments.length) {
      const payment = sortedPayments[paymentIndex]
      const paymentDate = new Date(payment.payment_date)

      if (paymentDate <= dueDate) {
        accumulatedPayment += Number(payment.amount_paid)
        paymentIndex++
      } else {
        break
      }
    }

    // Check if payment was sufficient
    if (accumulatedPayment < expectedPayment) {
      // Calculate days from day after due date until payment or current date
      const dayAfterDue = new Date(dueDate)
      dayAfterDue.setDate(dayAfterDue.getDate() + 1)

      // Find when this payment was completed (if at all)
      let paymentCompletedDate = currentDate
      let totalForThisPeriod = accumulatedPayment

      for (let i = paymentIndex; i < sortedPayments.length; i++) {
        const futurePayment = sortedPayments[i]
        totalForThisPeriod += Number(futurePayment.amount_paid)

        if (totalForThisPeriod >= expectedPayment) {
          paymentCompletedDate = new Date(futurePayment.payment_date)
          break
        }
      }

      // Calculate days overdue (from day after due date)
      const endDate = paymentCompletedDate > currentDate ? currentDate : paymentCompletedDate
      const daysLate = Math.max(0, Math.floor((endDate.getTime() - dayAfterDue.getTime()) / (1000 * 60 * 60 * 24)))

      if (daysLate > 0) {
        daysOverdue += daysLate
        lateFees += daysLate * DAILY_LATE_FEE
      }
    }
  }

  return { daysOverdue, lateFees }
}

export function calculateLoanStatus(loan: LoanWithPayments, currentDate: Date = new Date()): LoanStatus {
  const startDate = new Date(loan.start_date)
  const totalPaid = loan.payments.reduce((sum, p) => sum + Number(p.amount_paid), 0)

  // Calculate months active (from start date to current date)
  const monthsActive = Math.max(
    0,
    (currentDate.getFullYear() - startDate.getFullYear()) * 12 + (currentDate.getMonth() - startDate.getMonth()) + 1,
  )

  // Calculate monthly interest payment (only interest, not principal)
  const monthlyInterestRate = Number(loan.interest_rate) / 100
  const monthlyInterest = Number(loan.loan_amount) * monthlyInterestRate
  const expectedPayment = monthlyInterest

  // Calculate total expected payments by now
  const totalExpected = expectedPayment * monthsActive

  const { daysOverdue, lateFees } = calculateLateFees(loan, currentDate)

  const balance = totalExpected - totalPaid
  const totalWithLateFees = balance + lateFees

  // Check current month payment status
  const currentMonth = currentDate.getMonth()
  const currentYear = currentDate.getFullYear()
  const currentMonthPaid = loan.payments
    .filter((p) => {
      const paymentDate = new Date(p.payment_date)
      return paymentDate.getMonth() === currentMonth && paymentDate.getFullYear() === currentYear
    })
    .reduce((sum, p) => sum + Number(p.amount_paid), 0)

  // Determine status: overdue if past payment day and current month payment is insufficient
  const paymentDay = loan.payment_day
  const today = currentDate.getDate()

  // If we're past the payment day in current month and haven't paid enough this month
  const isOverdue = today > paymentDay && currentMonthPaid < expectedPayment
  const status = isOverdue ? "overdue" : "up-to-date"

  // Calculate next payment date
  let nextPaymentDate: Date
  if (today <= paymentDay) {
    // Next payment is this month
    nextPaymentDate = new Date(currentYear, currentMonth, paymentDay)
  } else {
    // Next payment is next month
    nextPaymentDate = new Date(currentYear, currentMonth + 1, paymentDay)
  }

  return {
    totalPaid,
    balance,
    expectedPayment,
    currentMonthPaid,
    status,
    monthsActive,
    nextPaymentDate: nextPaymentDate.toISOString().split("T")[0],
    totalExpected,
    daysOverdue,
    lateFees,
    totalWithLateFees,
  }
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(amount)
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString + "T00:00:00")
  const day = String(date.getDate()).padStart(2, "0")
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}
