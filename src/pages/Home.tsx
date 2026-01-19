import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Upload,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle,
  DollarSign,
  Calendar,
  MapPin,
  User,
  Send,
  ArrowRight,
  ArrowLeft,
  Home as HomeIcon,
  Clock,
  Mail,
  TrendingUp,
  Search,
  Filter,
  Plus,
  Loader2,
  ChevronRight,
  Shield,
  FileCheck,
  Users
} from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'

// Agent IDs from workflow.json
const AGENT_IDS = {
  RECEIPT_AUTHENTICITY: '696e2f80e1e4c42b224b21c0',
  POLICY_COMPLIANCE: '696e2fa0c3a33af8ef063092',
  AMOUNT_VERIFICATION: '696e2fbde1e4c42b224b21d4',
  EXPENSE_VALIDATION_MANAGER: '696e2fdbc3a33af8ef063099',
  EMPLOYEE_DATA: '696e300ac3a33af8ef0630a4',
  ATTENDANCE_VERIFICATION: '696e302dc3a33af8ef0630a8',
  MANAGER_REVIEW: '696e304ec3a33af8ef0630b0'
} as const

// TypeScript interfaces based on ACTUAL test responses

// Receipt Authenticity Agent Response
interface ReceiptAuthenticityResult {
  is_authentic: boolean
  confidence_score: number
  fraud_indicators: string[]
  validation_checks: {
    format_valid: boolean
    fonts_consistent: boolean
    dates_logical: boolean
    totals_match: boolean
  }
  recommendation: string
  reasoning: string
}

// Policy Compliance Agent Response
interface PolicyComplianceResult {
  is_compliant: boolean
  violations: string[]
  policy_checks: {
    within_spending_limit: boolean
    eligible_expense_type: boolean
    category_rules_met: boolean
    documentation_sufficient: boolean
  }
  applicable_policies: string[]
  recommendation: string
  reasoning: string
}

// Amount Verification Agent Response
interface AmountVerificationResult {
  is_valid: boolean
  anomalies_detected: string[]
  verification_checks: {
    amount_reasonable: boolean
    location_valid: boolean
    timing_appropriate: boolean
    pattern_normal: boolean
  }
  risk_score: number
  typical_range: {
    min: number
    max: number
    average: number
  }
  recommendation: string
  reasoning: string
}

// Expense Validation Manager Response
interface ExpenseValidationManagerResult {
  overall_validation: string
  validation_summary: {
    receipt_authenticity: {
      passed: boolean
      details: string
    }
    policy_compliance: {
      passed: boolean
      details: string
    }
    amount_verification: {
      passed: boolean
      details: string
    }
  }
  sub_agent_results: {
    receipt_agent: Partial<ReceiptAuthenticityResult>
    policy_agent: Partial<PolicyComplianceResult>
    amount_agent: Partial<AmountVerificationResult>
  }
  final_recommendation: string
  workflow_stopped: boolean
  stop_reason?: string
  next_steps: string[]
}

// Employee Data Agent Response
interface EmployeeDataResult {
  is_eligible: boolean
  employee_info: {
    employee_id: string
    full_name: string
    department: string
    default_work_location: string
    employment_status: string
    has_restaurant_access: boolean
  }
  eligibility_checks: {
    active_employment: boolean
    authorized_location: boolean
    department_approved: boolean
    benefits_active: boolean
  }
  ineligibility_reasons: string[]
  recommendation: string
  reasoning: string
}

// Attendance Verification Agent Response
interface AttendanceVerificationResult {
  attendance_verified: boolean
  attendance_details: {
    date: string
    was_working: boolean
    attendance_status: string
    clock_in_time: string
    clock_out_time: string
    location: string
  }
  schedule_alignment: {
    expense_during_work_hours: boolean
    location_matches: boolean
    date_valid: boolean
  }
  discrepancies: string[]
  recommendation: string
  reasoning: string
}

// Manager Review Agent Response
interface ManagerReviewResult {
  escalation_initiated: boolean
  email_sent: boolean
  email_details: {
    to: string
    subject: string
    sent_at: string
  }
  escalation_info: {
    expense_id: string
    employee_name: string
    amount: number
    reason_for_escalation: string
    manager_name: string
  }
  approval_status: string
  next_steps: string[]
  reasoning: string
}

// Expense submission form data
interface ExpenseFormData {
  category: string
  amount: string
  date: string
  location: string
  description: string
  employee_id: string
  receipt_image?: File
}

// Expense record for history
interface ExpenseRecord {
  id: string
  category: string
  amount: number
  date: string
  location: string
  description: string
  employee_id: string
  status: 'pending' | 'approved' | 'rejected'
  submitted_at: string
  validation_result?: ExpenseValidationManagerResult
  employee_result?: EmployeeDataResult
  attendance_result?: AttendanceVerificationResult
  manager_result?: ManagerReviewResult
}

// Screen types
type Screen =
  | 'dashboard'
  | 'submission'
  | 'validation'
  | 'employee'
  | 'attendance'
  | 'escalation'
  | 'history'

// Dashboard Stats Component
function DashboardStats({ expenses }: { expenses: ExpenseRecord[] }) {
  const stats = {
    pending: expenses.filter(e => e.status === 'pending').length,
    approved: expenses.filter(e => e.status === 'approved').length,
    rejected: expenses.filter(e => e.status === 'rejected').length,
    total: expenses.reduce((sum, e) => sum + e.amount, 0)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">Pending</CardTitle>
          <Clock className="h-4 w-4 text-yellow-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900">{stats.pending}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">Approved</CardTitle>
          <CheckCircle className="h-4 w-4 text-green-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900">{stats.approved}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">Rejected</CardTitle>
          <XCircle className="h-4 w-4 text-red-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900">{stats.rejected}</div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">Total Amount</CardTitle>
          <DollarSign className="h-4 w-4 text-blue-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-900">${stats.total.toFixed(2)}</div>
        </CardContent>
      </Card>
    </div>
  )
}

// Recent Expenses List Component
function RecentExpensesList({ expenses, onViewDetails }: { expenses: ExpenseRecord[]; onViewDetails: (expense: ExpenseRecord) => void }) {
  const recent = expenses.slice(0, 5)

  if (recent.length === 0) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>No expenses yet</AlertTitle>
        <AlertDescription>Submit your first expense to get started.</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-4">
      {recent.map(expense => (
        <Card key={expense.id} className="cursor-pointer hover:bg-gray-50 transition-colors" onClick={() => onViewDetails(expense)}>
          <CardContent className="flex items-center justify-between p-4">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="font-medium text-gray-900">{expense.category}</div>
                <div className="text-sm text-gray-500">{expense.date} · {expense.location}</div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="font-bold text-gray-900">${expense.amount.toFixed(2)}</div>
                <Badge
                  variant={expense.status === 'approved' ? 'default' : expense.status === 'rejected' ? 'destructive' : 'secondary'}
                  className="mt-1"
                >
                  {expense.status}
                </Badge>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

// Validation Check Card Component
function ValidationCheckCard({
  title,
  icon: Icon,
  passed,
  details,
  checks
}: {
  title: string
  icon: any
  passed: boolean
  details: string
  checks?: Record<string, boolean>
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${passed ? 'bg-green-100' : 'bg-red-100'}`}>
            <Icon className={`h-5 w-5 ${passed ? 'text-green-600' : 'text-red-600'}`} />
          </div>
          <div className="flex-1">
            <CardTitle className="text-lg">{title}</CardTitle>
            <div className="flex items-center gap-2 mt-1">
              {passed ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4 text-red-600" />
              )}
              <span className={`text-sm font-medium ${passed ? 'text-green-600' : 'text-red-600'}`}>
                {passed ? 'Passed' : 'Failed'}
              </span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-700 mb-3">{details}</p>
        {checks && (
          <div className="space-y-2">
            {Object.entries(checks).map(([key, value]) => (
              <div key={key} className="flex items-center gap-2">
                {value ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-600" />
                )}
                <span className="text-sm text-gray-600">
                  {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default function Home() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard')
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([])
  const [currentExpense, setCurrentExpense] = useState<ExpenseRecord | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [formData, setFormData] = useState<ExpenseFormData>({
    category: '',
    amount: '',
    date: '',
    location: '',
    description: '',
    employee_id: ''
  })
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null)

  // Search and filter for history
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')

  // Handle form input changes
  const handleInputChange = (field: keyof ExpenseFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  // Handle file upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFormData(prev => ({ ...prev, receipt_image: file }))
      const reader = new FileReader()
      reader.onloadend = () => {
        setReceiptPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  // Submit expense for validation
  const handleSubmitExpense = async () => {
    if (!formData.category || !formData.amount || !formData.date || !formData.employee_id) {
      setError('Please fill in all required fields')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const message = `Process expense validation for: Receipt image from ${formData.category}, Amount: $${formData.amount}, Category: ${formData.category}, Date: ${formData.date}, Employee ID: ${formData.employee_id}, Location: ${formData.location}, Description: ${formData.description}`

      const result = await callAIAgent(message, AGENT_IDS.EXPENSE_VALIDATION_MANAGER)

      if (result.success && result.response.status === 'success') {
        const validationResult = result.response.result as ExpenseValidationManagerResult

        const newExpense: ExpenseRecord = {
          id: `EXP${Date.now()}`,
          category: formData.category,
          amount: parseFloat(formData.amount),
          date: formData.date,
          location: formData.location,
          description: formData.description,
          employee_id: formData.employee_id,
          status: 'pending',
          submitted_at: new Date().toISOString(),
          validation_result: validationResult
        }

        setCurrentExpense(newExpense)
        setExpenses(prev => [newExpense, ...prev])
        setCurrentScreen('validation')
      } else {
        setError(result.error || 'Validation failed')
      }
    } catch (err) {
      setError('Network error during validation')
    } finally {
      setLoading(false)
    }
  }

  // Verify employee eligibility
  const handleVerifyEmployee = async () => {
    if (!currentExpense) return

    setLoading(true)
    setError(null)

    try {
      const message = `Verify employee eligibility: Employee ID: ${currentExpense.employee_id}, Department: Engineering, Work Location: ${currentExpense.location}, Employment Status: Full-time, Requesting reimbursement for: ${currentExpense.category}`

      const result = await callAIAgent(message, AGENT_IDS.EMPLOYEE_DATA)

      if (result.success && result.response.status === 'success') {
        const employeeResult = result.response.result as EmployeeDataResult

        setCurrentExpense(prev => prev ? { ...prev, employee_result: employeeResult } : null)
        setCurrentScreen('employee')
      } else {
        setError(result.error || 'Employee verification failed')
      }
    } catch (err) {
      setError('Network error during employee verification')
    } finally {
      setLoading(false)
    }
  }

  // Check attendance
  const handleCheckAttendance = async () => {
    if (!currentExpense) return

    setLoading(true)
    setError(null)

    try {
      const message = `Verify attendance for expense: Employee ID: ${currentExpense.employee_id}, Expense Date: ${currentExpense.date}, Expense Time: 12:30 PM, Expense Location: ${currentExpense.location}. Check if employee was working that day and if location matches.`

      const result = await callAIAgent(message, AGENT_IDS.ATTENDANCE_VERIFICATION)

      if (result.success && result.response.status === 'success') {
        const attendanceResult = result.response.result as AttendanceVerificationResult

        setCurrentExpense(prev => prev ? { ...prev, attendance_result: attendanceResult } : null)
        setCurrentScreen('attendance')
      } else {
        setError(result.error || 'Attendance verification failed')
      }
    } catch (err) {
      setError('Network error during attendance verification')
    } finally {
      setLoading(false)
    }
  }

  // Request manager review
  const handleManagerReview = async () => {
    if (!currentExpense) return

    setLoading(true)
    setError(null)

    try {
      const message = `Prepare manager escalation email for: Employee: ${currentExpense.employee_result?.employee_info.full_name || 'Unknown'} (${currentExpense.employee_id}), Expense: $${currentExpense.amount} ${currentExpense.category}, Category: ${currentExpense.category}, Reason for escalation: Requires manager approval for expense validation`

      const result = await callAIAgent(message, AGENT_IDS.MANAGER_REVIEW)

      if (result.success && result.response.status === 'success') {
        const managerResult = result.response.result as ManagerReviewResult

        setCurrentExpense(prev => {
          if (!prev) return null
          const updated = { ...prev, manager_result: managerResult, status: 'pending' as const }
          setExpenses(prevExpenses => prevExpenses.map(e => e.id === prev.id ? updated : e))
          return updated
        })
        setCurrentScreen('escalation')
      } else {
        setError(result.error || 'Manager review request failed')
      }
    } catch (err) {
      setError('Network error during manager review')
    } finally {
      setLoading(false)
    }
  }

  // Approve expense (after all checks pass)
  const handleApproveExpense = () => {
    if (!currentExpense) return

    setCurrentExpense(prev => {
      if (!prev) return null
      const updated = { ...prev, status: 'approved' as const }
      setExpenses(prevExpenses => prevExpenses.map(e => e.id === prev.id ? updated : e))
      return updated
    })
    setCurrentScreen('dashboard')
  }

  // Reject expense
  const handleRejectExpense = () => {
    if (!currentExpense) return

    setCurrentExpense(prev => {
      if (!prev) return null
      const updated = { ...prev, status: 'rejected' as const }
      setExpenses(prevExpenses => prevExpenses.map(e => e.id === prev.id ? updated : e))
      return updated
    })
    setCurrentScreen('dashboard')
  }

  // Reset form
  const resetForm = () => {
    setFormData({
      category: '',
      amount: '',
      date: '',
      location: '',
      description: '',
      employee_id: ''
    })
    setReceiptPreview(null)
    setCurrentExpense(null)
    setError(null)
  }

  // Navigate to new submission
  const handleNewExpense = () => {
    resetForm()
    setCurrentScreen('submission')
  }

  // Filter expenses for history
  const filteredExpenses = expenses.filter(expense => {
    const matchesSearch = expense.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      expense.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      expense.employee_id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === 'all' || expense.status === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <DollarSign className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Expense Management</h1>
                <p className="text-sm text-gray-500">Track and validate your expenses</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={currentScreen === 'dashboard' ? 'default' : 'outline'}
                onClick={() => setCurrentScreen('dashboard')}
              >
                <HomeIcon className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
              <Button
                variant={currentScreen === 'history' ? 'default' : 'outline'}
                onClick={() => setCurrentScreen('history')}
              >
                <FileText className="h-4 w-4 mr-2" />
                History
              </Button>
              <Button onClick={handleNewExpense}>
                <Plus className="h-4 w-4 mr-2" />
                New Expense
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Display */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Dashboard Screen */}
        {currentScreen === 'dashboard' && (
          <div>
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome back!</h2>
              <p className="text-gray-600">Here's an overview of your expense submissions</p>
            </div>

            <DashboardStats expenses={expenses} />

            <Card>
              <CardHeader>
                <CardTitle>Recent Submissions</CardTitle>
                <CardDescription>Your latest expense submissions</CardDescription>
              </CardHeader>
              <CardContent>
                <RecentExpensesList expenses={expenses} onViewDetails={(expense) => {
                  setCurrentExpense(expense)
                  setCurrentScreen('validation')
                }} />
              </CardContent>
            </Card>
          </div>
        )}

        {/* Expense Submission Screen */}
        {currentScreen === 'submission' && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Submit New Expense</h2>
                <p className="text-gray-600">Fill in the details and upload your receipt</p>
              </div>
              <Button variant="outline" onClick={() => setCurrentScreen('dashboard')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Receipt Upload */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    Receipt Upload
                  </CardTitle>
                  <CardDescription>Upload a photo or scan of your receipt</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    {receiptPreview ? (
                      <div className="space-y-4">
                        <img src={receiptPreview} alt="Receipt preview" className="max-h-64 mx-auto rounded-lg" />
                        <Button variant="outline" onClick={() => {
                          setReceiptPreview(null)
                          setFormData(prev => ({ ...prev, receipt_image: undefined }))
                        }}>
                          Remove
                        </Button>
                      </div>
                    ) : (
                      <div>
                        <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-sm text-gray-600 mb-4">Drag and drop or click to upload</p>
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="max-w-xs mx-auto"
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Expense Details Form */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Expense Details
                  </CardTitle>
                  <CardDescription>Enter the expense information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="employee_id">Employee ID *</Label>
                    <Input
                      id="employee_id"
                      value={formData.employee_id}
                      onChange={(e) => handleInputChange('employee_id', e.target.value)}
                      placeholder="EMP001"
                    />
                  </div>

                  <div>
                    <Label htmlFor="category">Category *</Label>
                    <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                      <SelectTrigger id="category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Meals">Meals</SelectItem>
                        <SelectItem value="Travel">Travel</SelectItem>
                        <SelectItem value="Accommodation">Accommodation</SelectItem>
                        <SelectItem value="Office Supplies">Office Supplies</SelectItem>
                        <SelectItem value="Entertainment">Entertainment</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="amount">Amount ($) *</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="amount"
                        type="number"
                        step="0.01"
                        value={formData.amount}
                        onChange={(e) => handleInputChange('amount', e.target.value)}
                        placeholder="0.00"
                        className="pl-9"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="date">Date *</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="date"
                        type="date"
                        value={formData.date}
                        onChange={(e) => handleInputChange('date', e.target.value)}
                        className="pl-9"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="location">Location</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="location"
                        value={formData.location}
                        onChange={(e) => handleInputChange('location', e.target.value)}
                        placeholder="Seattle"
                        className="pl-9"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Brief description of the expense"
                      rows={3}
                    />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={handleSubmitExpense} disabled={loading} className="w-full">
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Submit for Validation
                      </>
                    )}
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        )}

        {/* Validation Results Screen */}
        {currentScreen === 'validation' && currentExpense?.validation_result && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Validation Results</h2>
                <p className="text-gray-600">Review the automated validation checks</p>
              </div>
              <Button variant="outline" onClick={() => setCurrentScreen('dashboard')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </div>

            {/* Expense Summary */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Expense Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-sm text-gray-500">Category</div>
                    <div className="font-medium text-gray-900">{currentExpense.category}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Amount</div>
                    <div className="font-medium text-gray-900">${currentExpense.amount.toFixed(2)}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Date</div>
                    <div className="font-medium text-gray-900">{currentExpense.date}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Location</div>
                    <div className="font-medium text-gray-900">{currentExpense.location || 'N/A'}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Overall Validation Status */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {currentExpense.validation_result.overall_validation === 'APPROVED' ? (
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  ) : (
                    <AlertCircle className="h-6 w-6 text-yellow-600" />
                  )}
                  Overall Status: {currentExpense.validation_result.overall_validation}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="font-medium text-gray-900">Recommendation: {currentExpense.validation_result.final_recommendation}</div>
                  {currentExpense.validation_result.workflow_stopped && (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Workflow Stopped</AlertTitle>
                      <AlertDescription>{currentExpense.validation_result.stop_reason}</AlertDescription>
                    </Alert>
                  )}
                  {currentExpense.validation_result.next_steps.length > 0 && (
                    <div className="mt-4">
                      <div className="font-medium text-gray-900 mb-2">Next Steps:</div>
                      <ul className="list-disc list-inside space-y-1">
                        {currentExpense.validation_result.next_steps.map((step, i) => (
                          <li key={i} className="text-sm text-gray-600">{step}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Validation Checks */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <ValidationCheckCard
                title="Receipt Authenticity"
                icon={Shield}
                passed={currentExpense.validation_result.validation_summary.receipt_authenticity.passed}
                details={currentExpense.validation_result.validation_summary.receipt_authenticity.details}
                checks={currentExpense.validation_result.sub_agent_results.receipt_agent.validation_checks}
              />

              <ValidationCheckCard
                title="Policy Compliance"
                icon={FileCheck}
                passed={currentExpense.validation_result.validation_summary.policy_compliance.passed}
                details={currentExpense.validation_result.validation_summary.policy_compliance.details}
                checks={currentExpense.validation_result.sub_agent_results.policy_agent.policy_checks}
              />

              <ValidationCheckCard
                title="Amount Verification"
                icon={DollarSign}
                passed={currentExpense.validation_result.validation_summary.amount_verification.passed}
                details={currentExpense.validation_result.validation_summary.amount_verification.details}
                checks={currentExpense.validation_result.sub_agent_results.amount_agent.verification_checks}
              />
            </div>

            {/* Detailed Results */}
            {currentExpense.validation_result.sub_agent_results.receipt_agent.fraud_indicators && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Detailed Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <Tabs defaultValue="receipt">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="receipt">Receipt</TabsTrigger>
                      <TabsTrigger value="policy">Policy</TabsTrigger>
                      <TabsTrigger value="amount">Amount</TabsTrigger>
                    </TabsList>

                    <TabsContent value="receipt" className="space-y-4">
                      {currentExpense.validation_result.sub_agent_results.receipt_agent.fraud_indicators && (
                        <div>
                          <div className="font-medium text-gray-900 mb-2">Fraud Indicators:</div>
                          <ul className="list-disc list-inside space-y-1">
                            {currentExpense.validation_result.sub_agent_results.receipt_agent.fraud_indicators.map((indicator, i) => (
                              <li key={i} className="text-sm text-gray-600">{indicator}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {currentExpense.validation_result.sub_agent_results.receipt_agent.reasoning && (
                        <div>
                          <div className="font-medium text-gray-900 mb-2">Reasoning:</div>
                          <p className="text-sm text-gray-600">{currentExpense.validation_result.sub_agent_results.receipt_agent.reasoning}</p>
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="policy" className="space-y-4">
                      {currentExpense.validation_result.sub_agent_results.policy_agent.applicable_policies && (
                        <div>
                          <div className="font-medium text-gray-900 mb-2">Applicable Policies:</div>
                          <ul className="list-disc list-inside space-y-1">
                            {currentExpense.validation_result.sub_agent_results.policy_agent.applicable_policies.map((policy, i) => (
                              <li key={i} className="text-sm text-gray-600">{policy}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {currentExpense.validation_result.sub_agent_results.policy_agent.reasoning && (
                        <div>
                          <div className="font-medium text-gray-900 mb-2">Reasoning:</div>
                          <p className="text-sm text-gray-600">{currentExpense.validation_result.sub_agent_results.policy_agent.reasoning}</p>
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="amount" className="space-y-4">
                      {currentExpense.validation_result.sub_agent_results.amount_agent.anomalies_detected && (
                        <div>
                          <div className="font-medium text-gray-900 mb-2">Anomalies Detected:</div>
                          <ul className="list-disc list-inside space-y-1">
                            {currentExpense.validation_result.sub_agent_results.amount_agent.anomalies_detected.map((anomaly, i) => (
                              <li key={i} className="text-sm text-gray-600">{anomaly}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {currentExpense.validation_result.sub_agent_results.amount_agent.typical_range && (
                        <div>
                          <div className="font-medium text-gray-900 mb-2">Typical Range:</div>
                          <p className="text-sm text-gray-600">
                            ${currentExpense.validation_result.sub_agent_results.amount_agent.typical_range.min} -
                            ${currentExpense.validation_result.sub_agent_results.amount_agent.typical_range.max}
                            (Average: ${currentExpense.validation_result.sub_agent_results.amount_agent.typical_range.average})
                          </p>
                        </div>
                      )}
                      {currentExpense.validation_result.sub_agent_results.amount_agent.reasoning && (
                        <div>
                          <div className="font-medium text-gray-900 mb-2">Reasoning:</div>
                          <p className="text-sm text-gray-600">{currentExpense.validation_result.sub_agent_results.amount_agent.reasoning}</p>
                        </div>
                      )}
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4">
              {currentExpense.validation_result.validation_summary.receipt_authenticity.passed &&
                currentExpense.validation_result.validation_summary.policy_compliance.passed &&
                currentExpense.validation_result.validation_summary.amount_verification.passed && (
                <Button onClick={handleVerifyEmployee} disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <User className="h-4 w-4 mr-2" />
                      Verify Employee
                    </>
                  )}
                </Button>
              )}
              <Button variant="outline" onClick={handleRejectExpense}>
                <XCircle className="h-4 w-4 mr-2" />
                Reject & Resubmit
              </Button>
            </div>
          </div>
        )}

        {/* Employee Verification Screen */}
        {currentScreen === 'employee' && currentExpense?.employee_result && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Employee Verification</h2>
                <p className="text-gray-600">Confirm employee eligibility and information</p>
              </div>
              <Button variant="outline" onClick={() => setCurrentScreen('validation')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Validation
              </Button>
            </div>

            {/* Eligibility Status */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {currentExpense.employee_result.is_eligible ? (
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  ) : (
                    <XCircle className="h-6 w-6 text-red-600" />
                  )}
                  Eligibility Status: {currentExpense.employee_result.is_eligible ? 'Eligible' : 'Not Eligible'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="font-medium text-gray-900 mb-2">Recommendation: {currentExpense.employee_result.recommendation}</div>
                    <p className="text-sm text-gray-600">{currentExpense.employee_result.reasoning}</p>
                  </div>

                  {currentExpense.employee_result.ineligibility_reasons.length > 0 && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Ineligibility Reasons</AlertTitle>
                      <AlertDescription>
                        <ul className="list-disc list-inside mt-2">
                          {currentExpense.employee_result.ineligibility_reasons.map((reason, i) => (
                            <li key={i}>{reason}</li>
                          ))}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Employee Information */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Employee Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm text-gray-500">Employee ID</div>
                    <div className="font-medium text-gray-900">{currentExpense.employee_result.employee_info.employee_id}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Full Name</div>
                    <div className="font-medium text-gray-900">{currentExpense.employee_result.employee_info.full_name}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Department</div>
                    <div className="font-medium text-gray-900">{currentExpense.employee_result.employee_info.department}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Work Location</div>
                    <div className="font-medium text-gray-900">{currentExpense.employee_result.employee_info.default_work_location}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Employment Status</div>
                    <Badge variant="default">{currentExpense.employee_result.employee_info.employment_status}</Badge>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Restaurant Access</div>
                    <Badge variant={currentExpense.employee_result.employee_info.has_restaurant_access ? 'default' : 'secondary'}>
                      {currentExpense.employee_result.employee_info.has_restaurant_access ? 'Yes' : 'No'}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Eligibility Checks */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Eligibility Checks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(currentExpense.employee_result.eligibility_checks).map(([key, value]) => (
                    <div key={key} className="flex items-center gap-2">
                      {value ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600" />
                      )}
                      <span className="text-gray-700">
                        {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-4">
              {currentExpense.employee_result.is_eligible && (
                <Button onClick={handleCheckAttendance} disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    <>
                      <Clock className="h-4 w-4 mr-2" />
                      Check Attendance
                    </>
                  )}
                </Button>
              )}
              <Button variant="outline" onClick={handleRejectExpense}>
                <XCircle className="h-4 w-4 mr-2" />
                Reject Expense
              </Button>
            </div>
          </div>
        )}

        {/* Attendance Verification Screen */}
        {currentScreen === 'attendance' && currentExpense?.attendance_result && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Attendance Verification</h2>
                <p className="text-gray-600">Verify employee attendance and schedule alignment</p>
              </div>
              <Button variant="outline" onClick={() => setCurrentScreen('employee')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Employee
              </Button>
            </div>

            {/* Attendance Status */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {currentExpense.attendance_result.attendance_verified ? (
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  ) : (
                    <XCircle className="h-6 w-6 text-red-600" />
                  )}
                  Attendance: {currentExpense.attendance_result.attendance_verified ? 'Verified' : 'Not Verified'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="font-medium text-gray-900 mb-2">Recommendation: {currentExpense.attendance_result.recommendation}</div>
                    <p className="text-sm text-gray-600">{currentExpense.attendance_result.reasoning}</p>
                  </div>

                  {currentExpense.attendance_result.discrepancies.length > 0 && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Discrepancies Found</AlertTitle>
                      <AlertDescription>
                        <ul className="list-disc list-inside mt-2">
                          {currentExpense.attendance_result.discrepancies.map((discrepancy, i) => (
                            <li key={i}>{discrepancy}</li>
                          ))}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Attendance Details */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Attendance Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <div className="text-sm text-gray-500">Date</div>
                    <div className="font-medium text-gray-900">{currentExpense.attendance_result.attendance_details.date}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Status</div>
                    <Badge variant={currentExpense.attendance_result.attendance_details.was_working ? 'default' : 'secondary'}>
                      {currentExpense.attendance_result.attendance_details.attendance_status}
                    </Badge>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Location</div>
                    <div className="font-medium text-gray-900">{currentExpense.attendance_result.attendance_details.location}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Clock In</div>
                    <div className="font-medium text-gray-900">{currentExpense.attendance_result.attendance_details.clock_in_time}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Clock Out</div>
                    <div className="font-medium text-gray-900">{currentExpense.attendance_result.attendance_details.clock_out_time}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Schedule Alignment */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Schedule Alignment</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(currentExpense.attendance_result.schedule_alignment).map(([key, value]) => (
                    <div key={key} className="flex items-center gap-2">
                      {value ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600" />
                      )}
                      <span className="text-gray-700">
                        {key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-4">
              {currentExpense.attendance_result.attendance_verified &&
               currentExpense.attendance_result.recommendation === 'APPROVE' ? (
                <Button onClick={handleApproveExpense}>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve Expense
                </Button>
              ) : (
                <Button onClick={handleManagerReview} disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Requesting...
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4 mr-2" />
                      Request Manager Review
                    </>
                  )}
                </Button>
              )}
              <Button variant="outline" onClick={handleRejectExpense}>
                <XCircle className="h-4 w-4 mr-2" />
                Reject Expense
              </Button>
            </div>
          </div>
        )}

        {/* Manager Escalation Screen */}
        {currentScreen === 'escalation' && currentExpense?.manager_result && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Manager Review Requested</h2>
                <p className="text-gray-600">Escalation email sent to manager for approval</p>
              </div>
              <Button variant="outline" onClick={() => setCurrentScreen('dashboard')}>
                <HomeIcon className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </div>

            {/* Escalation Status */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {currentExpense.manager_result.escalation_initiated ? (
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  ) : (
                    <XCircle className="h-6 w-6 text-red-600" />
                  )}
                  Escalation Status: {currentExpense.manager_result.escalation_initiated ? 'Initiated' : 'Failed'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Mail className="h-5 w-5 text-blue-600" />
                    <span className="font-medium text-gray-900">
                      Email {currentExpense.manager_result.email_sent ? 'Sent' : 'Not Sent'}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{currentExpense.manager_result.reasoning}</p>
                </div>
              </CardContent>
            </Card>

            {/* Email Details */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Email Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <div className="text-sm text-gray-500">To</div>
                    <div className="font-medium text-gray-900">{currentExpense.manager_result.email_details.to}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Subject</div>
                    <div className="font-medium text-gray-900">{currentExpense.manager_result.email_details.subject}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Sent At</div>
                    <div className="font-medium text-gray-900">{currentExpense.manager_result.email_details.sent_at}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Escalation Information */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Escalation Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-500">Employee Name</div>
                    <div className="font-medium text-gray-900">{currentExpense.manager_result.escalation_info.employee_name}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Expense Amount</div>
                    <div className="font-medium text-gray-900">${currentExpense.manager_result.escalation_info.amount.toFixed(2)}</div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-sm text-gray-500">Reason for Escalation</div>
                    <div className="font-medium text-gray-900">{currentExpense.manager_result.escalation_info.reason_for_escalation}</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Approval Status */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Approval Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-gray-500 mb-1">Current Status</div>
                    <Badge variant="secondary" className="text-lg px-4 py-2">
                      {currentExpense.manager_result.approval_status}
                    </Badge>
                  </div>
                  <Clock className="h-8 w-8 text-gray-400" />
                </div>
                {currentExpense.manager_result.next_steps.length > 0 && (
                  <div className="mt-4">
                    <div className="font-medium text-gray-900 mb-2">Next Steps:</div>
                    <ul className="list-disc list-inside space-y-1">
                      {currentExpense.manager_result.next_steps.map((step, i) => (
                        <li key={i} className="text-sm text-gray-600">{step}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Awaiting Manager Response</AlertTitle>
              <AlertDescription>
                Your expense is pending manager approval. You will be notified once a decision is made.
              </AlertDescription>
            </Alert>
          </div>
        )}

        {/* Expense History Screen */}
        {currentScreen === 'history' && (
          <div>
            <div className="mb-6">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Expense History</h2>
              <p className="text-gray-600">View and search all submitted expenses</p>
            </div>

            {/* Search and Filter */}
            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search expenses..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  <div className="relative">
                    <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Select value={statusFilter} onValueChange={(value: any) => setStatusFilter(value)}>
                      <SelectTrigger className="pl-9">
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Expenses</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Expenses Table */}
            <Card>
              <CardHeader>
                <CardTitle>All Expenses ({filteredExpenses.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {filteredExpenses.length === 0 ? (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>No expenses found</AlertTitle>
                    <AlertDescription>
                      {expenses.length === 0
                        ? 'Submit your first expense to get started.'
                        : 'No expenses match your search criteria.'}
                    </AlertDescription>
                  </Alert>
                ) : (
                  <ScrollArea className="h-[600px]">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredExpenses.map(expense => (
                          <TableRow key={expense.id}>
                            <TableCell>{expense.date}</TableCell>
                            <TableCell>{expense.category}</TableCell>
                            <TableCell className="max-w-xs truncate">{expense.description || 'N/A'}</TableCell>
                            <TableCell className="font-medium">${expense.amount.toFixed(2)}</TableCell>
                            <TableCell>{expense.location || 'N/A'}</TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  expense.status === 'approved'
                                    ? 'default'
                                    : expense.status === 'rejected'
                                    ? 'destructive'
                                    : 'secondary'
                                }
                              >
                                {expense.status}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setCurrentExpense(expense)
                                  setCurrentScreen('validation')
                                }}
                              >
                                View
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  )
}
