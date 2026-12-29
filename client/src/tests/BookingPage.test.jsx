// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import BookingPage from '../pages/BookingPage.jsx';
import { api } from '../api.js';

vi.mock('../api.js', () => ({ api: vi.fn().mockResolvedValue([]) }));

afterEach(cleanup);

describe('BookingPage', () => {
  it('shows a validation error and does not save an empty form', async () => {
    render(<MemoryRouter><BookingPage /></MemoryRouter>);

    fireEvent.click(screen.getByRole('button', { name: 'Book' }));

    expect(await screen.findByText('Choose a doctor')).toBeTruthy();
    expect(api).not.toHaveBeenCalledWith('/appointments', 'POST', expect.anything());
  });
});