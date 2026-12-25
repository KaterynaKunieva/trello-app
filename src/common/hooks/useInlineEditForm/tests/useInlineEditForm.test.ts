import { ChangeEvent } from 'react';
import { act, renderHook } from '@testing-library/react';
import useInlineEditForm from '../useInlineEditForm';
import { FormElement } from '../../useFormData/types';
import { pattern, required } from '../../../validation/rules';
import { FormSchema } from '../../../validation/types';

type Values = {
  id: string;
  title: string;
  deadline: string;
};

const initialValues: Values = {
  id: '1',
  title: 'Board title',
  deadline: '2025-01-01',
};

const schema: FormSchema<Values> = {
  title: {
    transform: (value: string): string => value.trim(),
    rules: [required({ message: 'Title is required' }), pattern(/^[A-Za-z0-9\s]+$/, { message: 'Invalid title' })],
  },
  deadline: {
    transform: (value: string): string => value.trim(),
    rules: [required({ message: 'Deadline is required' })],
  },
};

type UpdateFn = (data: Partial<Values>) => Promise<void>;

const type = (
  result: { current: ReturnType<typeof useInlineEditForm<Values>> },
  name: keyof Values,
  value: string
): void => {
  act(() => {
    const event = {
      target: { name, type: 'text', value },
    } as unknown as ChangeEvent<FormElement>;
    result.current.getFieldProps(name).onChange(event);
  });
};

describe('useInlineEditForm', () => {
  describe('getFieldProps', () => {
    it('updates field value, clears error on change, and ignores missing e.target', async () => {
      const updateData = jest.fn<Promise<void>, [Partial<Values>]>().mockResolvedValue(undefined);
      const { result } = renderHook(() => useInlineEditForm<Values>(initialValues, schema, updateData));

      type(result, 'title', 'Bad@Title');
      await act(async () => {
        await result.current.submit('title');
      });
      expect(result.current.getFieldProps('title').error).toBe('Invalid title');

      type(result, 'title', 'Good Title');
      expect(result.current.getFieldProps('title').value).toBe('Good Title');
      expect(result.current.getFieldProps('title').error).toBeUndefined();

      act(() => {
        result.current.getFieldProps('title').onChange({} as ChangeEvent<FormElement>);
      });
      expect(result.current.getFieldProps('title').value).toBe('Good Title');
    });
  });

  describe('submit', () => {
    it('returns false, exposes field error via getFieldProps, and skips updateData when validation fails', async () => {
      const updateData = jest.fn<Promise<void>, [Partial<Values>]>().mockResolvedValue(undefined);
      const { result } = renderHook(() => useInlineEditForm<Values>(initialValues, schema, updateData));

      type(result, 'title', 'Invalid@Title');

      let submitted = true;
      await act(async () => {
        submitted = await result.current.submit('title');
      });

      expect(submitted).toBe(false);
      expect(result.current.getFieldProps('title').error).toBe('Invalid title');
      expect(updateData).not.toHaveBeenCalled();
    });

    it('discards whitespace-only changes and returns true without calling updateData', async () => {
      const updateData = jest.fn<Promise<void>, [Partial<Values>]>().mockResolvedValue(undefined);
      const { result } = renderHook(() => useInlineEditForm<Values>(initialValues, schema, updateData));

      type(result, 'title', '  Board title  ');

      let submitted = false;
      await act(async () => {
        submitted = await result.current.submit('title');
      });

      expect(submitted).toBe(true);
      expect(updateData).not.toHaveBeenCalled();
      expect(result.current.values.title).toBe('Board title');
    });

    it('submits trimmed partial object for edited fields', async () => {
      const updateData = jest.fn<Promise<void>, [Partial<Values>]>().mockResolvedValue(undefined);
      const { result } = renderHook(() => useInlineEditForm<Values>(initialValues, schema, updateData));

      type(result, 'title', '  New title  ');
      await act(async () => {
        expect(await result.current.submit('title')).toBe(true);
      });
      expect(updateData).toHaveBeenNthCalledWith(1, { title: 'New title' });

      type(result, 'deadline', '  2025-05-01  ');
      await act(async () => {
        expect(await result.current.submit('deadline')).toBe(true);
      });
      expect(updateData).toHaveBeenNthCalledWith(2, { deadline: '2025-05-01' });
    });

    it('toggles isLoading while updateData is pending and resets on resolve', async () => {
      let resolvePromise: () => void = () => {};
      const pendingPromise = new Promise<void>((resolve) => {
        resolvePromise = resolve;
      });
      const updateData: UpdateFn = jest.fn().mockReturnValue(pendingPromise);
      const { result } = renderHook(() => useInlineEditForm<Values>(initialValues, schema, updateData));

      type(result, 'title', 'New title');

      let submitPromise: Promise<boolean>;
      act(() => {
        submitPromise = result.current.submit('title');
      });

      expect(result.current.isLoading).toBe(true);

      await act(async () => {
        resolvePromise();
        await submitPromise;
      });

      expect(result.current.isLoading).toBe(false);
    });

    it('catches updateData rejection, returns false, and resets isLoading', async () => {
      const updateData = jest.fn<Promise<void>, [Partial<Values>]>().mockRejectedValue(new Error('Network error'));
      const { result } = renderHook(() => useInlineEditForm<Values>(initialValues, schema, updateData));

      type(result, 'title', 'New title');

      let submitted = true;
      await act(async () => {
        submitted = await result.current.submit('title');
      });

      expect(submitted).toBe(false);
      expect(result.current.isLoading).toBe(false);
    });
  });

  describe('discardChanges', () => {
    it('restores values to initialValues and clears field error', async () => {
      const updateData = jest.fn<Promise<void>, [Partial<Values>]>().mockResolvedValue(undefined);
      const { result } = renderHook(() => useInlineEditForm<Values>(initialValues, schema, updateData));

      type(result, 'title', 'Bad@');
      await act(async () => {
        await result.current.submit('title');
      });
      expect(result.current.getFieldProps('title').error).toBe('Invalid title');

      act(() => {
        result.current.discardChanges();
      });

      expect(result.current.values).toEqual(initialValues);
      expect(result.current.getFieldProps('title').error).toBeUndefined();
    });
  });

  describe('initialValues synchronization', () => {
    it('syncs values and discard baseline when initialValues prop changes', async () => {
      const updateData = jest.fn<Promise<void>, [Partial<Values>]>().mockResolvedValue(undefined);
      const { result, rerender } = renderHook(
        ({ init }: { init: Values }) => useInlineEditForm<Values>(init, schema, updateData),
        { initialProps: { init: initialValues } }
      );

      const nextInitial: Values = {
        id: '1',
        title: 'Server updated title',
        deadline: '2025-06-15',
      };

      rerender({ init: nextInitial });
      expect(result.current.values).toEqual(nextInitial);

      type(result, 'title', '  Server updated title  ');
      let submitted = false;
      await act(async () => {
        submitted = await result.current.submit('title');
      });

      expect(submitted).toBe(true);
      expect(updateData).not.toHaveBeenCalled();
      expect(result.current.values.title).toBe('Server updated title');

      type(result, 'title', 'Temporary edit');
      act(() => {
        result.current.discardChanges();
      });
      expect(result.current.values).toEqual(nextInitial);
    });
  });
});
