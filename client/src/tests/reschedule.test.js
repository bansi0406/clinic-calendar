import { describe, it, expect, vi, beforeEach } from 'vitest';
import { reschedule } from '../reschedule.js';
import { api } from '../api.js';

vi.mock('../api.js', () => ({ api: vi.fn() }));

const makeInfo = () => ({
  event: {
    id: 'a1',
    start: new Date('2026-12-30T10:00:00'),
    end: new Date('2026-12-30T10:30:00'),
    extendedProps: { doctorId: 'd1', patientName: 'Test Patient' },
  },
  revert: vi.fn(),
});

describe('reschedule', () => {
  beforeEach(() => vi.resetAllMocks());

  it('saves the new time', async () => {
    const info = makeInfo();
    const reload = vi.fn();
    api.mockResolvedValue({});

    expect(await reschedule(info, reload)).toBe('');
    expect(api).toHaveBeenCalledWith('/appointments/a1', 'PATCH', expect.any(Object));
    expect(reload).toHaveBeenCalled();
    expect(info.revert).not.toHaveBeenCalled();
  });

  it('moves the appointment back on a conflict', async () => {
    const info = makeInfo();
    api.mockRejectedValue(new Error('Conflict'));

    expect(await reschedule(info, vi.fn())).toBe('Conflict');
    expect(info.revert).toHaveBeenCalled();
  });
});