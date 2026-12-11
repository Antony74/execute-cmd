import {
    exec,
    type ExecException,
    type ExecOptionsWithStringEncoding,
} from 'child_process';

import {
    type Handlers,
    type CompleteHandlers,
    mapHandlers,
} from './handlers.js';

export type {
    CompleteHandler,
    CompleteHandlers,
    Handler,
    Handlers,
} from './handlers.js';

/**
 * Options for {@link executeCmd}: optional {@link Handlers} for `log`, `warn`
 * and `error` messages, plus any options accepted by `child_process.exec`.
 *
 * @public
 */
export type ExecuteCmdOptions = Handlers & ExecOptionsWithStringEncoding;

/**
 * Options for {@link executeCmd} with every handler resolved to a
 * function (see {@link CompleteHandlers}).
 *
 * @public
 */
export type ExecuteCmdOptionsWithCompleteHandlers = CompleteHandlers &
    ExecOptionsWithStringEncoding;

/**
 * The default options for {@link executeCmd}:
 *
 * `log`: writes the command to `console.log`.
 *
 * `warn`: throws, so any output on stderr rejects the promise.
 *
 * `error`: throws, so a failed command rejects the promise.
 *
 * @public
 */
export const defaultExecuteCmdOptions: ExecuteCmdOptionsWithCompleteHandlers = {
    log: console.log,
    warn: (msg) => {
        throw new Error(msg);
    },
    error: (msg) => {
        throw new Error(msg);
    },
};

/**
 * Runs a shell command with `child_process.exec` and resolves with its stdout.
 *
 * The command is first passed to the `log` handler. If the command fails, its
 * error message is passed to the `error` handler; otherwise, any stderr output
 * is passed to the `warn` handler. If a handler throws, the returned promise
 * rejects with that error; otherwise it resolves with stdout, even if the
 * command failed.
 *
 * @example
 * ```ts
 * const stdout = await executeCmd('git status', { warn: 'console' });
 * ```
 *
 * @param command - The command to run.
 * @param options - Handlers for `log`, `warn` and `error` messages, and options
 * for `child_process.exec`. Handlers not given fall back to
 * {@link defaultExecuteCmdOptions}.
 * @returns A promise of the command's stdout.
 *
 * @public
 */
export const executeCmd = (
    command: string,
    options: ExecuteCmdOptions = defaultExecuteCmdOptions,
): Promise<string> => {
    const { log, warn, error } = mapHandlers(
        options,
        defaultExecuteCmdOptions,
        console,
    );

    log(command);

    return new Promise((resolve, reject) => {
        exec(
            command,
            options,
            (exception: ExecException | null, stdout, stderr) => {
                try {
                    if (exception) {
                        error(exception.message);
                    }
                    
                    if (stderr) {
                        warn(stderr);
                    }
                    
                    resolve(stdout);
                } catch (e) {
                    reject(e);
                }
            },
        );
    });
};
