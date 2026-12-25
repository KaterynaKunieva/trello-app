import { dateTimeApiIntoInputValue, inputValueIntoDateTimeApi } from '../datetime';

describe('datetime helpers', () => {
  describe('inputValueIntoDateTimeApi', () => {
    it('replaces T separator with space for valid input values', () => {
      expect(inputValueIntoDateTimeApi('2026-12-03T14:30')).toBe('2026-12-03 14:30');
    });

    it('returns null for empty, whitespace, null, or undefined values', () => {
      expect(inputValueIntoDateTimeApi('')).toBeNull();
      expect(inputValueIntoDateTimeApi('   ')).toBeNull();
      expect(inputValueIntoDateTimeApi(null)).toBeNull();
      expect(inputValueIntoDateTimeApi(undefined)).toBeNull();
    });
  });

  describe('dateTimeApiIntoInputValue', () => {
    it('replaces space separator with T for datetime-local input', () => {
      expect(dateTimeApiIntoInputValue('2026-12-03 14:30')).toBe('2026-12-03T14:30');
    });

    it('returns empty string for empty, whitespace, null, or undefined values', () => {
      expect(dateTimeApiIntoInputValue('')).toBe('');
      expect(dateTimeApiIntoInputValue('   ')).toBe('');
      expect(dateTimeApiIntoInputValue(null)).toBe('');
      expect(dateTimeApiIntoInputValue(undefined)).toBe('');
    });
  });
});
