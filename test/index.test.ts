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
        vi.restoreAllMocks();
    });

    it(`return stdout`, async () => {
        const stdOutMsg = `Hello, world!`;

        createExecMock(exec, null, stdOutMsg, '');

        const result = await executeCmd('HelloWorld', { log: 'ignore' });

        expect(result).toEqual(stdOutMsg);
        expect(exec).toHaveBeenCalledOnce();
    });

    it(`throws errors by default`, async () => {
        const errorMsg = 'something went wrong';

        const exception = {
            cmd: 'HelloWorld',
            name: 'HelloWorld',
            message: errorMsg,
        } satisfies ExecException;

        createExecMock(exec, exception, '', '');

        await expect(
            executeCmd('HelloWorld', { log: 'ignore' }),
        ).rejects.toThrow(errorMsg);

        expect(exec).toHaveBeenCalledOnce();
    });

    it(`resolves with stdout when the error handler does not throw`, async () => {
        const exception = {
            cmd: 'HelloWorld',
            name: 'HelloWorld',
            message: 'something went wrong',
        } satisfies ExecException;

        createExecMock(exec, exception, 'partial output', '');

        const error = vi.fn();

        const result = await executeCmd('HelloWorld', {
            log: 'ignore',
            error,
        });

        expect(error).toHaveBeenCalledWith('something went wrong');
        expect(result).toEqual('partial output');
        expect(exec).toHaveBeenCalledOnce();
    });

    it(`throws stderror by default`, async () => {
        const stdErrorMsg = 'something went wrong';

        createExecMock(exec, null, '', stdErrorMsg);

        await expect(
            executeCmd('HelloWorld', { log: 'ignore' }),
        ).rejects.toThrow(stdErrorMsg);

        expect(exec).toHaveBeenCalledOnce();
    });

    it(`can be told to throw`, async () => {
        await expect(() => executeCmd('HelloWorld', { log: 'throw' })).toThrow(
            'HelloWorld',
        );
    });

    it(`can be told to write to the console`, async () => {
        const stdErrorMsg = 'some error text for information';
        const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

        createExecMock(exec, null, 'ok', stdErrorMsg);

        const result = await executeCmd('HelloWorld', {
            log: 'ignore',
            warn: 'console',
        });

        expect(warnSpy).toHaveBeenCalledWith(stdErrorMsg);
        expect(result).toEqual('ok');

        expect(exec).toHaveBeenCalledOnce();
    });

    it(`can be called with a custom handler`, async () => {
        createExecMock(exec, null, 'ok', '');

        const log = vi.fn();

        const result = await executeCmd('HelloWorld', { log });

        expect(log).toHaveBeenCalledWith('HelloWorld');

        expect(exec).toHaveBeenCalledOnce();
    });
});
