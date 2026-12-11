import { exec } from 'child_process';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { executeCmd } from '../src/index';
import { createExecMock } from './mocks';

// mock child_process.exec
vi.mock('child_process', async () => {
    return { exec: vi.fn() };
});

describe(`executeCmd`, () => {
    afterEach(() => {
        vi.mocked(exec).mockClear();
    });

    it(`throws stderror by default`, async () => {
        vi.mocked(exec).mockImplementationOnce(
            createExecMock(null, '', 'something went wrong'),
        );

        await expect(
            executeCmd(`anything`, { log: 'ignore' }),
        ).rejects.toThrow('something went wrong');

        expect(exec).toHaveBeenCalledOnce();
    });
});
