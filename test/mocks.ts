import type { ChildProcess, ExecException, exec } from 'child_process';
import { vi } from 'vitest';

type ExecCallback = (
    error: ExecException | null,
    stdout: string,
    stderr: string,
) => void;

export const createExecMock = (
    execFnToBeMocked: typeof exec,
    error: ExecException | null,
    stdout: string,
    stderr: string,
) => {
    const mock = (
        _command: string,
        _optionsOrCallback?: unknown,
        callback?: ExecCallback,
    ): ChildProcess => {
        // Like the real exec, report the result asynchronously
        process.nextTick(() => {
            if (callback) {
                callback(error, stdout, stderr);
            }
        });

        return {} as ChildProcess;
    };

    vi.mocked(execFnToBeMocked).mockImplementation(mock);
};
