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

export type ExecuteCmdOptions = Handlers & ExecOptionsWithStringEncoding;

export type ExecuteCmdOptionsWithCompleteHandlers = CompleteHandlers &
    ExecOptionsWithStringEncoding;

export const defaultExecuteCmdOptions: ExecuteCmdOptionsWithCompleteHandlers = {
    log: console.log,
    warn: (msg) => {
        throw new Error(msg);
    },
    error: (msg) => {
        throw new Error(msg);
    },
};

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
                    } else {
                        if (stderr) {
                            warn(stderr);
                        }
                        resolve(stdout);
                    }
                } catch (e) {
                    reject(e);
                }
            },
        );
    });
};
