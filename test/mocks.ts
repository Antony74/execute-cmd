import type { ChildProcess, ExecException, exec } from 'child_process';

type ExecCallback = (
    error: ExecException | null,
    stdout: string,
    stderr: string,
) => void;

export const createExecMock = (
    error: ExecException | null,
    stdout: string,
    stderr: string,
): typeof exec => {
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

    return mock as typeof exec;
};


