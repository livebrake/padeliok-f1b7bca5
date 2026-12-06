import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PaymentSuccessContent } from '@/components/PaymentSuccessContent';

afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('Post-payment return', () => {
  it('returns automatically after exactly 15 seconds, never earlier', () => {
    vi.useFakeTimers();
    const onReturn = vi.fn();
    render(<PaymentSuccessContent orderNumber="PAD-1001" responseTime="72–96 val." information="" onReturn={onReturn} />);
    act(() => { vi.advanceTimersByTime(14999); });
    expect(onReturn).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(1); });
    expect(onReturn).toHaveBeenCalledTimes(1);
  });

  it('allows returning immediately without waiting', () => {
    vi.useFakeTimers();
    const onReturn = vi.fn();
    const view = render(<PaymentSuccessContent orderNumber="PAD-1001" responseTime="72–96 val." information="" onReturn={onReturn} />);
    fireEvent.click(view.getByRole('button'));
    expect(onReturn).toHaveBeenCalledTimes(1);
  });

  it('cancels automatic return after leaving the confirmation', () => {
    vi.useFakeTimers();
    const onReturn = vi.fn();
    const view = render(<PaymentSuccessContent orderNumber="PAD-1001" responseTime="72–96 val." information="" onReturn={onReturn} />);
    view.unmount();
    act(() => { vi.advanceTimersByTime(15000); });
    expect(onReturn).not.toHaveBeenCalled();
  });
});