import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Scanner from '../pages/Scanner';

// ---------------------------------------------------------------------------
// Module-level mock: entire supabase lib (avoids env-var issues in test env)
// ---------------------------------------------------------------------------

vi.mock('../lib/supabase', () => {
  const rpc = vi.fn();
  const from = vi.fn();
  const getUser = vi.fn().mockResolvedValue({ data: { user: null } });

  return {
    supabase: {
      auth: { getUser },
      rpc,
      from,
    },
  };
});

import { supabase } from '../lib/supabase';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Mock supabase.from to resolve the history query with an empty array */
const mockEmptyHistory = () => {
  vi.mocked(supabase.from).mockReturnValue({
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue({ data: [], error: null }),
  });
};

/** Type a 6-character code into the Scanner input */
const typeCode = (code) => {
  const input = screen.getByPlaceholderText(/e\.g\. a1b2c3/i);
  fireEvent.change(input, { target: { value: code } });
};

/** Click the verify button */
const clickVerify = () => {
  fireEvent.click(screen.getByRole('button', { name: /verify & complete transaction/i }));
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('Scanner Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Default: no auth user, empty history
    vi.mocked(supabase.auth.getUser).mockResolvedValue({ data: { user: null } });
    mockEmptyHistory();
  });

  it('renders correctly with idle state', async () => {
    render(<Scanner />);
    expect(screen.getByText('Coupon Verification')).toBeInTheDocument();
    expect(screen.getByText(/manually verify and track customer redemptions/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/e\.g\. a1b2c3/i)).toBeInTheDocument();
  });

  it('verify button is disabled when fewer than 6 characters are entered', () => {
    render(<Scanner />);
    const btn = screen.getByRole('button', { name: /verify & complete transaction/i });
    expect(btn).toBeDisabled();

    typeCode('AB12'); // only 4 chars
    expect(btn).toBeDisabled();
  });

  it('verify button is enabled when exactly 6 characters are entered', () => {
    render(<Scanner />);
    typeCode('A1B2C3');
    const btn = screen.getByRole('button', { name: /verify & complete transaction/i });
    expect(btn).not.toBeDisabled();
  });

  it('shows error for invalid code format (non-alphanumeric 6-char string)', async () => {
    render(<Scanner />);

    // Enter 6 chars that include special chars (fails the [a-z0-9]{6} regex)
    typeCode('!@#$%^');
    clickVerify();

    await waitFor(() => {
      expect(screen.getByText('Redemption Failed')).toBeInTheDocument();
      expect(screen.getByText(/invalid format/i)).toBeInTheDocument();
    });
  });

  it('shows processing state immediately on submit', async () => {
    // Make RPC hang so we can catch the processing state
    vi.mocked(supabase.rpc).mockImplementation(() => new Promise(() => {}));

    render(<Scanner />);
    typeCode('A1B2C3');
    clickVerify();

    expect(screen.getByText(/verifying redemption/i)).toBeInTheDocument();
  });

  it('handles successful redemption: shows success state with offer details', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({
      data: {
        success: true,
        message: 'Coupon redeemed successfully!',
        offer_details: { title: '10% OFF Lunch', business: 'Test Biz', discount: '10%' },
      },
      error: null,
    });

    render(<Scanner />);
    typeCode('A1B2C3');

    await act(async () => { clickVerify(); });

    await waitFor(() => {
      expect(screen.getByText('Verified Successfully!')).toBeInTheDocument();
    });

    // Verify the RPC was called with uppercase code
    expect(supabase.rpc).toHaveBeenCalledWith('redeem_coupon', { p_code: 'A1B2C3' });
  });

  it('handles failed redemption: shows error state with server message', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({
      data: { success: false, error: 'Coupon already used.' },
      error: null,
    });

    render(<Scanner />);
    typeCode('XXXXXX');

    await act(async () => { clickVerify(); });

    await waitFor(() => {
      expect(screen.getByText('Redemption Failed')).toBeInTheDocument();
      expect(screen.getByText('Coupon already used.')).toBeInTheDocument();
    });
  });

  it('handles Supabase RPC network error gracefully', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({
      data: null,
      error: { message: 'connection timeout' },
    });

    render(<Scanner />);
    typeCode('AABBCC');

    await act(async () => { clickVerify(); });

    await waitFor(() => {
      expect(screen.getByText('Redemption Failed')).toBeInTheDocument();
    });
  });

  it('shows success and error states in proper sequence', async () => {
    vi.mocked(supabase.rpc)
      .mockResolvedValueOnce({
        data: {
          success: true,
          message: 'Done!',
          offer_details: { title: 'Deal', business: 'Store', discount: '10%' },
        },
        error: null,
      });

    render(<Scanner />);
    typeCode('AAAAAA');

    await act(async () => { clickVerify(); });

    // Verify a success state is shown
    await waitFor(() => {
      expect(screen.getByText('Verified Successfully!')).toBeInTheDocument();
    });

    // Go back to idle
    fireEvent.click(screen.getByRole('button', { name: /confirm & next service/i }));

    // Should return to idle state with input cleared
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/e\.g\. a1b2c3/i)).toBeInTheDocument();
    });
  });
});

// ---------------------------------------------------------------------------
// UUID validation regex (utility unit tests — no component needed)
// ---------------------------------------------------------------------------

describe('UUID Validation Regex', () => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-5][0-9a-f]{3}-[089ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  it('validates a correct UUID', () => {
    expect(uuidRegex.test('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
  });

  it('rejects an invalid UUID', () => {
    expect(uuidRegex.test('invalid-uuid')).toBe(false);
    expect(uuidRegex.test('12345')).toBe(false);
  });
});

