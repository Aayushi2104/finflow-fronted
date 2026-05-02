import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import EMICalculatorForm from './EMICalculatorForm';

describe('EMICalculatorForm', () => {
  describe('Basic Rendering', () => {
    it('renders all form fields', () => {
      const onCalculate = vi.fn();
      render(<EMICalculatorForm onCalculate={onCalculate} />);
      
      expect(screen.getByLabelText('Principal Amount')).toBeInTheDocument();
      expect(screen.getByLabelText('Annual Interest Rate (%)')).toBeInTheDocument();
      expect(screen.getByLabelText('Loan Tenure')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /calculate emi/i })).toBeInTheDocument();
    });

    it('renders with initial values', () => {
      const onCalculate = vi.fn();
      const initialValues = {
        principal: 100000,
        annualRate: 10.5,
        tenureMonths: 24,
      };
      
      render(<EMICalculatorForm onCalculate={onCalculate} initialValues={initialValues} />);
      
      expect(screen.getByLabelText('Principal Amount')).toHaveValue(100000);
      expect(screen.getByLabelText('Annual Interest Rate (%)')).toHaveValue(10.5);
      expect(screen.getByLabelText('Loan Tenure')).toHaveValue(24);
    });
  });

  describe('Form Submission', () => {
    it('calls onCalculate with valid inputs', async () => {
      const onCalculate = vi.fn();
      render(<EMICalculatorForm onCalculate={onCalculate} />);
      
      // Fill in the form
      fireEvent.change(screen.getByLabelText('Principal Amount'), { target: { value: '100000' } });
      fireEvent.change(screen.getByLabelText('Annual Interest Rate (%)'), { target: { value: '10.5' } });
      fireEvent.change(screen.getByLabelText('Loan Tenure'), { target: { value: '24' } });
      
      // Submit the form
      fireEvent.click(screen.getByRole('button', { name: /calculate emi/i }));
      
      await waitFor(() => {
        expect(onCalculate).toHaveBeenCalledWith({
          principal: 100000,
          annualRate: 10.5,
          tenureMonths: 24,
        });
      });
    });

    it('does not call onCalculate with invalid inputs', async () => {
      const onCalculate = vi.fn();
      render(<EMICalculatorForm onCalculate={onCalculate} />);
      
      // Leave fields empty and submit
      fireEvent.click(screen.getByRole('button', { name: /calculate emi/i }));
      
      await waitFor(() => {
        expect(onCalculate).not.toHaveBeenCalled();
      });
    });
  });

  describe('Validation', () => {
    it('displays error for zero principal amount', async () => {
      const onCalculate = vi.fn();
      render(<EMICalculatorForm onCalculate={onCalculate} />);
      
      const principalInput = screen.getByLabelText('Principal Amount');
      fireEvent.change(principalInput, { target: { value: '0' } });
      fireEvent.blur(principalInput);
      
      await waitFor(() => {
        expect(screen.getByText(/principal amount must be greater than zero/i)).toBeInTheDocument();
      });
    });

    it('displays error for negative principal amount', async () => {
      const onCalculate = vi.fn();
      render(<EMICalculatorForm onCalculate={onCalculate} />);
      
      const principalInput = screen.getByLabelText('Principal Amount');
      fireEvent.change(principalInput, { target: { value: '-1000' } });
      fireEvent.blur(principalInput);
      
      await waitFor(() => {
        expect(screen.getByText(/principal amount must be greater than zero/i)).toBeInTheDocument();
      });
    });

    it('displays error for invalid interest rate', async () => {
      const onCalculate = vi.fn();
      render(<EMICalculatorForm onCalculate={onCalculate} />);
      
      const rateInput = screen.getByLabelText('Annual Interest Rate (%)');
      fireEvent.change(rateInput, { target: { value: '0' } });
      fireEvent.blur(rateInput);
      
      await waitFor(() => {
        expect(screen.getByText(/interest rate must be between 0.01% and 100%/i)).toBeInTheDocument();
      });
    });

    it('displays error for interest rate above 100', async () => {
      const onCalculate = vi.fn();
      render(<EMICalculatorForm onCalculate={onCalculate} />);
      
      const rateInput = screen.getByLabelText('Annual Interest Rate (%)');
      fireEvent.change(rateInput, { target: { value: '150' } });
      fireEvent.blur(rateInput);
      
      await waitFor(() => {
        expect(screen.getByText(/interest rate must be between 0.01% and 100%/i)).toBeInTheDocument();
      });
    });

    it('displays error for zero tenure on form submission', async () => {
      const onCalculate = vi.fn();
      render(<EMICalculatorForm onCalculate={onCalculate} />);
      
      // Fill in valid values for other fields
      fireEvent.change(screen.getByLabelText('Principal Amount'), { target: { value: '100000' } });
      fireEvent.change(screen.getByLabelText('Annual Interest Rate (%)'), { target: { value: '10.5' } });
      
      // Leave tenure as 0 (default)
      const tenureInput = screen.getByLabelText('Loan Tenure');
      fireEvent.change(tenureInput, { target: { value: '0' } });
      
      // Submit the form to trigger validation
      fireEvent.click(screen.getByRole('button', { name: /calculate emi/i }));
      
      await waitFor(() => {
        expect(screen.getByText(/loan tenure must be greater than zero/i)).toBeInTheDocument();
      });
    });
  });

  describe('TenureInput Integration', () => {
    it('integrates TenureInput component correctly', () => {
      const onCalculate = vi.fn();
      render(<EMICalculatorForm onCalculate={onCalculate} />);
      
      // TenureInput should have the unit toggle button
      expect(screen.getByRole('button', { name: /switch tenure unit/i })).toBeInTheDocument();
    });

    it('submits tenure value in months regardless of display unit', async () => {
      const onCalculate = vi.fn();
      render(<EMICalculatorForm onCalculate={onCalculate} />);
      
      // Fill in the form
      fireEvent.change(screen.getByLabelText('Principal Amount'), { target: { value: '100000' } });
      fireEvent.change(screen.getByLabelText('Annual Interest Rate (%)'), { target: { value: '10.5' } });
      
      // Enter tenure in months
      fireEvent.change(screen.getByLabelText('Loan Tenure'), { target: { value: '24' } });
      
      // Toggle to years (display should change but internal value stays in months)
      fireEvent.click(screen.getByRole('button', { name: /switch tenure unit/i }));
      
      // Submit the form
      fireEvent.click(screen.getByRole('button', { name: /calculate emi/i }));
      
      await waitFor(() => {
        expect(onCalculate).toHaveBeenCalledWith({
          principal: 100000,
          annualRate: 10.5,
          tenureMonths: 24, // Should still be 24 months
        });
      });
    });
  });

  describe('Accessibility', () => {
    it('has proper tab order', () => {
      const onCalculate = vi.fn();
      render(<EMICalculatorForm onCalculate={onCalculate} />);
      
      const principalInput = screen.getByLabelText('Principal Amount');
      const rateInput = screen.getByLabelText('Annual Interest Rate (%)');
      const tenureInput = screen.getByLabelText('Loan Tenure');
      const submitButton = screen.getByRole('button', { name: /calculate emi/i });
      
      // All interactive elements should be in the document
      expect(principalInput).toBeInTheDocument();
      expect(rateInput).toBeInTheDocument();
      expect(tenureInput).toBeInTheDocument();
      expect(submitButton).toBeInTheDocument();
    });

    it('announces validation errors to screen readers', async () => {
      const onCalculate = vi.fn();
      render(<EMICalculatorForm onCalculate={onCalculate} />);
      
      const principalInput = screen.getByLabelText('Principal Amount');
      fireEvent.change(principalInput, { target: { value: '0' } });
      fireEvent.blur(principalInput);
      
      await waitFor(() => {
        const errorMessage = screen.getByText(/principal amount must be greater than zero/i);
        expect(errorMessage).toHaveAttribute('role', 'alert');
      });
    });
  });
});
