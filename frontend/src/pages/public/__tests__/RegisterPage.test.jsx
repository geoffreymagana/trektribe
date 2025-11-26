import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import RegisterPage from '../RegisterPage'

// Mock useNavigate
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

// Mock useAuth
vi.mock('../../../context/AuthContext', async () => {
  const actual = await vi.importActual('../../../context/AuthContext')
  return {
    ...actual,
    useAuth: vi.fn(),
  }
})

import { useAuth } from '../../../context/AuthContext'

describe('RegisterPage', () => {
  const mockRegister = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    useAuth.mockReturnValue({
      register: mockRegister,
      error: null,
    })
  })

  const renderRegisterPage = () => {
    return render(
      <BrowserRouter>
        <RegisterPage />
      </BrowserRouter>
    )
  }

  describe('Form Validation', () => {
    it('should display name validation error when name is empty', async () => {
      renderRegisterPage()

      const submitButton = screen.getByRole('button', { name: /create account/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('Name is required')).toBeInTheDocument()
      })
    })

    it('should display name validation error when name is too short', async () => {
      renderRegisterPage()

      const nameInput = screen.getByPlaceholderText('John Doe')
      fireEvent.change(nameInput, { target: { value: 'A' } })

      const submitButton = screen.getByRole('button', { name: /create account/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('Name must be at least 2 characters')).toBeInTheDocument()
      })
    })

    it('should display email validation error when email is invalid', async () => {
      renderRegisterPage()

      const emailInput = screen.getByPlaceholderText('john@example.com')
      fireEvent.change(emailInput, { target: { value: 'invalid-email' } })

      const submitButton = screen.getByRole('button', { name: /create account/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('Email is invalid')).toBeInTheDocument()
      })
    })

    it('should display password validation error when password is too short', async () => {
      renderRegisterPage()

      const passwordInput = screen.getAllByPlaceholderText('••••••••')[0]
      fireEvent.change(passwordInput, { target: { value: '12345' } })

      const submitButton = screen.getByRole('button', { name: /create account/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('Password must be at least 6 characters')).toBeInTheDocument()
      })
    })

    it('should display error when passwords do not match', async () => {
      renderRegisterPage()

      const passwordInputs = screen.getAllByPlaceholderText('••••••••')
      fireEvent.change(passwordInputs[0], { target: { value: 'password123' } })
      fireEvent.change(passwordInputs[1], { target: { value: 'password456' } })

      const submitButton = screen.getByRole('button', { name: /create account/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('Passwords do not match')).toBeInTheDocument()
      })
    })

    it('should clear validation errors when user starts typing', async () => {
      renderRegisterPage()

      const submitButton = screen.getByRole('button', { name: /create account/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(screen.getByText('Name is required')).toBeInTheDocument()
      })

      const nameInput = screen.getByPlaceholderText('John Doe')
      fireEvent.change(nameInput, { target: { value: 'John Doe' } })

      await waitFor(() => {
        expect(screen.queryByText('Name is required')).not.toBeInTheDocument()
      })
    })
  })

  describe('Registration Flow', () => {
    it('should call register function with correct data', async () => {
      mockRegister.mockResolvedValue({ success: true })

      renderRegisterPage()

      const nameInput = screen.getByPlaceholderText('John Doe')
      const emailInput = screen.getByPlaceholderText('john@example.com')
      const passwordInputs = screen.getAllByPlaceholderText('••••••••')
      const roleSelect = screen.getByLabelText('Account Type')

      fireEvent.change(nameInput, { target: { value: 'John Doe' } })
      fireEvent.change(emailInput, { target: { value: 'john@example.com' } })
      fireEvent.change(passwordInputs[0], { target: { value: 'password123' } })
      fireEvent.change(passwordInputs[1], { target: { value: 'password123' } })
      fireEvent.change(roleSelect, { target: { value: 'user' } })

      const submitButton = screen.getByRole('button', { name: /create account/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(mockRegister).toHaveBeenCalledWith(
          'John Doe',
          'john@example.com',
          'password123',
          'user'
        )
      })
    })

    it('should navigate to dashboard on successful registration', async () => {
      mockRegister.mockResolvedValue({ success: true })

      renderRegisterPage()

      const nameInput = screen.getByPlaceholderText('John Doe')
      const emailInput = screen.getByPlaceholderText('john@example.com')
      const passwordInputs = screen.getAllByPlaceholderText('••••••••')

      fireEvent.change(nameInput, { target: { value: 'John Doe' } })
      fireEvent.change(emailInput, { target: { value: 'john@example.com' } })
      fireEvent.change(passwordInputs[0], { target: { value: 'password123' } })
      fireEvent.change(passwordInputs[1], { target: { value: 'password123' } })

      const submitButton = screen.getByRole('button', { name: /create account/i })
      fireEvent.click(submitButton)

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true })
      })
    })

    it('should allow selecting corporate role', async () => {
      mockRegister.mockResolvedValue({ success: true })

      renderRegisterPage()

      const roleSelect = screen.getByLabelText('Account Type')
      fireEvent.change(roleSelect, { target: { value: 'corporate' } })

      expect(roleSelect.value).toBe('corporate')
    })

    it('should disable submit button while submitting', async () => {
      mockRegister.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve({ success: true }), 100)))

      renderRegisterPage()

      const nameInput = screen.getByPlaceholderText('John Doe')
      const emailInput = screen.getByPlaceholderText('john@example.com')
      const passwordInputs = screen.getAllByPlaceholderText('••••••••')

      fireEvent.change(nameInput, { target: { value: 'John Doe' } })
      fireEvent.change(emailInput, { target: { value: 'john@example.com' } })
      fireEvent.change(passwordInputs[0], { target: { value: 'password123' } })
      fireEvent.change(passwordInputs[1], { target: { value: 'password123' } })

      const submitButton = screen.getByRole('button', { name: /create account/i })
      fireEvent.click(submitButton)

      expect(submitButton).toBeDisabled()
      expect(screen.getByText('Creating account...')).toBeInTheDocument()
    })
  })
})
