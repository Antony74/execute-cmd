import { exec, ExecException } from 'child_process';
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

    it(`throws errors by default`, async () => {
        const errorMsg = 'something went wrong';

        vi.mocked(exec).mockImplementationOnce(
            createExecMock(
                {
                    cmd: 'HelloWorld',
                    name: 'HelloWorld',
                    message: errorMsg,
                } satisfies ExecException,
                '',
                '',
            ),
        );

        await expect(
            executeCmd('HelloWorld', { log: 'ignore' }),
        ).rejects.toThrow(errorMsg);

        expect(exec).toHaveBeenCalledOnce();
    });

    it(`throws stderror by default`, async () => {
        const stdErrorMsg = 'something went wrong';

        vi.mocked(exec).mockImplementationOnce(
            createExecMock(null, '', stdErrorMsg),
        );

        await expect(
            executeCmd('HelloWorld', { log: 'ignore' }),
        ).rejects.toThrow(stdErrorMsg);

        expect(exec).toHaveBeenCalledOnce();
    });
});
