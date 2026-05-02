import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TenureInput from './TenureInput';

describe('TenureInput', () => {
  describe('Basic Rendering', () => {
    it('renders with default label', () => {
      const onChange = vi.fn();
      render(<TenureInput value={12} onChange={onChange} />);
      
      expect(screen.getByLabelText('Loan Tenure')).toBeInTheDocument();
    });

    it('renders with custom label', () => {
      const onChange = vi.fn();
      render(<TenureInput value={12} onChange={onChange} label="Custom Tenure" />);
      
      expect(screen.getByLabelText('Custom Tenure')).toBeInTheDocument();
    });

    it('displays error message when provided', () => {
      const onChange = vi.fn();
      render(<TenureInput value={0} onChange={onChange} error="Tenure must be greater than zero" />);
      
      expect(screen.getByRole('alert')).toHaveTextContent('Tenure must be greater than zero');
    });

    it('starts with months unit by default', () => {
      const onChange = vi.fn();
      render(<TenureInput value={12} onChange={onChange} />);
      
      expect(screen.getByRole('button', { name: /switch tenure unit/i })).toHaveTextContent('Months');
    });
  });

  describe('Value Display', () => {
    it('displays value in months when unit is months', () => {
      const onChange = vi.fn();
      render(<TenureInput value={24} onChange={onChange} />);
      
      const input = screen.getByLabelText('Loan Tenure');
      expect(input).toHaveValue(24);
    });

    it('displays value in years when unit is years', () => {
      const onChange = vi.fn();
      const { rerender } = render(<TenureInput value={24} onChange={onChange} />);
      
      // Toggle to years
      const toggleButton = screen.getByRole('button', { name: /switch tenure unit/i });
      fireEvent.click(toggleButton);
      
      // Force re-render to see the updated display
      rerender(<TenureInput value={24} onChange={onChange} />);
      
      const input = screen.getByLabelText('Loan Tenure');
      expect(input).toHaveValue(2); // 24 months = 2 years
    });
  });

  describe('Unit Conversion', () => {
    it('toggles between months and years', () => {
      const onChange = vi.fn();
      render(<TenureInput value={12} onChange={onChange} />);
      
      const toggleButton = screen.getByRole('button', { name: /switch tenure unit/i });
      
      // Initially months
      expect(toggleButton).toHaveTextContent('Months');
      
      // Toggle to years
      fireEvent.click(toggleButton);
      expect(toggleButton).toHaveTextContent('Years');
      
      // Toggle back to months
      fireEvent.click(toggleButton);
      expect(toggleButton).toHaveTextContent('Months');
    });

    it('converts display value when switching from months to years', () => {
      const onChange = vi.fn();
      const { rerender } = render(<TenureInput value={36} onChange={onChange} />);
      
      const input = screen.getByLabelText('Loan Tenure');
      expect(input).toHaveValue(36); // 36 months
      
      // Toggle to years
      const toggleButton = screen.getByRole('button', { name: /switch tenure unit/i });
      fireEvent.click(toggleButton);
      
      rerender(<TenureInput value={36} onChange={onChange} />);
      expect(input).toHaveValue(3); // 36 months = 3 years
    });

    it('converts display value when switching from years to months', () => {
      const onChange = vi.fn();
      const { rerender } = render(<TenureInput value={24} onChange={onChange} />);
      
      // Toggle to years first
      const toggleButton = screen.getByRole('button', { name: /switch tenure unit/i });
      fireEvent.click(toggleButton);
      rerender(<TenureInput value={24} onChange={onChange} />);
      
      const input = screen.getByLabelText('Loan Tenure');
      expect(input).toHaveValue(2); // 2 years
      
      // Toggle back to months
      fireEvent.click(toggleButton);
      rerender(<TenureInput value={24} onChange={onChange} />);
      expect(input).toHaveValue(24); // 24 months
    });
  });

  describe('User Input Handling', () => {
    it('calls onChange with value in months when unit is months', () => {
      const onChange = vi.fn();
      render(<TenureInput value={0} onChange={onChange} />);
      
      const input = screen.getByLabelText('Loan Tenure');
      fireEvent.change(input, { target: { value: '12' } });
      
      expect(onChange).toHaveBeenCalledWith(12);
    });

    it('calls onChange with value in months when unit is years', () => {
      const onChange = vi.fn();
      const { rerender } = render(<TenureInput value={0} onChange={onChange} />);
      
      // Toggle to years
      const toggleButton = screen.getByRole('button', { name: /switch tenure unit/i });
      fireEvent.click(toggleButton);
      rerender(<TenureInput value={0} onChange={onChange} />);
      
      const input = screen.getByLabelText('Loan Tenure');
      fireEvent.change(input, { target: { value: '2' } });
      
      // Should convert 2 years to 24 months
      expect(onChange).toHaveBeenCalledWith(24);
    });

    it('handles empty input', () => {
      const onChange = vi.fn();
      render(<TenureInput value={12} onChange={onChange} />);
      
      const input = screen.getByLabelText('Loan Tenure');
      fireEvent.change(input, { target: { value: '' } });
      
      expect(onChange).toHaveBeenCalledWith(0);
    });

    it('handles decimal input in years', () => {
      const onChange = vi.fn();
      const { rerender } = render(<TenureInput value={0} onChange={onChange} />);
      
      // Toggle to years
      const toggleButton = screen.getByRole('button', { name: /switch tenure unit/i });
      fireEvent.click(toggleButton);
      rerender(<TenureInput value={0} onChange={onChange} />);
      
      const input = screen.getByLabelText('Loan Tenure');
      fireEvent.change(input, { target: { value: '2.5' } });
      
      // Should convert 2.5 years to 30 months
      expect(onChange).toHaveBeenCalledWith(30);
    });

    it('handles non-numeric input from number input field', () => {
      const onChange = vi.fn();
      render(<TenureInput value={12} onChange={onChange} />);
      
      const input = screen.getByLabelText('Loan Tenure');
      
      // When typing non-numeric characters in a number input, browsers may:
      // 1. Return empty string (most common)
      // 2. Return the invalid string
      // Our component handles empty string by calling onChange(0)
      fireEvent.change(input, { target: { value: 'abc' } });
      
      // If browser returns empty string, onChange is called with 0
      // If browser returns 'abc', parseFloat returns NaN and onChange is not called
      // Testing the actual behavior: empty string handling
      expect(onChange).toHaveBeenCalledWith(0);
    });
  });

  describe('Accessibility', () => {
    it('associates label with input via htmlFor', () => {
      const onChange = vi.fn();
      render(<TenureInput value={12} onChange={onChange} />);
      
      const label = screen.getByText('Loan Tenure');
      const input = screen.getByLabelText('Loan Tenure');
      
      expect(label).toHaveAttribute('for', input.id);
    });

    it('sets aria-invalid when error is present', () => {
      const onChange = vi.fn();
      render(<TenureInput value={0} onChange={onChange} error="Invalid tenure" />);
      
      const input = screen.getByLabelText('Loan Tenure');
      expect(input).toHaveAttribute('aria-invalid', 'true');
    });

    it('associates error message with input via aria-describedby', () => {
      const onChange = vi.fn();
      render(<TenureInput value={0} onChange={onChange} error="Invalid tenure" />);
      
      const input = screen.getByLabelText('Loan Tenure');
      const errorMessage = screen.getByRole('alert');
      
      expect(input).toHaveAttribute('aria-describedby', errorMessage.id);
    });

    it('has descriptive aria-label on toggle button', () => {
      const onChange = vi.fn();
      render(<TenureInput value={12} onChange={onChange} />);
      
      const toggleButton = screen.getByRole('button', { name: /switch tenure unit from months to years/i });
      expect(toggleButton).toBeInTheDocument();
    });
  });

  describe('Disabled State', () => {
    it('disables input when disabled prop is true', () => {
      const onChange = vi.fn();
      render(<TenureInput value={12} onChange={onChange} disabled />);
      
      const input = screen.getByLabelText('Loan Tenure');
      expect(input).toBeDisabled();
    });

    it('disables toggle button when disabled prop is true', () => {
      const onChange = vi.fn();
      render(<TenureInput value={12} onChange={onChange} disabled />);
      
      const toggleButton = screen.getByRole('button', { name: /switch tenure unit/i });
      expect(toggleButton).toBeDisabled();
    });
  });

  describe('Round-Trip Conversion Property', () => {
    it('preserves duration when toggling units back and forth', () => {
      const onChange = vi.fn();
      const initialMonths = 36;
      const { rerender } = render(<TenureInput value={initialMonths} onChange={onChange} />);
      
      const toggleButton = screen.getByRole('button', { name: /switch tenure unit/i });
      const input = screen.getByLabelText('Loan Tenure');
      
      // Initial value in months
      expect(input).toHaveValue(36);
      
      // Toggle to years
      fireEvent.click(toggleButton);
      rerender(<TenureInput value={initialMonths} onChange={onChange} />);
      expect(input).toHaveValue(3); // 36 / 12 = 3
      
      // Toggle back to months
      fireEvent.click(toggleButton);
      rerender(<TenureInput value={initialMonths} onChange={onChange} />);
      expect(input).toHaveValue(36); // 3 * 12 = 36
      
      // The internal value (in months) should remain unchanged
      // This is verified by the fact that the display value is correct
    });
  });
});
